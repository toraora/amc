import "preact";

declare module "preact" {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

declare global {
  interface Window {
    katex: {
      renderToString(tex: string, options?: { throwOnError?: boolean; displayMode?: boolean }): string;
    };
  }
}

export {};
