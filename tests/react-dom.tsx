import { act, createElement, type ComponentType, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach } from "vitest";

export { act };

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots = new Map<HTMLElement, Root>();

function cleanup() {
  for (const [container, root] of roots) {
    act(() => root.unmount());
    container.remove();
  }
  roots.clear();
}

afterEach(cleanup);

export function render(element: ReactNode, options: { wrapper?: ComponentType<{ children: ReactNode }> } = {}) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const wrap = (next: ReactNode) => options.wrapper ? createElement(options.wrapper, { children: next }) : next;
  roots.set(container, root);
  act(() => root.render(wrap(element)));
  return {
    container,
    rerender(next: ReactNode) { act(() => root.render(wrap(next))); },
    unmount() {
      if (!roots.delete(container)) return;
      act(() => root.unmount());
      container.remove();
    },
  };
}
