"use client";

import "@blocknote/mantine/style.css";
import "./article-editor.css";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "react-toastify";
import {
  SideMenuExtension,
  filterSuggestionItems,
  getDefaultSlashMenuItems,
  insertOrUpdateBlockForSlashMenu,
} from "@blocknote/core/extensions";
import {
  AddBlockButton,
  BasicTextStyleButton,
  CreateLinkButton,
  DragHandleButton,
  FormattingToolbar,
  FormattingToolbarController,
  RemoveBlockItem,
  SideMenu,
  SideMenuController,
  SuggestionMenuController,
  getDefaultReactSlashMenuItems,
  useBlockNoteEditor,
  useComponentsContext,
  useCreateBlockNote,
  useExtensionState,
  useSelectedBlocks,
  type DefaultReactSuggestionItem,
  type FloatingUIOptions,
  type SideMenuProps,
} from "@blocknote/react";
import { BlockNoteView, type Theme } from "@blocknote/mantine";
import { IMAGE_ALIGNS, IMAGE_WIDTHS, type ImageAlign } from "@/app/lib/imageLayout";
import type { Template } from "../ToolboxSidebar";
import TemplatePicker from "./TemplatePicker";
import { SECTION_BREAK_ITEM, articleEditorDictionary } from "./dictionary";
import {
  blocksToOldFormat,
  builderFieldsToArticleFields,
  createMarkdownSource,
  oldFormatToBlocks,
  registerMarkdownSource,
  type ArticleField,
} from "./conversion";
import { menuMiddleware, toolbarMiddleware } from "./floating";
import { createBlockId } from "./markdown";
import {
  articleSchema,
  type ArticleBlock,
  type ArticleBlockSchema,
  type ArticleEditor,
  type ArticleInlineContentSchema,
  type ArticlePartialBlock,
  type ArticleStyleSchema,
} from "./schema";

const lmsTheme: Theme = {
  colors: {
    editor: { text: "#334155", background: "#ffffff" },
    menu: { text: "#334155", background: "#ffffff" },
    tooltip: { text: "#ffffff", background: "#0f172a" },
    hovered: { text: "#1e3a8a", background: "#f1f5f9" },
    selected: { text: "#ffffff", background: "#1e3a8a" },
    disabled: { text: "#94a3b8", background: "#f8fafc" },
    shadow: "rgba(15, 23, 42, 0.08)",
    border: "#e2e8f0",
    sideMenu: "#94a3b8",
  },
  borderRadius: 8,
  fontFamily: "inherit",
};

const slashMenuFloatingOptions: FloatingUIOptions = {
  useFloatingOptions: {
    strategy: "fixed",
    placement: "bottom-start",
    middleware: menuMiddleware(10),
  },
};

const formattingToolbarFloatingOptions: FloatingUIOptions = {
  useFloatingOptions: {
    strategy: "fixed",
    middleware: toolbarMiddleware(10),
  },
};

const raisedSideMenuFloatingOptions: FloatingUIOptions = {
  elementProps: { style: { zIndex: 61 } },
};

const SideMenuLayerContext = createContext<(isRaised: boolean) => void>(() => undefined);

const SLASH_MENU_ORDER = [
  "paragraph",
  "heading",
  "heading_2",
  "heading_3",
  "bullet_list",
  "numbered_list",
  "check_list",
  "quote",
  "code_block",
  "table",
  "divider",
  "image",
  "video",
] as const;

type ConvertibleType =
  | "paragraph"
  | "heading"
  | "bulletListItem"
  | "numberedListItem"
  | "checkListItem"
  | "quote"
  | "codeBlock";

const BLOCK_TYPE_OPTIONS: { label: string; type: ConvertibleType; level?: 1 | 2 | 3 }[] = [
  { label: "Paragraf", type: "paragraph" },
  { label: "Heading 1", type: "heading", level: 1 },
  { label: "Heading 2", type: "heading", level: 2 },
  { label: "Heading 3", type: "heading", level: 3 },
  { label: "Bullet list", type: "bulletListItem" },
  { label: "Numbered list", type: "numberedListItem" },
  { label: "Checklist", type: "checkListItem" },
  { label: "Quote", type: "quote" },
  { label: "Code block", type: "codeBlock" },
];

const CONVERTIBLE_TYPES = new Set<string>(BLOCK_TYPE_OPTIONS.map((option) => option.type));

type ImageBlock = Extract<ArticleBlock, { type: "image" }>;

const IMAGE_WIDTH_LABELS: Record<(typeof IMAGE_WIDTHS)[number], string> = {
  "25": "Kecil",
  "50": "Sedang",
  "75": "Besar",
  "100": "Penuh",
};

const IMAGE_ALIGN_OPTIONS: Record<ImageAlign, { label: string; path: string }> = {
  left: { label: "Rata kiri", path: "M4 6h16M4 12h10M4 18h13" },
  center: { label: "Rata tengah", path: "M4 6h16M7 12h10M5.5 18h13" },
  right: { label: "Rata kanan", path: "M4 6h16M10 12h10M7 18h13" },
};

function useArticleEditor(): ArticleEditor {
  return useBlockNoteEditor<
    ArticleBlockSchema,
    ArticleInlineContentSchema,
    ArticleStyleSchema
  >();
}

function useSideMenuBlock(editor: ArticleEditor): ArticleBlock | undefined {
  const blockId = useExtensionState(SideMenuExtension, {
    editor,
    selector: (state) => state?.block.id,
  });
  return blockId ? editor.getBlock(blockId) : undefined;
}

function SectionBreakIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M3 12h3M10 12h4M18 12h3" strokeLinecap="round" />
    </svg>
  );
}

function getSlashMenuItems(editor: ArticleEditor): DefaultReactSuggestionItem[] {
  const coreItems = getDefaultSlashMenuItems(editor);
  const reactItems = getDefaultReactSlashMenuItems(editor);
  const itemsByKey = new Map(coreItems.map((item, index) => [item.key, reactItems[index]]));

  const insertBlock = (block: ArticlePartialBlock) => () => {
    insertOrUpdateBlockForSlashMenu(editor, block);
  };
  const clickOverrides: Partial<Record<(typeof SLASH_MENU_ORDER)[number], () => void>> = {
    table: insertBlock({
      type: "table",
      content: {
        type: "tableContent",
        headerRows: 1,
        rows: [{ cells: ["", "", ""] }, { cells: ["", "", ""] }],
      },
    }),
    image: insertBlock({ type: "image" }),
    video: insertBlock({ type: "video" }),
  };

  const sectionBreakItem: DefaultReactSuggestionItem = {
    ...SECTION_BREAK_ITEM,
    icon: <SectionBreakIcon />,
    onItemClick: insertBlock({ type: "sectionBreak" }),
  };

  return SLASH_MENU_ORDER.flatMap((key) => {
    const item = itemsByKey.get(key);
    if (!item) return [];
    const onItemClick = clickOverrides[key];
    const resolvedItem = onItemClick ? { ...item, onItemClick } : item;
    return key === "divider" ? [resolvedItem, sectionBreakItem] : [resolvedItem];
  });
}

function RaiseSideMenuLayer() {
  const setRaised = useContext(SideMenuLayerContext);
  useEffect(() => {
    setRaised(true);
    return () => setRaised(false);
  }, [setRaised]);
  return null;
}

function ChangeBlockTypeItem() {
  const Components = useComponentsContext();
  const editor = useArticleEditor();
  const block = useSideMenuBlock(editor);
  const triggerLabelRef = useRef<HTMLSpanElement>(null);
  if (!Components || !block || !CONVERTIBLE_TYPES.has(block.type)) return null;

  const openSubmenu = () => {
    triggerLabelRef.current
      ?.closest<HTMLElement>("[data-menu-item]")
      ?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  };

  const isCurrent = (option: (typeof BLOCK_TYPE_OPTIONS)[number]) =>
    option.type === block.type &&
    (block.type !== "heading" || block.props.level === option.level);

  return (
    <Components.Generic.Menu.Root position="right-start" sub>
      <Components.Generic.Menu.Trigger sub>
        <Components.Generic.Menu.Item
          className="bn-menu-item"
          subTrigger
          onClick={openSubmenu}
        >
          <span ref={triggerLabelRef}>Ubah tipe</span>
        </Components.Generic.Menu.Item>
      </Components.Generic.Menu.Trigger>
      <Components.Generic.Menu.Dropdown
        sub
        className="bn-menu-dropdown article-block-type-menu"
      >
        {BLOCK_TYPE_OPTIONS.map((option) => (
          <Components.Generic.Menu.Item
            key={option.label}
            className="bn-menu-item"
            checked={isCurrent(option)}
            onClick={() =>
              editor.updateBlock(
                block,
                option.type === "heading"
                  ? { type: "heading", props: { level: option.level } }
                  : { type: option.type },
              )
            }
          >
            {option.label}
          </Components.Generic.Menu.Item>
        ))}
      </Components.Generic.Menu.Dropdown>
    </Components.Generic.Menu.Root>
  );
}

function withFreshIds(block: ArticleBlock): ArticlePartialBlock {
  return { ...block, id: createBlockId(), children: block.children.map(withFreshIds) };
}

function DuplicateBlockItem() {
  const Components = useComponentsContext();
  const editor = useArticleEditor();
  const block = useSideMenuBlock(editor);
  if (!Components || !block) return null;

  return (
    <Components.Generic.Menu.Item
      className="bn-menu-item"
      onClick={() => editor.insertBlocks([withFreshIds(block)], block, "after")}
    >
      Duplikat
    </Components.Generic.Menu.Item>
  );
}

function ArticleSideMenu(props: SideMenuProps) {
  return (
    <SideMenu {...props}>
      <AddBlockButton />
      <DragHandleButton {...props}>
        <RaiseSideMenuLayer />
        <ChangeBlockTypeItem />
        <DuplicateBlockItem />
        <RemoveBlockItem>Hapus</RemoveBlockItem>
      </DragHandleButton>
    </SideMenu>
  );
}

function ImageLayoutToolbar({ block }: { block: ImageBlock }) {
  const Components = useComponentsContext();
  const editor = useArticleEditor();
  if (!Components) return null;

  const setLayout = (props: Partial<Pick<ImageBlock["props"], "width" | "align">>) => {
    editor.focus();
    editor.updateBlock(block, { props });
  };

  return (
    <FormattingToolbar>
      {IMAGE_WIDTHS.map((width) => (
        <Components.FormattingToolbar.Button
          key={width}
          className="bn-button"
          mainTooltip={IMAGE_WIDTH_LABELS[width]}
          isSelected={block.props.width === width}
          onClick={() => setLayout({ width })}
        >
          {width}%
        </Components.FormattingToolbar.Button>
      ))}
      <span className="mx-1 h-5 w-px bg-[#e2e8f0]" />
      {IMAGE_ALIGNS.map((align) => (
        <Components.FormattingToolbar.Button
          key={align}
          className="bn-button"
          label={IMAGE_ALIGN_OPTIONS[align].label}
          mainTooltip={IMAGE_ALIGN_OPTIONS[align].label}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d={IMAGE_ALIGN_OPTIONS[align].path} strokeLinecap="round" />
            </svg>
          }
          isSelected={block.props.align === align}
          onClick={() => setLayout({ align })}
        />
      ))}
    </FormattingToolbar>
  );
}

function ArticleFormattingToolbar() {
  const editor = useArticleEditor();
  const selectedBlocks = useSelectedBlocks(editor);
  const selected = selectedBlocks.length === 1 ? editor.getBlock(selectedBlocks[0].id) : undefined;
  if (selected?.type === "image") {
    return <ImageLayoutToolbar block={selected} />;
  }

  return (
    <FormattingToolbar>
      <BasicTextStyleButton basicTextStyle="bold" />
      <BasicTextStyleButton basicTextStyle="italic" />
      <BasicTextStyleButton basicTextStyle="strike" />
      <BasicTextStyleButton basicTextStyle="code" />
      <CreateLinkButton />
    </FormattingToolbar>
  );
}

function isEmptyParagraph(block: ArticleBlock): boolean {
  return block.type === "paragraph" && block.content.length === 0 && block.children.length === 0;
}

interface ArticleBlockEditorProps {
  initialFields: ArticleField[];
  title: string;
  isAdmin: boolean;
  toolbarAction?: ReactNode;
  onTitleChange: (title: string) => void;
  onFieldsChange: (fields: ArticleField[]) => void;
  onEditorReady?: (editor: ArticleEditor | null) => void;
}

export default function ArticleBlockEditor({
  initialFields,
  title,
  isAdmin,
  toolbarAction,
  onTitleChange,
  onFieldsChange,
  onEditorReady,
}: ArticleBlockEditorProps) {
  const [loaded] = useState(() => oldFormatToBlocks(initialFields));
  const editor = useCreateBlockNote({
    schema: articleSchema,
    initialContent: loaded.blocks.length > 0 ? loaded.blocks : undefined,
    dictionary: articleEditorDictionary,
    domAttributes: {
      editor: { spellcheck: "false" },
    },
    tables: {
      splitCells: false,
      cellBackgroundColor: false,
      cellTextColor: false,
      headers: false,
    },
  });
  const [markdownSource] = useState(() => createMarkdownSource(editor.document, loaded));
  const insertionTargetRef = useRef<string | null>(null);
  const [isSideMenuRaised, setSideMenuRaised] = useState(false);

  useEffect(() => {
    onEditorReady?.(editor);
    return () => onEditorReady?.(null);
  }, [editor, onEditorReady]);

  const emitFields = () => onFieldsChange(blocksToOldFormat(editor.document, markdownSource));

  const rememberInsertionTarget = () => {
    insertionTargetRef.current = editor.isFocused()
      ? editor.getTextCursorPosition().block.id
      : null;
  };

  const insertTemplate = (template: Template) => {
    const fields = builderFieldsToArticleFields(template.builder_fields ?? [], {
      keepFieldIds: false,
    });
    const templateArticle = oldFormatToBlocks(fields);
    if (templateArticle.blocks.length === 0) {
      toast.info("Template ini belum berisi konten");
      return;
    }

    const target = insertionTargetRef.current
      ? editor.getBlock(insertionTargetRef.current)
      : undefined;
    const anchor = target ?? editor.document[editor.document.length - 1];
    if (isEmptyParagraph(anchor)) {
      editor.replaceBlocks([anchor], templateArticle.blocks);
    } else {
      editor.insertBlocks(templateArticle.blocks, anchor, "after");
    }

    registerMarkdownSource(markdownSource, editor.document, templateArticle);
    emitFields();
    toast.success(`Template "${template.title}" disisipkan`);
  };

  return (
    <div className="article-canvas" lang="id">
      <div className="article-canvas-toolbar">
        {toolbarAction}
        <TemplatePicker
          isAdmin={isAdmin}
          onBeforeOpen={rememberInsertionTarget}
          onPick={insertTemplate}
        />
      </div>
      <input
        type="text"
        value={title}
        onChange={(event) => onTitleChange(event.target.value)}
        placeholder="Judul artikel"
        spellCheck={false}
        className="article-title"
      />
      <BlockNoteView
        editor={editor}
        theme={lmsTheme}
        className="article-editor"
        sideMenu={false}
        slashMenu={false}
        formattingToolbar={false}
        filePanel={false}
        emojiPicker={false}
        onChange={emitFields}
      >
        <FormattingToolbarController
          formattingToolbar={ArticleFormattingToolbar}
          floatingUIOptions={formattingToolbarFloatingOptions}
        />
        <SuggestionMenuController
          triggerCharacter="/"
          getItems={async (query) => filterSuggestionItems(getSlashMenuItems(editor), query)}
          floatingUIOptions={slashMenuFloatingOptions}
        />
        <SideMenuLayerContext.Provider value={setSideMenuRaised}>
          <SideMenuController
            sideMenu={ArticleSideMenu}
            floatingUIOptions={isSideMenuRaised ? raisedSideMenuFloatingOptions : undefined}
          />
        </SideMenuLayerContext.Provider>
      </BlockNoteView>
    </div>
  );
}
