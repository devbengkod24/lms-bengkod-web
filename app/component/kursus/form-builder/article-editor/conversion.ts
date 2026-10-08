import { formatImageUrl, parseImageUrl } from "@/app/lib/imageLayout";
import {
  createBlockId,
  isListItem,
  parseMarkdown,
  serializeMarkdown,
  type BlockHint,
  type IdentifiedBlock,
  type MarkdownSource,
  type SourceSpan,
} from "./markdown";
import type { ArticleBlock } from "./schema";

export interface ArticleField {
  id: string;
  builder_field_id?: number | null;
  type: string;
  content: string;
  order: number;
}

export interface ApiBuilderField {
  id?: number | null;
  type: string;
  content?: string | null;
  sort_order?: number | null;
}

export interface LoadedArticle {
  blocks: IdentifiedBlock[];
  spans: SourceSpan[];
  hints: Map<string, BlockHint>;
}

const RICHTEXT_TYPES = new Set(["richtext", "rich_text"]);

export function toSafeContent(content: string | null | undefined): string {
  const text = String(content ?? "");
  const isMissing =
    text.trim() === "" ||
    text.toLowerCase() === "null" ||
    text.toLowerCase() === "undefined";
  return isMissing ? " " : text;
}

export function builderFieldsToArticleFields(
  builderFields: ApiBuilderField[],
  { keepFieldIds }: { keepFieldIds: boolean },
): ArticleField[] {
  return builderFields
    .map((field, index) => ({ field, index }))
    .sort(
      (a, b) =>
        (a.field.sort_order ?? a.index) - (b.field.sort_order ?? b.index) ||
        a.index - b.index,
    )
    .map(({ field, index }, position) => ({
      id: field.id ? `block_${field.id}` : `block_new_${index + 1}`,
      builder_field_id: keepFieldIds ? field.id ?? null : null,
      type: field.type,
      content: toSafeContent(field.content),
      order: position,
    }));
}

export function oldFormatToBlocks(fields: ArticleField[]): LoadedArticle {
  const blocks: IdentifiedBlock[] = [];
  const spans: SourceSpan[] = [];
  const hints = new Map<string, BlockHint>();
  let previousWasRichtext = false;

  for (const field of fields) {
    const content = field.content ?? "";

    if (RICHTEXT_TYPES.has(field.type)) {
      const parsed = parseMarkdown(content);
      if (parsed.blocks.length === 0) continue;
      if (previousWasRichtext) {
        blocks.push({ id: createBlockId(), type: "sectionBreak" });
      }
      blocks.push(...parsed.blocks);
      spans.push(...parsed.spans);
      parsed.hints.forEach((hint, id) => hints.set(id, hint));
      previousWasRichtext = true;
      continue;
    }

    previousWasRichtext = false;
    const url = content.trim();
    if (field.type === "image") {
      blocks.push({
        id: createBlockId(),
        type: "image",
        props: { ...parseImageUrl(url), origin: "component" },
      });
    } else if (field.type === "video") {
      blocks.push({
        id: createBlockId(),
        type: "video",
        props: { url, origin: "component" },
      });
    } else {
      blocks.push({
        id: createBlockId(),
        type: "legacyField",
        props: { fieldType: field.type, payload: content },
      });
    }
  }

  return { blocks, spans, hints };
}

export function registerMarkdownSource(
  source: MarkdownSource,
  document: ArticleBlock[],
  loaded: LoadedArticle,
): MarkdownSource {
  const blocksById = new Map(document.map((block) => [block.id, block]));
  for (const span of loaded.spans) {
    const group = span.blockIds.map((id) => blocksById.get(id));
    if (group.some((block) => block === undefined)) continue;
    source.spans.set(span.blockIds[0], {
      ...span,
      fingerprint: JSON.stringify(group),
    });
  }
  loaded.hints.forEach((hint, id) => source.hints.set(id, hint));
  return source;
}

export function createMarkdownSource(
  document: ArticleBlock[],
  loaded: LoadedArticle,
): MarkdownSource {
  return registerMarkdownSource(
    { spans: new Map(), hints: new Map() },
    document,
    loaded,
  );
}

function isStandaloneComponent(block: ArticleBlock): boolean {
  if (block.type === "sectionBreak" || block.type === "legacyField") return true;
  return (
    (block.type === "image" || block.type === "video") &&
    block.props.origin === "component"
  );
}

function flattenForSave(block: ArticleBlock): ArticleBlock[] {
  if (block.children.length === 0) return [block];
  if (!isListItem(block)) {
    return [{ ...block, children: [] }, ...block.children.flatMap(flattenForSave)];
  }
  const lifted: ArticleBlock[] = [];
  const keepNested = (children: ArticleBlock[]): ArticleBlock[] =>
    children.flatMap((child) => {
      if (isStandaloneComponent(child)) {
        lifted.push(...flattenForSave(child));
        return [];
      }
      return [{ ...child, children: keepNested(child.children) }];
    });
  return [{ ...block, children: keepNested(block.children) }, ...lifted];
}

export function blocksToOldFormat(
  document: ArticleBlock[],
  source: MarkdownSource,
): ArticleField[] {
  const fields: Pick<ArticleField, "type" | "content">[] = [];
  let segment: ArticleBlock[] = [];

  const flushSegment = () => {
    const markdown = serializeMarkdown(segment, source);
    if (markdown.trim()) fields.push({ type: "richtext", content: markdown });
    segment = [];
  };

  for (const block of document.flatMap(flattenForSave)) {
    if (block.type === "sectionBreak") {
      flushSegment();
    } else if (block.type === "legacyField") {
      flushSegment();
      fields.push({ type: block.props.fieldType, content: block.props.payload });
    } else if (
      (block.type === "image" || block.type === "video") &&
      block.props.origin === "component"
    ) {
      flushSegment();
      if (block.props.url) {
        fields.push({
          type: block.type,
          content: block.type === "image" ? formatImageUrl(block.props) : block.props.url,
        });
      }
    } else {
      segment.push(block);
    }
  }
  flushSegment();

  return fields.map((field, index) => ({
    id: `field_${index + 1}`,
    ...field,
    order: index,
  }));
}
