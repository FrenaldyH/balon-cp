/** The mark of the site: an ICPC contest hands out one balloon per solved problem. */
export function Balloon() {
  return (
    <svg className="balloon" viewBox="0 0 24 34" width={15} height={21} aria-hidden="true">
      <path className="string" d="M12 23c0 4-3 4-3 6s3 2 3 4" />
      <path className="skin" d="M12 2c5.2 0 9 3.9 9 9.2 0 5-4.2 9.6-7.6 11.1l1.4 2.2H9.2l1.4-2.2C7.2 20.8 3 16.2 3 11.2 3 5.9 6.8 2 12 2z" />
    </svg>
  )
}
