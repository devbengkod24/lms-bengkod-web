import { marked, type MarkedToken, type Token, type Tokens } from "marked";
import { formatImageUrl, parseImageUrl } from "@/app/lib/imageLayout";
import {
  PLAIN_TEXT_LANGUAGE,
  resolveCodeLanguage,
  type ArticleBlock,
  type ArticleInlineContent,
  type ArticleLink,
  type ArticlePartialBlock,
  type ArticleStyledText,
  type ArticleStyles,
} from "./schema";
import { isRendererEmbeddableYoutubeUrl } from "./youtube";

export const MARKED_OPTIONS = { gfm: true, breaks: true } as const;

type TableAlignment = Tokens.Table["align"][number];

export interface ListStyle {
  marker: string;
  loose: boolean;
}

export interface BlockHint {
  code?: { language: string; info: string };
  list?: ListStyle;
  tableAlignments?: TableAlignment[];
}

export interface SourceSpan {
  blockIds: string[];
  markdown: string;
}

export interface SpanSnapshot extends SourceSpan {
  fingerprint: string;
}

export interface MarkdownSource {
  spans: Map<string, SpanSnapshot>;
  hints: Map<string, BlockHint>;
}

export type IdentifiedBlock = ArticlePartialBlock & { id: string };

export interface ParsedMarkdown {
  blocks: IdentifiedBlock[];
  spans: SourceSpan[];
  hints: Map<string, BlockHint>;
}

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
type ListItemBlock = Extract<
  ArticleBlock,
  { type: "bulletListItem" | "numberedListItem" | "checkListItem" }
>;
type TableBlock = Extract<ArticleBlock, { type: "table" }>;
type NumberedListProps = Extract<ArticleBlock, { type: "numberedListItem" }>["props"];
type CodeBlock = Extract<ArticleBlock, { type: "codeBlock" }>;

let blockIdCounter = 0;

export function createBlockId(): string {
  blockIdCounter += 1;
  return `ab-${Date.now().toString(36)}-${blockIdCounter.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function withId<T extends ArticlePartialBlock>(block: T): T & { id: string } {
  return { ...block, id: createBlockId() };
}

export function createMarkdownBlock(source: string): IdentifiedBlock {
  return withId({
    type: "markdown",
    content: [{ type: "text", text: source, styles: {} }],
  });
}

const BASIC_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

let entityDecoder: HTMLTextAreaElement | null = null;

function decodeEntities(text: string): string {
  if (!text.includes("&")) return text;
  if (typeof document !== "undefined") {
    entityDecoder ??= document.createElement("textarea");
    entityDecoder.innerHTML = text;
    return entityDecoder.value;
  }
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body: string) => {
    if (body.startsWith("#")) {
      const isHex = body[1] === "x" || body[1] === "X";
      const codePoint = parseInt(body.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      return codePoint > 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : match;
    }
    return BASIC_ENTITIES[body] ?? match;
  });
}

function codeSpanText(raw: string): string {
  const fence = raw.match(/^`+/)?.[0] ?? "`";
  const inner = raw.slice(fence.length, raw.length - fence.length).replace(/\n/g, " ");
  return inner.length > 2 && inner.startsWith(" ") && inner.endsWith(" ") && inner.trim() !== ""
    ? inner.slice(1, -1)
    : inner;
}

function appendText(
  target: ArticleInlineContent[],
  text: string,
  styles: ArticleStyles,
): void {
  if (!text) return;
  const last = target[target.length - 1];
  if (
    last?.type === "text" &&
    JSON.stringify(last.styles) === JSON.stringify(styles)
  ) {
    last.text += text;
    return;
  }
  target.push({ type: "text", text, styles: { ...styles } });
}

function convertInline(
  tokens: Token[],
  styles: ArticleStyles = {},
): ArticleInlineContent[] | null {
  const content: ArticleInlineContent[] = [];
  for (const rawToken of tokens) {
    const token = rawToken as MarkedToken;
    switch (token.type) {
      case "text": {
        const nestedTokens = "tokens" in token ? token.tokens : undefined;
        if (nestedTokens?.length) {
          const nested = convertInline(nestedTokens, styles);
          if (!nested) return null;
          nested.forEach((item) =>
            item.type === "text"
              ? appendText(content, item.text, item.styles)
              : content.push(item),
          );
        } else {
          appendText(content, decodeEntities(token.raw), styles);
        }
        break;
      }
      case "escape":
        appendText(content, token.raw.slice(1), styles);
        break;
      case "codespan":
        appendText(content, codeSpanText(token.raw), { ...styles, code: true });
        break;
      case "br":
        appendText(content, "\n", styles);
        break;
      case "strong":
      case "em":
      case "del": {
        const styleName =
          token.type === "strong" ? "bold" : token.type === "em" ? "italic" : "strike";
        const nested = convertInline(token.tokens, { ...styles, [styleName]: true });
        if (!nested) return null;
        nested.forEach((item) =>
          item.type === "text"
            ? appendText(content, item.text, item.styles)
            : content.push(item),
        );
        break;
      }
      case "link": {
        if (token.title) return null;
        const linkContent = convertInline(token.tokens, styles);
        if (!linkContent || linkContent.some((item) => item.type !== "text")) {
          return null;
        }
        content.push({
          type: "link",
          href: token.href,
          content: linkContent.filter(
            (item): item is ArticleStyledText => item.type === "text",
          ),
        });
        break;
      }
      case "html":
        if (!/^<br\s*\/?>$/i.test(token.raw.trim())) return null;
        appendText(content, "\n", styles);
        break;
      default:
        return null;
    }
  }
  return content;
}

function inlineTokensOf(token: Tokens.Paragraph | Tokens.Text): Token[] {
  return token.tokens ?? [{ type: "text", raw: token.raw, text: token.text }];
}

function paragraphToBlock(token: Tokens.Paragraph | Tokens.Text): IdentifiedBlock {
  const inlineTokens = inlineTokensOf(token) as MarkedToken[];
  const meaningful = inlineTokens.filter(
    (item) => !(item.type === "text" && item.raw.trim() === ""),
  );
  if (meaningful.length === 1) {
    const [only] = meaningful;
    if (only.type === "image" && !only.title) {
      return withId({
        type: "image",
        props: {
          ...parseImageUrl(only.href),
          alt: decodeEntities(only.text),
          origin: "markdown",
        },
      });
    }
    if (
      only.type === "link" &&
      only.raw === only.href &&
      isRendererEmbeddableYoutubeUrl(only.href)
    ) {
      return withId({ type: "video", props: { url: only.href, origin: "markdown" } });
    }
  }
  const content = convertInline(inlineTokens);
  return content
    ? withId({ type: "paragraph", content })
    : createMarkdownBlock(token.raw.replace(/\n+$/, ""));
}

function quoteToBlock(token: Tokens.Blockquote): IdentifiedBlock {
  const fallback = () => createMarkdownBlock(token.raw.replace(/\n+$/, ""));
  const inner = (token.tokens as MarkedToken[]).filter((item) => item.type !== "space");
  if (inner.length === 0 || inner.some((item) => item.type !== "paragraph")) {
    return fallback();
  }
  const content: ArticleInlineContent[] = [];
  for (const [index, paragraph] of (inner as Tokens.Paragraph[]).entries()) {
    const converted = convertInline(paragraph.tokens);
    if (!converted) return fallback();
    if (index > 0) appendText(content, "\n\n", {});
    converted.forEach((item) =>
      item.type === "text" ? appendText(content, item.text, item.styles) : content.push(item),
    );
  }
  return withId({ type: "quote", content });
}

function listMarker(list: Tokens.List): string {
  if (list.ordered) return list.raw.match(/^\s*\d{1,9}([.)])/)?.[1] ?? ".";
  return list.raw.match(/^\s*([-*+])/)?.[1] ?? "-";
}

function listToBlocks(
  list: Tokens.List,
  hints: Map<string, BlockHint>,
): IdentifiedBlock[] | null {
  const style: ListStyle = { marker: listMarker(list), loose: list.loose };
  const blocks: IdentifiedBlock[] = [];

  for (const [index, item] of list.items.entries()) {
    const tokens = (item.tokens as MarkedToken[]).filter((child) => child.type !== "space");
    const [first, ...rest] = tokens;
    let content: ArticleInlineContent[] = [];
    let childTokens = tokens;

    if (first && (first.type === "text" || first.type === "paragraph")) {
      const converted = convertInline(inlineTokensOf(first as Tokens.Paragraph | Tokens.Text));
      if (!converted) return null;
      content = converted;
      childTokens = rest;
    }

    const children = childTokens.flatMap((child) =>
      child.type === "text"
        ? [paragraphToBlock(child as Tokens.Text)]
        : tokenToBlocks(child, hints),
    );

    let block: IdentifiedBlock;
    if (list.ordered) {
      const start = typeof list.start === "number" ? list.start : 1;
      const props: Partial<NumberedListProps> = {};
      // Props BlockNote membaca prop opsional `start` sebagai boolean bila strictNullChecks mati (tsconfig proyek).
      if (index === 0) Object.assign(props, { start });
      block = withId({ type: "numberedListItem", props, content, children });
    } else if (item.task) {
      block = withId({
        type: "checkListItem",
        props: { checked: Boolean(item.checked) },
        content,
        children,
      });
    } else {
      block = withId({ type: "bulletListItem", content, children });
    }
    hints.set(block.id, { list: style });
    blocks.push(block);
  }
  return blocks;
}

function tableToBlock(table: Tokens.Table, hints: Map<string, BlockHint>): IdentifiedBlock {
  const rows = [table.header, ...table.rows].map((cells) =>
    cells.map((cell, columnIndex) => {
      const content = convertInline(cell.tokens);
      return content
        ? {
            type: "tableCell" as const,
            props: { textAlignment: table.align[columnIndex] ?? "left" },
            content,
          }
        : null;
    }),
  );
  if (rows.some((cells) => cells.some((cell) => cell === null))) {
    return createMarkdownBlock(table.raw.replace(/\n+$/, ""));
  }
  const block = withId({
    type: "table",
    content: {
      type: "tableContent",
      headerRows: 1,
      rows: rows.map((cells) => ({
        cells: cells.filter((cell): cell is NonNullable<typeof cell> => cell !== null),
      })),
    },
  });
  hints.set(block.id, { tableAlignments: table.align });
  return block;
}

function toHeadingLevel(depth: number): HeadingLevel {
  return Math.min(Math.max(depth, 1), 6) as HeadingLevel;
}

function tokenToBlocks(token: MarkedToken, hints: Map<string, BlockHint>): IdentifiedBlock[] {
  const raw = token.raw.replace(/\n+$/, "");
  switch (token.type) {
    case "space":
    case "def":
      return [];
    case "heading": {
      const content = convertInline(token.tokens);
      return [
        content
          ? withId({ type: "heading", props: { level: toHeadingLevel(token.depth) }, content })
          : createMarkdownBlock(raw),
      ];
    }
    case "paragraph":
    case "text":
      return [paragraphToBlock(token as Tokens.Paragraph | Tokens.Text)];
    case "blockquote":
      return [quoteToBlock(token)];
    case "list":
      return listToBlocks(token, hints) ?? [createMarkdownBlock(raw)];
    case "code": {
      const info = token.lang ?? "";
      const language = resolveCodeLanguage(info);
      const block = withId({ type: "codeBlock", props: { language }, content: token.text });
      hints.set(block.id, { code: { language, info } });
      return [block];
    }
    case "table":
      return [tableToBlock(token, hints)];
    case "hr":
      return [withId({ type: "divider" })];
    default:
      return [createMarkdownBlock(raw)];
  }
}

export function parseMarkdown(markdown: string): ParsedMarkdown {
  const source = markdown.replace(/\r\n?/g, "\n");
  const hints = new Map<string, BlockHint>();
  const blocks: IdentifiedBlock[] = [];
  const spans: SourceSpan[] = [];
  let cursor = 0;

  const keepSkippedSource = (text: string) => {
    const skipped = text.trim();
    if (!skipped) return;
    const block = createMarkdownBlock(skipped);
    blocks.push(block);
    spans.push({ blockIds: [block.id], markdown: skipped });
  };

  for (const token of marked.lexer(source, MARKED_OPTIONS) as MarkedToken[]) {
    const position = source.indexOf(token.raw, cursor);
    if (position !== -1) {
      keepSkippedSource(source.slice(cursor, position));
      cursor = position + token.raw.length;
    }
    const produced = tokenToBlocks(token, hints);
    if (produced.length === 0) continue;
    blocks.push(...produced);
    spans.push({
      blockIds: produced.map((block) => block.id),
      markdown: token.raw.replace(/\n+$/, ""),
    });
  }
  keepSkippedSource(source.slice(cursor));

  return { blocks, spans, hints };
}

type StyleName = "bold" | "italic" | "strike";

const STYLE_ORDER: StyleName[] = ["bold", "italic", "strike"];

const DELIMITERS: Record<StyleName, string> = {
  bold: "**",
  italic: "*",
  strike: "~~",
};

const ALTERNATE_DELIMITERS: Record<StyleName, string> = {
  bold: "__",
  italic: "_",
  strike: "~~",
};

const ASCII_PUNCTUATION = /[!-/:-@[-`{-~]/;

function isWhitespace(char: string): boolean {
  return char !== "" && /\s/.test(char);
}

function isWordChar(char: string): boolean {
  return /[\p{L}\p{N}]/u.test(char);
}

interface InlineOptions {
  inTable: boolean;
  inLinkText?: boolean;
}

function escapeText(text: string, options: InlineOptions): string {
  let result = "";
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const before = text[index - 1] ?? "";
    const after = text[index + 1] ?? "";
    switch (char) {
      case "\\":
        result += after === "" || ASCII_PUNCTUATION.test(after) ? "\\\\" : "\\";
        break;
      case "`":
        result += "\\`";
        break;
      case "*":
      case "~":
        result += isWhitespace(before) && isWhitespace(after) ? char : `\\${char}`;
        break;
      case "_":
        result +=
          (isWhitespace(before) && isWhitespace(after)) ||
          (isWordChar(before) && isWordChar(after))
            ? char
            : "\\_";
        break;
      case "[":
        result +=
          options.inLinkText || /^\[[^\]]*\][([:]/.test(text.slice(index)) ? "\\[" : "[";
        break;
      case "]":
        result += options.inLinkText ? "\\]" : "]";
        break;
      case "<":
        result += /[A-Za-z/!?]/.test(after) ? "\\<" : "<";
        break;
      case "&":
        result += /^&(?:#x[0-9a-f]{1,6}|#\d{1,7}|[a-z][a-z0-9]{1,31});/i.test(text.slice(index))
          ? "&amp;"
          : "&";
        break;
      case "|":
        result += options.inTable ? "\\|" : "|";
        break;
      default:
        result += char;
    }
  }
  return result;
}

function codeSpan(text: string, inTable: boolean): string {
  const singleLine = text.replace(/\n/g, " ");
  const longestRun = Math.max(0, ...(singleLine.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(longestRun + 1);
  const needsPadding =
    singleLine.startsWith("`") ||
    singleLine.endsWith("`") ||
    (singleLine.startsWith(" ") && singleLine.endsWith(" ") && singleLine.trim() !== "");
  const padding = needsPadding ? " " : "";
  const body = inTable ? singleLine.replace(/\|/g, "\\|") : singleLine;
  return `${fence}${padding}${body}${padding}${fence}`;
}

function linkDestination(href: string): string {
  return /[\s<>()]/.test(href)
    ? `<${href.replace(/</g, "%3C").replace(/>/g, "%3E")}>`
    : href;
}

function hasNoStyles(text: ArticleStyledText): boolean {
  return Object.values(text.styles).every((value) => !value);
}

function canStayBareUrl(output: string, followingText: string): boolean {
  const before = output.slice(-1);
  const precededSafely = before === "" || isWhitespace(before) || "*_~(".includes(before);
  const followedSafely =
    followingText === "" || /^\s/.test(followingText) || /^[.,:;!?)\]]+(\s|$)/.test(followingText);
  return precededSafely && followedSafely;
}

function linkToMarkdown(
  link: ArticleLink,
  output: string,
  followingText: string,
  inTable: boolean,
): string {
  const text = link.content.map((item) => item.text).join("");
  if (
    text === link.href &&
    /^https?:\/\/[^\s<|]+$/.test(link.href) &&
    link.content.every(hasNoStyles) &&
    canStayBareUrl(output, followingText)
  ) {
    return link.href;
  }
  const label = inlineToMarkdown(link.content, { inTable, inLinkText: true });
  return `[${label}](${linkDestination(link.href)})`;
}

function textOf(item: ArticleInlineContent | undefined): string {
  if (!item) return "";
  return item.type === "link"
    ? item.content.map((text) => text.text).join("")
    : item.text;
}

function inlineToMarkdown(content: ArticleInlineContent[], options: InlineOptions): string {
  let output = "";
  let open: { name: StyleName; delimiter: string }[] = [];
  let pendingWhitespace = "";

  const closeFrom = (index: number) => {
    for (let position = open.length - 1; position >= index; position -= 1) {
      output += open[position].delimiter;
    }
    open = open.slice(0, index);
  };

  const openStyles = (wanted: StyleName[]) => {
    for (const name of wanted) {
      if (open.some((entry) => entry.name === name)) continue;
      const delimiter = output.endsWith("*") ? ALTERNATE_DELIMITERS[name] : DELIMITERS[name];
      output += delimiter;
      open.push({ name, delimiter });
    }
  };

  content.forEach((item, index) => {
    if (item.type === "link") {
      closeFrom(0);
      output += pendingWhitespace;
      pendingWhitespace = "";
      output += linkToMarkdown(item, output, textOf(content[index + 1]), options.inTable);
      return;
    }

    const wanted = STYLE_ORDER.filter((name) => item.styles[name]);
    const mismatch = open.findIndex((entry) => !wanted.includes(entry.name));
    if (mismatch !== -1) closeFrom(mismatch);

    if (item.styles.code) {
      if (!item.text) return;
      output += pendingWhitespace;
      pendingWhitespace = "";
      openStyles(wanted);
      output += codeSpan(item.text, options.inTable);
      return;
    }

    const leading = item.text.match(/^\s*/)?.[0] ?? "";
    const core = item.text.slice(leading.length).trimEnd();
    if (!core) {
      pendingWhitespace += item.text;
      return;
    }
    output += pendingWhitespace + leading;
    pendingWhitespace = item.text.slice(leading.length + core.length);
    openStyles(wanted);
    output += escapeText(core, options);
  });

  closeFrom(0);
  output += pendingWhitespace;
  return options.inTable ? output.trim().replace(/\n/g, "<br>") : output;
}

function escapeLineStart(line: string): string {
  const indentation = line.match(/^ */)?.[0] ?? "";
  const rest = line.slice(indentation.length);
  const preservedIndentation = " ".repeat(indentation.length);
  if (
    /^#{1,6}(\s|$)/.test(rest) ||
    /^>/.test(rest) ||
    /^[-+*](\s|$)/.test(rest) ||
    /^(=+|-+)\s*$/.test(rest) ||
    /^([*_-])(\s*\1){2,}\s*$/.test(rest) ||
    /^(```|~~~)/.test(rest)
  ) {
    return `${preservedIndentation}\\${rest}`;
  }
  const orderedMarker = rest.match(/^(\d{1,9})([.)])(\s|$)/);
  if (orderedMarker) {
    return `${preservedIndentation}${orderedMarker[1]}\\${rest.slice(orderedMarker[1].length)}`;
  }
  return preservedIndentation + rest;
}

function inlineLines(content: ArticleInlineContent[]): string[] {
  return inlineToMarkdown(content, { inTable: false }).split("\n").map(escapeLineStart);
}

function plainText(content: ArticleInlineContent[]): string {
  return content.map(textOf).join("");
}

function indentLines(markdown: string, indentation: string): string {
  return markdown
    .split("\n")
    .map((line) => (line ? indentation + line : line))
    .join("\n");
}

export function isListItem(block: ArticleBlock): block is ListItemBlock {
  return (
    block.type === "bulletListItem" ||
    block.type === "numberedListItem" ||
    block.type === "checkListItem"
  );
}

function listKind(block: ListItemBlock): "ordered" | "unordered" {
  return block.type === "numberedListItem" ? "ordered" : "unordered";
}

interface SerializeContext {
  source: MarkdownSource;
  listStyles: Map<string, ListStyle>;
}

function resolveListStyle(
  block: ListItemBlock,
  previous: ArticleBlock | null,
  context: SerializeContext,
): ListStyle {
  const hinted = context.source.hints.get(block.id)?.list;
  if (hinted) return hinted;
  if (previous && isListItem(previous) && listKind(previous) === listKind(block)) {
    const inherited = context.listStyles.get(previous.id);
    if (inherited) return inherited;
  }
  return { marker: listKind(block) === "ordered" ? "." : "-", loose: false };
}

function isSameListRun(
  previous: ArticleBlock | null,
  next: ArticleBlock,
  context: SerializeContext,
): boolean {
  if (!previous || !isListItem(previous) || !isListItem(next)) return false;
  if (listKind(previous) !== listKind(next)) return false;
  return context.listStyles.get(previous.id)?.marker === context.listStyles.get(next.id)?.marker;
}

function separatorBetween(
  previous: ArticleBlock | null,
  next: ArticleBlock,
  context: SerializeContext,
): string {
  if (!isSameListRun(previous, next, context)) return "\n\n";
  const loose =
    context.listStyles.get(previous?.id ?? "")?.loose || context.listStyles.get(next.id)?.loose;
  return loose ? "\n\n" : "\n";
}

function needsBlankLineBeforeChild(child: ArticleBlock, loose: boolean): boolean {
  if (loose) return true;
  if (isListItem(child)) return false;
  return !["codeBlock", "quote", "heading", "table"].includes(child.type);
}

function listItemToMarkdown(
  block: ListItemBlock,
  number: number,
  context: SerializeContext,
): string {
  const style = context.listStyles.get(block.id) ?? { marker: "-", loose: false };
  const prefix = block.type === "numberedListItem" ? `${number}${style.marker} ` : `${style.marker} `;
  const indentation = " ".repeat(prefix.length);
  const [firstLine = "", ...otherLines] = inlineLines(block.content);
  const taskBox =
    block.type === "checkListItem" ? (block.props.checked ? "[x] " : "[ ] ") : "";
  const safeFirstLine =
    block.type === "bulletListItem" && /^\[[ xX]\](\s|$)/.test(firstLine)
      ? `\\${firstLine}`
      : firstLine;

  let markdown = taskBox
    ? `${prefix}${taskBox}${safeFirstLine}`
    : `${prefix}${safeFirstLine}`.trimEnd();
  otherLines.forEach((line) => {
    markdown += line ? `\n${indentation}${line}` : "\n";
  });

  const children = serializeSequence(block.children, context);
  if (children.markdown && children.first) {
    const separator = needsBlankLineBeforeChild(children.first, style.loose) ? "\n\n" : "\n";
    markdown += separator + indentLines(children.markdown, indentation);
  }
  return markdown;
}

function delimiterFor(alignment: TableAlignment): string {
  if (alignment === "left") return ":---";
  if (alignment === "center") return ":---:";
  if (alignment === "right") return "---:";
  return "---";
}

function tableToMarkdown(block: TableBlock, context: SerializeContext): string {
  const rows = block.content.rows.map((row) =>
    row.cells.map((cell) =>
      Array.isArray(cell)
        ? { alignment: "left", content: cell }
        : { alignment: cell.props.textAlignment, content: cell.content },
    ),
  );
  if (rows.length === 0) return "";
  const columnCount = Math.max(...rows.map((cells) => cells.length));
  const originalAlignments = context.source.hints.get(block.id)?.tableAlignments;
  const alignments = Array.from({ length: columnCount }, (_, columnIndex) => {
    const current = rows[0][columnIndex]?.alignment ?? "left";
    const original = originalAlignments?.[columnIndex] ?? null;
    if ((original ?? "left") === current) return original;
    return current === "center" || current === "right" ? current : null;
  });
  const toLine = (cells: string[]) => `| ${cells.join(" | ")} |`;
  const lines = rows.map((cells) =>
    toLine(
      Array.from({ length: columnCount }, (_, columnIndex) => {
        const cell = cells[columnIndex];
        return cell ? inlineToMarkdown(cell.content, { inTable: true }) : "";
      }),
    ),
  );
  lines.splice(1, 0, toLine(alignments.map(delimiterFor)));
  return lines.join("\n");
}

function codeBlockToMarkdown(block: CodeBlock, context: SerializeContext): string {
  const code = plainText(block.content);
  const hint = context.source.hints.get(block.id)?.code;
  const info =
    hint && hint.language === block.props.language
      ? hint.info
      : block.props.language === PLAIN_TEXT_LANGUAGE
        ? ""
        : block.props.language;
  const longestFence = Math.max(
    0,
    ...(code.match(/^ {0,3}`{3,}/gm) ?? []).map((fence) => fence.trim().length),
  );
  const fence = "`".repeat(Math.max(3, longestFence + 1));
  return `${fence}${info}\n${code}\n${fence}`;
}

function escapeImageAlt(alt: string): string {
  return alt.replace(/[\\[\]]/g, (char) => `\\${char}`);
}

function blockToMarkdown(block: ArticleBlock, number: number, context: SerializeContext): string {
  switch (block.type) {
    case "paragraph": {
      const markdown = inlineLines(block.content).join("\n");
      return markdown.trim() ? markdown : "";
    }
    case "heading": {
      const text = inlineToMarkdown(
        block.content.map((item) =>
          item.type === "text" ? { ...item, text: item.text.replace(/\n/g, " ") } : item,
        ),
        { inTable: false },
      ).replace(/(\s)(#+)\s*$/, "$1\\$2");
      return `${"#".repeat(block.props.level)} ${text}`.trimEnd();
    }
    case "quote":
      return inlineLines(block.content)
        .map((line) => (line ? `> ${line}` : ">"))
        .join("\n");
    case "bulletListItem":
    case "numberedListItem":
    case "checkListItem":
      return listItemToMarkdown(block, number, context);
    case "codeBlock":
      return codeBlockToMarkdown(block, context);
    case "table":
      return tableToMarkdown(block, context);
    case "divider":
      return "---";
    case "image":
      return block.props.url
        ? `![${escapeImageAlt(block.props.alt)}](${linkDestination(formatImageUrl(block.props))})`
        : "";
    case "video":
      return block.props.url;
    case "markdown":
      return plainText(block.content);
    default:
      return "";
  }
}

function expandNonListChildren(block: ArticleBlock): ArticleBlock[] {
  if (isListItem(block) || block.children.length === 0) return [block];
  return [{ ...block, children: [] }, ...block.children.flatMap(expandNonListChildren)];
}

function findMatchingSpan(
  blocks: ArticleBlock[],
  index: number,
  source: MarkdownSource,
): SpanSnapshot | null {
  const span = source.spans.get(blocks[index].id);
  if (!span) return null;
  const group = blocks.slice(index, index + span.blockIds.length);
  if (
    group.length !== span.blockIds.length ||
    group.some((block, position) => block.id !== span.blockIds[position])
  ) {
    return null;
  }
  return JSON.stringify(group) === span.fingerprint ? span : null;
}

function serializeSequence(
  blocks: ArticleBlock[],
  context: SerializeContext,
): { markdown: string; first: ArticleBlock | null } {
  let markdown = "";
  let first: ArticleBlock | null = null;
  let previous: ArticleBlock | null = null;
  let orderedNumber = 0;

  const track = (block: ArticleBlock, before: ArticleBlock | null) => {
    if (!isListItem(block)) return;
    context.listStyles.set(block.id, resolveListStyle(block, before, context));
    if (block.type !== "numberedListItem") return;
    const start = "start" in block.props && typeof block.props.start === "number" ? block.props.start : 1;
    orderedNumber = isSameListRun(before, block, context) ? orderedNumber + 1 : start;
  };

  const append = (part: string, head: ArticleBlock, tail: ArticleBlock) => {
    markdown += markdown ? separatorBetween(previous, head, context) + part : part;
    first ??= head;
    previous = tail;
  };

  for (let index = 0; index < blocks.length; ) {
    const span = findMatchingSpan(blocks, index, context.source);
    if (span) {
      const group = blocks.slice(index, index + span.blockIds.length);
      let before: ArticleBlock | null = previous;
      for (const block of group) {
        track(block, before);
        before = block;
      }
      append(span.markdown, group[0], group[group.length - 1]);
      index += group.length;
      continue;
    }

    for (const unit of expandNonListChildren(blocks[index])) {
      track(unit, previous);
      const part = blockToMarkdown(unit, orderedNumber, context);
      if (part) append(part, unit, unit);
    }
    index += 1;
  }

  return { markdown, first };
}

export function serializeMarkdown(blocks: ArticleBlock[], source: MarkdownSource): string {
  return serializeSequence(blocks, { source, listStyles: new Map() }).markdown;
}
