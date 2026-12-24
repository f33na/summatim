/** The mark is three lines of text that get shorter: a long talk, condensed. */
export function Brand() {
  return (
    <p className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
        <rect width="32" height="32" rx="10" className="fill-blue-500" />
        <path d="M8 10.5h16M8 16h11M8 21.5h6" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
      <span className="font-display text-2xl leading-none tracking-display">Summatim</span>
    </p>
  );
}
