import { useAtomValue, useSetAtom } from "jotai";
import { FC, useLayoutEffect, useRef } from "react";

import { cmAPI, markdown, focus } from "../atom";
import { createCodeMirrorState, createCodeMirrorView } from "./setup";

export interface CodemirrorProps {
  onChange: (getString: () => string) => void;
}
export const Codemirror: FC<CodemirrorProps> = ({ onChange }) => {
  const divRef = useRef<HTMLDivElement>(null);
  const content = useAtomValue(markdown);
  const setCmAPI = useSetAtom(cmAPI);

  useLayoutEffect(() => {
    if (!divRef.current) return;

    const editor = createCodeMirrorView({
      root: divRef.current,
      onChange,
      content,
    });
    setCmAPI({
      loaded: true,
      update: (markdown: string) => {
        const state = createCodeMirrorState({
          onChange,
          content: markdown,
        });
        editor.setState(state);
      },
    });

    return () => {
      editor.destroy();
      setCmAPI({
        loaded: false,
        update: () => {},
      });
    };
  }, [onChange, content, setCmAPI]);

  return (
    <div
      className="playground-cm flex-1 overflow-y-scroll overscroll-none bg-gray-50 dark:bg-gray-900"
      ref={divRef}
    />
  );
};
