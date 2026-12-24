/** A route that turns the wrong way, loops, and comes back. */
export default function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M6 42V7h11c11 0 17 6.6 17 15.2C34 31 27.6 36 20 36c-6.4 0-10.2-3.5-10.2-7.8 0-4.7 4-7.7 9-7.7 8.2 0 12.7 7.2 21.2 20.5" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="41.5" cy="42.5" r="4" fill="var(--route)" />
    </svg>
  );
}
