import { flip, offset, shift, size, type Middleware } from "@floating-ui/react";

const VIEWPORT_PADDING = 10;

export function toolbarMiddleware(gap: number): Middleware[] {
  return [
    offset(gap),
    flip({ padding: VIEWPORT_PADDING }),
    shift({ padding: VIEWPORT_PADDING }),
  ];
}

export function menuMiddleware(gap: number): Middleware[] {
  return [
    ...toolbarMiddleware(gap),
    size({
      padding: VIEWPORT_PADDING,
      apply({ elements, availableHeight }) {
        elements.floating.style.maxHeight = `${Math.max(0, availableHeight)}px`;
      },
    }),
  ];
}
