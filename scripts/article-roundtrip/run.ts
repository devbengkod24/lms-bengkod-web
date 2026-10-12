import { readFileSync } from "node:fs";
import path from "node:path";
import { BlockNoteEditor } from "@blocknote/core";
import hljs from "highlight.js";
import { marked } from "marked";
import { articleSchema } from "@/features/shared/kursus/form-builder/article-editor/schema";
import {
  blocksToOldFormat,
  builderFieldsToArticleFields,
  createMarkdownSource,
  oldFormatToBlocks,
  toSafeContent,
  type ApiBuilderField,
  type ArticleField,
} from "@/features/shared/kursus/form-builder/article-editor/conversion";
import { MARKED_OPTIONS } from "@/features/shared/kursus/form-builder/article-editor/markdown";
import { renderLayoutImage } from "@/app/lib/imageLayout";
import { featureFixture } from "./feature-fixture";

// Salinan renderer di app/(landing)/kursus/[id-kursus]/[type]/[id]/page.tsx agar HTML yang dibandingkan sama dengan yang dilihat mahasiswa.
const studentRenderer = new marked.Renderer();
studentRenderer.code = ({ text, lang }) => {
  let language = "plaintext";
  let title: string | null = null;
  if (lang) {
    const match = lang.match(/^\w+/);
    if (match) language = hljs.getLanguage(match[0]) ? match[0] : "plaintext";
    const titleMatch = lang.match(/title="(.+?)"/);
    if (titleMatch) title = titleMatch[1];
  }
  let highlighted = "";
  try {
    highlighted = hljs.highlight(text, { language }).value;
  } catch {
    highlighted = hljs.highlightAuto(text).value;
  }
  const isCli =
    ["bash", "shell", "sh"].includes(language) ||
    ["npm", "yarn", "pnpm", "brew", "sudo"].some((cmd) => text.trim().toLowerCase().includes(cmd));
  const header = isCli || title ? `<div class="terminal-header">${title ?? "Terminal"}</div>` : "";
  return `${header}<pre><code class="hljs language-${language}">${highlighted}</code></pre>`;
};
studentRenderer.image = renderLayoutImage;

const parseYoutube = (markdown: string) =>
  markdown.replace(
    /(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11}))/g,
    (_match, _url, id: string) => `<iframe src="https://www.youtube.com/embed/${id}"></iframe>`,
  );

type FieldPayload = Pick<ArticleField, "type" | "content">;

function toApiPayload(fields: FieldPayload[]) {
  return fields.map((field, index) => ({
    type: field.type,
    content: toSafeContent(field.content),
    sort_order: index + 1,
    is_required: false,
  }));
}

function renderField(field: FieldPayload): string {
  if (field.type === "richtext" || field.type === "rich_text") {
    return marked.parse(parseYoutube(field.content), {
      renderer: studentRenderer,
      ...MARKED_OPTIONS,
    }) as string;
  }
  if (field.type === "video") {
    const id =
      field.content.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/)?.[1] ??
      field.content;
    return `<iframe src="https://www.youtube.com/embed/${id}"></iframe>`;
  }
  if (field.type === "image") return `<img src="${field.content}">`;
  return `<${field.type}>${field.content}`;
}

function firstDifference(expected: string, actual: string): string {
  const expectedLines = expected.split("\n");
  const actualLines = actual.split("\n");
  const index = expectedLines.findIndex((line, position) => line !== actualLines[position]);
  const line = index === -1 ? expectedLines.length : index;
  return `baris ${line + 1}\n      asli : ${JSON.stringify(expectedLines[line] ?? "")}\n      hasil: ${JSON.stringify(actualLines[line] ?? "")}`;
}

function loadIntoEditor(fields: ArticleField[]) {
  const loaded = oldFormatToBlocks(fields);
  const editor = BlockNoteEditor.create({
    schema: articleSchema,
    initialContent: loaded.blocks.length > 0 ? loaded.blocks : undefined,
  });
  return { editor, loaded, source: createMarkdownSource(editor.document, loaded) };
}

function serializerOnly(fields: ArticleField[]): ArticleField[] {
  const { editor, source } = loadIntoEditor(fields);
  return blocksToOldFormat(editor.document, { spans: new Map(), hints: source.hints });
}

let failures = 0;

function report(label: string, passed: boolean, detail = "") {
  if (!passed) failures += 1;
  console.log(`  ${passed ? "OK   " : "GAGAL"} ${label}${detail ? `\n      ${detail}` : ""}`);
}

function runFixture(name: string, builderFields: ApiBuilderField[]) {
  const original = builderFieldsToArticleFields(builderFields, { keepFieldIds: true });
  console.log(`\n${name}: ${original.map((field) => field.type).join(", ")}`);

  const { editor, source } = loadIntoEditor(original);
  const blockTypes = editor.document.map((block) => block.type);
  console.log(`  blok di kanvas: ${blockTypes.join(", ")}`);

  const withSource = blocksToOldFormat(editor.document, source);
  const changedField = original.findIndex(
    (field, index) => toSafeContent(field.content) !== toSafeContent(withSource[index]?.content),
  );
  report(
    "load lalu simpan tanpa edit: payload API identik byte-per-byte",
    JSON.stringify(toApiPayload(withSource)) === JSON.stringify(toApiPayload(original)),
    changedField === -1
      ? ""
      : `komponen #${changedField + 1}, ${firstDifference(original[changedField].content, withSource[changedField]?.content ?? "")}`,
  );

  const regenerated = serializerOnly(original);
  const sameShape =
    JSON.stringify(regenerated.map((field) => field.type)) ===
    JSON.stringify(original.map((field) => field.type));
  report(
    "serializer penuh (tanpa raw asli): urutan & tipe komponen sama",
    sameShape,
    sameShape ? "" : `${original.map((f) => f.type)} -> ${regenerated.map((f) => f.type)}`,
  );

  original.forEach((field, index) => {
    const expectedHtml = renderField(field);
    const actualHtml = regenerated[index] ? renderField(regenerated[index]) : "";
    const equal = expectedHtml === actualHtml;
    report(
      `serializer penuh: HTML marked komponen #${index + 1} (${field.type}) identik`,
      equal,
      equal ? "" : firstDifference(expectedHtml, actualHtml),
    );
  });

  const secondPass = serializerOnly(regenerated);
  const stable = JSON.stringify(secondPass) === JSON.stringify(regenerated);
  report("serializer stabil (simpan -> buka -> simpan menghasilkan Markdown sama)", stable);

  const firstParagraph = editor.document.find((block) => block.type === "paragraph");
  if (firstParagraph && firstParagraph.type === "paragraph") {
    editor.updateBlock(firstParagraph, {
      content: [...firstParagraph.content, { type: "text", text: " (diedit)", styles: {} }],
    });
    const afterEdit = blocksToOldFormat(editor.document, source);
    const originalMarkdown = original
      .filter((field) => field.type === "richtext")
      .map((field) => field.content)
      .join("\n\n");
    const editedMarkdown = afterEdit
      .filter((field) => field.type === "richtext")
      .map((field) => field.content)
      .join("\n\n");
    const spans = [...source.spans.values()];
    const untouched = spans.filter((span) => span.blockIds[0] !== firstParagraph.id);
    const preserved = untouched.filter((span) => editedMarkdown.includes(span.markdown));
    report(
      `setelah 1 paragraf diedit, ${preserved.length}/${untouched.length} blok lain tetap verbatim`,
      preserved.length === untouched.length && originalMarkdown !== editedMarkdown,
    );
  }

  const image = editor.document.find(
    (block) => block.type === "image" && block.props.origin === "component",
  );
  if (image && image.type === "image") {
    editor.updateBlock(image, { props: { width: "75", align: "right" } });
    const expected = `${image.props.url}#w=75&a=right`;
    const payload = toApiPayload(blocksToOldFormat(editor.document, source));
    const sent = payload.find((field) => field.type === "image" && field.content === expected);
    report(
      "ubah ukuran komponen gambar: payload API memuat suffix ukuran",
      sent !== undefined,
      sent ? `payload: ${JSON.stringify(sent)}` : `tidak ada field image dengan content ${expected}`,
    );
  }
}

const apaItuWeb = JSON.parse(
  readFileSync(path.join(__dirname, "apa-itu-web.json"), "utf8"),
) as ApiBuilderField[];

runFixture('Materi "1.1 Apa itu Web?" (sub_section 11)', apaItuWeb);
runFixture("Fixture fitur Markdown", featureFixture);

console.log(failures === 0 ? "\nSemua pemeriksaan lolos." : `\n${failures} pemeriksaan gagal.`);
process.exit(failures === 0 ? 0 : 1);
