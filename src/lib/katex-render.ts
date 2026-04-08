declare const katex: typeof window.katex;

export function renderLatex(text: string): string {
  // Replace $$...$$ (display math) first, then $...$ (inline math)
  let result = text.replace(/\$\$([\s\S]+?)\$\$/g, (_match, tex: string) => {
    try {
      return katex.renderToString(tex.trim(), { throwOnError: false, displayMode: true });
    } catch {
      return tex;
    }
  });

  result = result.replace(/\$([^\$]+?)\$/g, (_match, tex: string) => {
    try {
      return katex.renderToString(tex.trim(), { throwOnError: false, displayMode: false });
    } catch {
      return tex;
    }
  });

  return result;
}
