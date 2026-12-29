/** What went wrong and how to fix it, in a red light enough to read on black, with a sign as well as the color. */
export default function ErrorText({ id, live = true, children }: { id?: string; live?: boolean; children: React.ReactNode }) {
  return (
    <p id={id} role={live ? 'alert' : undefined} className="t3d-error">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path d="M8 1.6L15.2 14.2H0.8Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M8 6.2V9.8M8 11.4V12.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span>{children}</span>
    </p>
  );
}
