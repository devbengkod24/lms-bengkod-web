import { MutableRefObject, useLayoutEffect, useRef, type FC } from "react";
import { Crepe } from "@milkdown/crepe";
import { Selection } from "@milkdown/kit/prose/state";
import { listener, listenerCtx } from "@milkdown/kit/plugin/listener";
import throttle from "lodash.throttle";
import { compressToBase64 } from "lz-string";
import { getMarkdown } from "@milkdown/kit/utils";
import { editorViewCtx, parserCtx } from "@milkdown/kit/core";
import { Slice } from "@milkdown/kit/prose/model";
import { crepeAPI, markdown } from "./atom";
import { useSetAtom } from "jotai";

import { gfm } from "@milkdown/kit/preset/gfm";
import { commonmark } from "@milkdown/kit/preset/commonmark";

import "@milkdown/crepe/theme/common/style.css";
import "@milkdown/crepe/theme/frame.css";

interface MilkdownEditorProps {
  className?: string;
  content: any;
  onChange?: (markdown: string) => void;
}

export const MilkdownEditor: FC<MilkdownEditorProps> = ({
  className,
  content,
  onChange,
}) => {
  const divRef = useRef<HTMLDivElement>(null);
  const crepeRef = useRef<Crepe>(null);
  const loading = useRef(false);
  const setCrepeAPI = useSetAtom(crepeAPI);

  useLayoutEffect(() => {
    if (!divRef.current || loading.current || crepeRef.current) return;

    loading.current = true;
    const crepe = new Crepe({
      root: divRef.current,
      defaultValue: content,
      features: {
        [Crepe.Feature.Toolbar]: true,
        [Crepe.Feature.BlockEdit]: true,
        [Crepe.Feature.Table]: false,
        [Crepe.Feature.Latex]: true,
        [Crepe.Feature.CodeMirror]: true,
        [Crepe.Feature.ListItem]: true,
        [Crepe.Feature.LinkTooltip]: false,
        [Crepe.Feature.Cursor]: true,
        [Crepe.Feature.ImageBlock]: true,
        [Crepe.Feature.Placeholder]: true,
      },
      featureConfigs: {
        [Crepe.Feature.Toolbar]: {
          codeIcon: undefined,
        },
        [Crepe.Feature.BlockEdit]: {
          buildMenu: () => {},
        },
        [Crepe.Feature.ListItem]: {},
        [Crepe.Feature.LinkTooltip]: {},
        [Crepe.Feature.Cursor]: {},
        [Crepe.Feature.ImageBlock]: {},
        [Crepe.Feature.Placeholder]: {},
      },
    });

    crepe.editor
      .use(commonmark)
      .use(gfm)
      .use(listener)
      .config((ctx) => {
        ctx.get(listenerCtx).markdownUpdated(
          throttle((_, markdown) => {
            onChange?.(markdown);
          }, 200)
        );
      });

    crepe.create().then(() => {
      (crepeRef as MutableRefObject<Crepe>).current = crepe;
      loading.current = false;
    });

    setCrepeAPI({
      loaded: true,
      onShare: () => {
        const content = crepe.editor.action(getMarkdown());
        // const base64 = encode(content);
        const base64 = compressToBase64(content);

        const url = new URL(location.href);
        url.searchParams.set("text", base64);
        navigator.clipboard.writeText(url.toString()).then(() => {
          // toast("Share link copied.", "success");
        });
        window.history.pushState({}, "", url.toString());
      },
      update: (markdown: string) => {
        const crepe = crepeRef.current;
        if (!crepe) return;
        if (crepe.getMarkdown() === markdown) return;
        crepe.editor.action((ctx) => {
          const view = ctx.get(editorViewCtx);
          const parser = ctx.get(parserCtx);
          const doc = parser(markdown);
          if (!doc) return;
          const state = view.state;
          const selection = state.selection;
          const { from } = selection;
          let tr = state.tr;
          tr = tr.replace(
            0,
            state.doc.content.size,
            new Slice(doc.content, 0, 0)
          );
          const docSize = doc.content.size;
          const safeFrom = Math.min(from, docSize - 2);
          tr = tr.setSelection(Selection.near(tr.doc.resolve(safeFrom)));
          view.dispatch(tr);
        });
      },
    });

    return () => {
      if (loading.current) return;
      crepe.destroy();
      setCrepeAPI({
        loaded: false,
        onShare: () => {},
        update: () => {},
      });
    };
  }, [content, onChange]);

  return (
    <div
      className={`crepe flex h-full flex-1 flex-col overflow-y-scroll ${
        className || ""
      }`}
      ref={divRef}
    />
  );
};
