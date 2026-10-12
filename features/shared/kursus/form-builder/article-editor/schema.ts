import {
  BlockNoteSchema,
  createCodeBlockSpec,
  createHeadingBlockSpec,
  defaultBlockSpecs,
  defaultInlineContentSpecs,
  defaultStyleSpecs,
  type BlockNoteEditor,
  type InlineContent,
  type Link,
  type StyledText,
  type Styles,
} from "@blocknote/core";
import { codeBlockOptions } from "@blocknote/code-block";
import {
  ImageBlock,
  LegacyFieldBlock,
  MarkdownBlock,
  SectionBreakBlock,
  VideoBlock,
} from "./blocks";

export const PLAIN_TEXT_LANGUAGE = "text";

export const CODE_LANGUAGES = {
  [PLAIN_TEXT_LANGUAGE]: {
    name: "Teks biasa",
    aliases: ["text", "txt", "plaintext", "plain"],
  },
  html: { name: "HTML", aliases: ["html", "htm"] },
  css: { name: "CSS", aliases: ["css"] },
  javascript: { name: "JavaScript", aliases: ["javascript", "js"] },
  typescript: { name: "TypeScript", aliases: ["typescript", "ts"] },
  php: { name: "PHP", aliases: ["php"] },
  python: { name: "Python", aliases: ["python", "py"] },
  sql: { name: "SQL", aliases: ["sql"] },
  bash: {
    name: "Bash",
    aliases: ["bash", "sh", "shell", "zsh", "shellscript", "console"],
  },
  json: { name: "JSON", aliases: ["json"] },
};

export const articleSchema = BlockNoteSchema.create({
  blockSpecs: {
    paragraph: defaultBlockSpecs.paragraph,
    heading: createHeadingBlockSpec({ allowToggleHeadings: false }),
    bulletListItem: defaultBlockSpecs.bulletListItem,
    numberedListItem: defaultBlockSpecs.numberedListItem,
    checkListItem: defaultBlockSpecs.checkListItem,
    quote: defaultBlockSpecs.quote,
    codeBlock: createCodeBlockSpec({
      createHighlighter: codeBlockOptions.createHighlighter,
      defaultLanguage: PLAIN_TEXT_LANGUAGE,
      supportedLanguages: CODE_LANGUAGES,
    }),
    table: defaultBlockSpecs.table,
    divider: defaultBlockSpecs.divider,
    image: ImageBlock(),
    video: VideoBlock(),
    markdown: MarkdownBlock(),
    sectionBreak: SectionBreakBlock(),
    legacyField: LegacyFieldBlock(),
  },
  inlineContentSpecs: defaultInlineContentSpecs,
  styleSpecs: {
    bold: defaultStyleSpecs.bold,
    italic: defaultStyleSpecs.italic,
    strike: defaultStyleSpecs.strike,
    code: defaultStyleSpecs.code,
  },
});

export type ArticleBlockSchema = typeof articleSchema.blockSchema;
export type ArticleInlineContentSchema = typeof articleSchema.inlineContentSchema;
export type ArticleStyleSchema = typeof articleSchema.styleSchema;

export type ArticleBlock = typeof articleSchema.Block;
export type ArticlePartialBlock = typeof articleSchema.PartialBlock;
export type ArticleInlineContent = InlineContent<
  ArticleInlineContentSchema,
  ArticleStyleSchema
>;
export type ArticleStyledText = StyledText<ArticleStyleSchema>;
export type ArticleLink = Link<ArticleStyleSchema>;
export type ArticleStyles = Styles<ArticleStyleSchema>;
export type ArticleEditor = BlockNoteEditor<
  ArticleBlockSchema,
  ArticleInlineContentSchema,
  ArticleStyleSchema
>;

export function resolveCodeLanguage(info: string): string {
  const name = info.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
  const match = Object.entries(CODE_LANGUAGES).find(
    ([id, { aliases }]) => id === name || aliases.includes(name),
  );
  return match?.[0] ?? PLAIN_TEXT_LANGUAGE;
}
