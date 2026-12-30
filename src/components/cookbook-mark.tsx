/** The cookbook mark: an open book with a wooden spoon. Drawn in the current text colour. Also used for public/favicon.svg. */
export function CookbookMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false" fill="none">
      <g stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 19C26 14 16 13 8 15v32c8-2 18-1 24 4" />
        <path d="M32 19c6-5 16-6 24-4v32c-8-2-18-1-24 4" />
        <path d="M32 19v32" />
        <path d="M14.5 24.5c3.5-.6 7.5-.2 11 1.2M14.5 32c3.5-.6 7.5-.2 11 1.2" />
        <path d="M44 34v8" />
      </g>
      <ellipse cx="44" cy="27.5" rx="4.4" ry="5.6" fill="currentColor" />
    </svg>
  );
}
