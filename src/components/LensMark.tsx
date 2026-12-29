export type Lens = 'vehicle' | 'road' | 'stoplight';

/** Each dimension has a shape as well as a color, so neither has to be told apart by color alone. */
export default function LensMark({ lens }: { lens: Lens }) {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" className={`results__mark results__mark--${lens}`}>
      {lens === 'vehicle' && <path d="M6 0L12 6L6 12L0 6Z" />}
      {lens === 'road' && <path d="M6 1L12 11H0Z" />}
      {lens === 'stoplight' && <circle cx="6" cy="6" r="5.4" />}
    </svg>
  );
}
