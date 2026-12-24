/** Hand-drawn wordmark: the road ("Dalia") loops once and lands on the i of the land ("renwick"). */
export default function Logo({ width = 132, dark = false }: { width?: number; dark?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={dark ? "/brand/logo-dark.svg" : "/brand/logo.svg"} width={width} height={Math.round((width * 1586) / 3856)} alt="Dalia Renwick" />;
}
