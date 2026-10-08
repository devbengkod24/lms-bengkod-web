"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  createReactBlockSpec,
  type ReactCustomBlockRenderProps,
} from "@blocknote/react";
import {
  IMAGE_ALIGNS,
  MEDIA_MAX_WIDTH,
  imageLayoutStyle,
  imageSources,
  parseImageUrl,
  toImageWidth,
} from "@/app/lib/imageLayout";
import ImagePickerModal from "../ImagePickerModal";
import { getYoutubeId, toYoutubeWatchUrl } from "./youtube";

const originProp = {
  default: "component",
  values: ["component", "markdown"],
} as const;

const imageBlockConfig = {
  type: "image",
  propSchema: {
    url: { default: "" },
    alt: { default: "" },
    width: { default: "auto" },
    align: { default: "center", values: IMAGE_ALIGNS },
    origin: originProp,
  },
  content: "none",
} as const;

const videoBlockConfig = {
  type: "video",
  propSchema: {
    url: { default: "" },
    origin: originProp,
  },
  content: "none",
} as const;

const markdownBlockConfig = {
  type: "markdown",
  propSchema: {},
  content: "inline",
} as const;

const sectionBreakBlockConfig = {
  type: "sectionBreak",
  propSchema: {},
  content: "none",
} as const;

const legacyFieldBlockConfig = {
  type: "legacyField",
  propSchema: {
    fieldType: { default: "" },
    payload: { default: "" },
  },
  content: "none",
} as const;

const IMAGE_URL_PATTERN = /^(https?:\/\/|\/|data:image\/)\S+$/;

const ghostButtonClass =
  "rounded-md px-2 py-1 text-xs font-medium text-primary1 transition-colors hover:bg-primary5";

const floatingButtonClass =
  "rounded-md border border-[#e2e8f0] bg-white px-2 py-1 text-xs font-medium text-neutral2 transition-colors hover:text-primary1";

const resizeHandleClass =
  "absolute top-1/2 h-12 max-h-[50%] w-1.5 -translate-y-1/2 cursor-ew-resize touch-none rounded-full border border-white bg-[#0f172a]/60 transition-opacity";

type ResizeHandle = "left" | "right";

interface ResizeState {
  handle: ResizeHandle;
  startX: number;
  startWidth: number;
  frameWidth: number;
}

function clientXOf(event: MouseEvent | TouchEvent | ReactMouseEvent | ReactTouchEvent): number {
  return "touches" in event ? event.touches[0].clientX : event.clientX;
}

function UrlForm({
  placeholder,
  submitLabel,
  initialValue = "",
  validate,
  onSubmit,
  onCancel,
}: {
  placeholder: string;
  submitLabel: string;
  initialValue?: string;
  validate: (value: string) => string | null;
  onSubmit: (value: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = value.trim();
    const validationError = validate(trimmed);
    if (validationError) {
      setError(validationError);
      return;
    }
    onSubmit(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex items-center gap-2">
        <input
          autoFocus
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") onCancel();
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-[8px] border border-[#e2e8f0] bg-white px-3 py-1.5 text-sm text-neutral1 outline-none transition-colors focus:border-primary1"
        />
        <button
          type="submit"
          className="rounded-[8px] bg-primary1 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary2"
        >
          {submitLabel}
        </button>
        <button type="button" onClick={onCancel} className={ghostButtonClass}>
          Batal
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-red2">{error}</p>}
    </form>
  );
}

function EmptyMediaRow({
  label,
  detail,
  children,
}: {
  label: string;
  detail?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-[8px] bg-neutral5 px-4 py-3">
      <span className="text-sm text-neutral3">{label}</span>
      {detail && (
        <span className="min-w-0 flex-1 truncate text-xs text-neutral3" title={detail}>
          {detail}
        </span>
      )}
      <div className="ml-auto flex items-center gap-1">{children}</div>
    </div>
  );
}

function ImageBlockView({
  block,
  editor,
}: ReactCustomBlockRenderProps<typeof imageBlockConfig>) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const [resize, setResize] = useState<ResizeState | null>(null);
  const [draftWidth, setDraftWidth] = useState<string | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const { url, alt, width, align } = block.props;
  const isBroken = url !== "" && url === brokenUrl;

  useEffect(() => {
    if (!resize) return;
    let nextWidth: string | null = null;

    const handleMove = (event: MouseEvent | TouchEvent) => {
      const direction = resize.handle === "left" ? -1 : 1;
      const delta = (clientXOf(event) - resize.startX) * direction * (align === "center" ? 2 : 1);
      nextWidth = toImageWidth(((resize.startWidth + delta) / resize.frameWidth) * 100);
      setDraftWidth(nextWidth);
    };
    const handleEnd = () => {
      setResize(null);
      setDraftWidth(null);
      if (nextWidth) editor.updateBlock(block, { props: { width: nextWidth } });
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("touchmove", handleMove);
    window.addEventListener("mouseup", handleEnd);
    window.addEventListener("touchend", handleEnd);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchend", handleEnd);
    };
  }, [resize, align, block, editor]);

  const startResize =
    (handle: ResizeHandle) => (event: ReactMouseEvent | ReactTouchEvent) => {
      const frame = frameRef.current;
      const container = frame?.parentElement;
      if (!frame || !container) return;
      event.preventDefault();
      setResize({
        handle,
        startX: clientXOf(event),
        startWidth: frame.offsetWidth,
        frameWidth: Math.min(container.clientWidth, MEDIA_MAX_WIDTH),
      });
    };

  const setUrl = (nextUrl: string) => {
    editor.updateBlock(block, { props: { url: parseImageUrl(nextUrl).url } });
    setIsEditingUrl(false);
  };

  const urlForm = (
    <UrlForm
      placeholder="https://contoh.com/gambar.png"
      submitLabel="Pakai"
      initialValue={url}
      validate={(value) =>
        IMAGE_URL_PATTERN.test(value) ? null : "URL gambar tidak valid"
      }
      onSubmit={setUrl}
      onCancel={() => setIsEditingUrl(false)}
    />
  );

  return (
    <div className="w-full" contentEditable={false}>
      {url && !isBroken ? (
        <>
          <div
            ref={frameRef}
            className="group relative"
            style={imageLayoutStyle({ width: draftWidth ?? width, align })}
          >
            <img
              {...imageSources({ url, width })}
              alt={alt}
              draggable={false}
              onError={() => setBrokenUrl(url)}
              className="block w-full rounded-[8px]"
            />
            {editor.isEditable && !isEditingUrl && (
              <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => setIsPickerOpen(true)}
                  className={floatingButtonClass}
                >
                  Ganti
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingUrl(true)}
                  className={floatingButtonClass}
                >
                  URL
                </button>
              </div>
            )}
            {editor.isEditable &&
              (["left", "right"] as const).map((handle) => (
                <div
                  key={handle}
                  className={`${resizeHandleClass} ${handle === "left" ? "left-1.5" : "right-1.5"} ${
                    resize ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                  onMouseDown={startResize(handle)}
                  onTouchStart={startResize(handle)}
                />
              ))}
            {draftWidth && (
              <span className="absolute left-2 top-2 rounded-md bg-[#0f172a]/70 px-1.5 py-0.5 text-xs font-medium text-white">
                {draftWidth}%
              </span>
            )}
          </div>
          {isEditingUrl && <div className="mx-auto mt-2 max-w-[720px]">{urlForm}</div>}
        </>
      ) : isEditingUrl ? (
        urlForm
      ) : (
        <EmptyMediaRow
          label={isBroken ? "Gambar tidak dapat dimuat" : "Gambar kosong"}
          detail={isBroken ? url : undefined}
        >
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className={ghostButtonClass}
          >
            Pilih dari pustaka
          </button>
          <button
            type="button"
            onClick={() => setIsEditingUrl(true)}
            className={ghostButtonClass}
          >
            Tempel URL
          </button>
        </EmptyMediaRow>
      )}
      {isPickerOpen &&
        createPortal(
          <ImagePickerModal
            isOpen
            onClose={() => setIsPickerOpen(false)}
            onSelect={(image) => setUrl(image.full_url)}
          />,
          document.body,
        )}
    </div>
  );
}

function VideoBlockView({
  block,
  editor,
}: ReactCustomBlockRenderProps<typeof videoBlockConfig>) {
  const [isEditingUrl, setIsEditingUrl] = useState(!block.props.url);
  const { url } = block.props;
  const videoId = getYoutubeId(url);

  const urlForm = (
    <UrlForm
      placeholder="https://www.youtube.com/watch?v=..."
      submitLabel="Sematkan"
      initialValue={url}
      validate={(value) =>
        getYoutubeId(value) ? null : "Masukkan URL video YouTube yang valid"
      }
      onSubmit={(value) => {
        const id = getYoutubeId(value);
        if (!id) return;
        editor.updateBlock(block, { props: { url: toYoutubeWatchUrl(id) } });
        setIsEditingUrl(false);
      }}
      onCancel={() => setIsEditingUrl(false)}
    />
  );

  if (!url) {
    return (
      <div className="w-full" contentEditable={false}>
        {isEditingUrl ? (
          urlForm
        ) : (
          <EmptyMediaRow label="Video kosong">
            <button
              type="button"
              onClick={() => setIsEditingUrl(true)}
              className={ghostButtonClass}
            >
              Tempel URL YouTube
            </button>
          </EmptyMediaRow>
        )}
      </div>
    );
  }

  return (
    <div className="w-full" contentEditable={false}>
      <div className="group relative mx-auto w-full max-w-[720px]">
        {videoId ? (
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            title="Video YouTube"
            className="block aspect-video w-full rounded-[8px]"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="rounded-[8px] bg-neutral5 px-4 py-3 text-sm text-neutral3">
            {url}
          </div>
        )}
        {editor.isEditable && !isEditingUrl && (
          <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              type="button"
              onClick={() => setIsEditingUrl(true)}
              className={floatingButtonClass}
            >
              Ganti URL
            </button>
          </div>
        )}
        {isEditingUrl && <div className="mt-2">{urlForm}</div>}
      </div>
    </div>
  );
}

export const ImageBlock = createReactBlockSpec(imageBlockConfig, {
  render: ImageBlockView,
});

export const VideoBlock = createReactBlockSpec(videoBlockConfig, {
  render: VideoBlockView,
});

export const MarkdownBlock = createReactBlockSpec(markdownBlockConfig, {
  meta: { code: true, hardBreakShortcut: "enter" },
  render: ({ contentRef }) => (
    <div className="article-markdown-block">
      <span className="article-markdown-label" contentEditable={false}>
        Markdown
      </span>
      <div ref={contentRef} className="article-markdown-source" />
    </div>
  ),
});

export const SectionBreakBlock = createReactBlockSpec(sectionBreakBlockConfig, {
  render: () => (
    <div
      className="article-section-break"
      contentEditable={false}
      title="Pemisah bagian"
    >
      <span>Pemisah bagian</span>
    </div>
  ),
});

export const LegacyFieldBlock = createReactBlockSpec(legacyFieldBlockConfig, {
  render: ({ block }) => (
    <div
      className="w-full rounded-[8px] border border-dashed border-[#e2e8f0] px-4 py-3 text-sm text-neutral3"
      contentEditable={false}
    >
      Komponen{" "}
      <span className="font-medium text-neutral2">{block.props.fieldType}</span>{" "}
      dari editor lama. Tidak bisa diubah di sini, tetapi tetap tersimpan.
    </div>
  ),
});
