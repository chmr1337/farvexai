/** The client's own mark (public/farvex-logo-kit/svg/farvex-mark-*.svg): the bars in the text colour, the
 *  arrow in the logo's sky blue, which the kit's README says is never recoloured. */
export function FarvexMark({ size = 28 }: { size?: number }) {
  return (
    <svg className="farvex-mark" width={size} height={size} viewBox="108 108 384 384" aria-hidden="true" focusable="false">
      <rect x="133.6" y="108" width="70.4" height="384" fill="currentColor" />
      <rect x="133.6" y="108" width="152" height="62.4" fill="currentColor" />
      <rect x="133.6" y="269.28" width="136" height="62.4" fill="currentColor" />
      <rect x="264.8" y="282.88" width="136" height="35.2" fill="#0EA5E9" />
      <polygon points="400.8,273.28 447.2,300.48 400.8,327.68" fill="#0EA5E9" />
      <circle cx="456.8" cy="300.48" r="9.6" fill="#0EA5E9" />
    </svg>
  );
}

export function NavLogo() {
  return (
    <a className="nav__logo" href="/">
      <FarvexMark />
      Farvex
    </a>
  );
}
