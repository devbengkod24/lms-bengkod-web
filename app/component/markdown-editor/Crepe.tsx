import { Crepe } from "@milkdown/crepe";
import { editorViewCtx, parserCtx } from "@milkdown/kit/core";
import { listener, listenerCtx } from "@milkdown/kit/plugin/listener";
import { Slice } from "@milkdown/kit/prose/model";
import { Selection } from "@milkdown/kit/prose/state";
import { getMarkdown } from "@milkdown/kit/utils";
import { eclipse } from "@uiw/codemirror-theme-eclipse";
import { useAtomValue, useSetAtom } from "jotai";
import throttle from "lodash.throttle";
import { FC, MutableRefObject, useLayoutEffect, useRef } from "react";
import { compressToBase64 } from "lz-string";

import { crepeAPI, markdown } from "./atom";

interface MilkdownProps {
  onChange: (markdown: string) => void;
}

const CrepeEditor: FC<MilkdownProps> = ({ onChange }) => {
  const crepeRef = useRef<Crepe | null>(null);
  const divRef = useRef<HTMLDivElement>(null);
  const content = useAtomValue(markdown);
  const setCrepeAPI = useSetAtom(crepeAPI);

  const apiRef = useRef<{
    update: (markdown: string) => void;
    onShare: () => void;
  } | null>(null);

  // Inisialisasi editor sekali
  useLayoutEffect(() => {
    if (!divRef.current || crepeRef.current) return;

    const crepe = new Crepe({
      root: divRef.current,
      defaultValue: content,
      featureConfigs: {
        [Crepe.Feature.CodeMirror]: { theme: eclipse },
      },
    });

    crepe.editor.use(listener).config((ctx) => {
      ctx.get(listenerCtx).markdownUpdated(
        throttle((_, md) => {
          onChange(md);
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

      apiRef.current = api;
      setCrepeAPI({ loaded: true, ...api });
    });

    return () => {
      crepe.destroy();
      apiRef.current = null;
      setCrepeAPI({
        loaded: false,
        onShare: () => {},
        update: () => {},
      });
    };
  }, [onChange, setCrepeAPI]);

  // Sinkronisasi content dari luar → editor
  useLayoutEffect(() => {
    if (!apiRef.current) return;
    apiRef.current.update(content);
  }, [content]);

  return <div className="crepe flex h-full flex-1 flex-col" ref={divRef} />;
};

export default CrepeEditor;
