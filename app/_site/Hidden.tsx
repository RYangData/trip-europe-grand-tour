import type { ReactNode } from "react";

/** One shared way to show that a private value was removed on purpose (see DESIGN.md, "Hidden values").
 *  The real value is not in the source: the data holds a "[… hidden]" token and this draws it as a chip. */
export function Hidden({ what = "hidden" }: { what?: string }) {
  return (
    <span className="gt-hidden" role="img" aria-label={`${what.replace(/\s*hidden$/, "")} hidden for privacy`.replace(/^ /, "")} title="Hidden for privacy">
      <span aria-hidden="true">{what}</span>
    </span>
  );
}

const TOKEN = /\[([^\[\]]{0,40}(?:hidden|已隐藏))\]/g;

/** Render a data string, turning every "[… hidden]" token into the chip. */
export function redact(text: string | null | undefined): ReactNode {
  if (!text || !text.includes("[")) return text ?? null;
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    out.push(<Hidden key={m.index} what={m[1]} />);
    last = m.index! + m[0].length;
  }
  if (!out.length) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
}
