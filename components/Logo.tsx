/** Hand-drawn wordmark: the road ("Dalia") loops once and lands on the i of the land ("renwick").
 *  Under 280px wide the height lines are left out, so the small file is used in the header. */
const FILES = { small: "/brand/logo.svg", full: "/brand/logo-full.svg", dark: "/brand/logo-full-dark.svg" };
export default function Logo({ kind = "small", width = 156 }: { kind?: keyof typeof FILES; width?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={"logo logo-" + kind} src={FILES[kind]} width={width} height={Math.round((width * 1586) / 3856)} alt="Dalia Renwick" />;
}
/** Letterhead: the page header is hidden on paper, so printed documents carry their own logo. */
export function PrintLogo() { return <div className="print-only"><Logo kind="full" width={280} /></div>; }
