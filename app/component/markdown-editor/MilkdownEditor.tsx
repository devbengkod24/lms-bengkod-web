import { MutableRefObject, useLayoutEffect, useRef, type FC } from "react";
import { Crepe } from "@milkdown/crepe";
import { Selection } from "@milkdown/kit/prose/state";
import { listener, listenerCtx } from "@milkdown/kit/plugin/listener";
import throttle from "lodash.throttle";
import { compressToBase64 } from "lz-string";
import { getMarkdown } from "@milkdown/kit/utils";
import { editorViewCtx, parserCtx } from "@milkdown/kit/core";
import { Slice } from "@milkdown/kit/prose/model";
import { crepeAPI } from "./atom";
import { useSetAtom } from "jotai";

import { gfm } from "@milkdown/kit/preset/gfm";
import { commonmark } from "@milkdown/kit/preset/commonmark";

import "@milkdown/crepe/theme/common/style.css";
import "@milkdown/crepe/theme/frame.css";

interface MilkdownEditorProps {
  className?: string;
  content: string;
  onChange?: (markdown: string) => void;
}

export const MilkdownEditor: FC<MilkdownEditorProps> = ({
  className,
  content,
  onChange,
}) => {
  const divRef = useRef<HTMLDivElement>(null);
  const crepeRef = useRef<Crepe | null>(null);
  const setCrepeAPI = useSetAtom(crepeAPI);

  // Inisialisasi editor sekali
  useLayoutEffect(() => {
    if (!divRef.current || crepeRef.current) return;

    const crepe = new Crepe({
      root: divRef.current,
      defaultValue: content,
      features: {
        [Crepe.Feature.Toolbar]: true,
        [Crepe.Feature.BlockEdit]: true,
        [Crepe.Feature.Latex]: true,
        [Crepe.Feature.CodeMirror]: true,
        [Crepe.Feature.ListItem]: true,
        [Crepe.Feature.Cursor]: true,
        [Crepe.Feature.ImageBlock]: true,
        [Crepe.Feature.Placeholder]: true,
      },
    });

    crepe.editor
      .use(commonmark)
      .use(gfm)
      .use(listener)
      .config((ctx) => {
        ctx.get(listenerCtx).markdownUpdated(
          throttle((_, md) => {
            onChange?.(md);
          }, 200)
        );
      });

    crepe.create().then(() => {
      (crepeRef as MutableRefObject<Crepe>).current = crepe;

      const api = {
        update: (markdown: string) => {
          const editor = crepeRef.current;
          if (!editor) return;
          if (editor.getMarkdown() === markdown) return;

          editor.editor.action((ctx) => {
            const view = ctx.get(editorViewCtx);
            const parser = ctx.get(parserCtx);
            const doc = parser(markdown);
            if (!doc) return;

            let tr = view.state.tr.replace(
              0,
              view.state.doc.content.size,
              new Slice(doc.content, 0, 0)
            );

            tr = tr.setSelection(
              Selection.near(
                tr.doc.resolve(
                  Math.min(view.state.selection.from, doc.content.size - 2)
                )
              )
            );

            view.dispatch(tr);
          });
        },
        onShare: () => {
          const md = crepe.editor.action(getMarkdown());
          const base64 = compressToBase64(md);
          const url = new URL(location.href);
          url.searchParams.set("text", base64);
          navigator.clipboard.writeText(url.toString());
          window.history.pushState({}, "", url.toString());
        },
      };

      setCrepeAPI({ loaded: true, ...api });
    });

    return () => {
      crepe.destroy();
      setCrepeAPI({
        loaded: false,
        onShare: () => {},
        update: () => {},
      });
    };
  }, [onChange, setCrepeAPI]);

  return (
    <div
      className={`crepe flex h-full flex-1 flex-col overflow-y-scroll ${
        className || ""
      }`}
      ref={divRef}
    />
  );
};

export default MilkdownEditor;
