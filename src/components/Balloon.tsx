/** Balloon: an ICPC contest hands out one per solved problem. Here it only ever means progress. */
export function Balloon({ filled, size = 28 }: { filled: boolean; size?: number }) {
  return (
    <svg className="balloon" data-filled={filled || undefined} viewBox="0 0 24 36" width={size * (24 / 36)} height={size} aria-hidden="true">
      <path className="string" d="M12 24c0 4-3 4-3 7s3 2 3 5" />
      <path className="skin" d="M12 2c5.2 0 9 3.9 9 9.2 0 5-4.2 9.6-7.6 11.1l1.4 2.2H9.2l1.4-2.2C7.2 20.8 3 16.2 3 11.2 3 5.9 6.8 2 12 2z" />
      <path className="shine" d="M7.5 10.5c0-2.4 1.4-4.2 3.5-4.7" />
    </svg>
  )
}
