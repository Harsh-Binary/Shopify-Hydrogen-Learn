/**
 * @param {{name: string, className?: string}}
 */
export function CustomizerIcon({name, className = ''}) {
  const paths = ICONS[name] || ICONS.section;
  return (
    <svg
      className={`customizer-icon ${className}`.trim()}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths}
    </svg>
  );
}

const ICONS = {
  theme: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  header: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18" />
    </>
  ),
  footer: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 15h18" />
    </>
  ),
  template: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </>
  ),
  section: (
    <>
      <rect x="4" y="5" width="16" height="4" rx="1" />
      <rect x="4" y="11" width="16" height="4" rx="1" />
      <rect x="4" y="17" width="16" height="3" rx="1" />
    </>
  ),
  hero: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M7 15l3-3 2 2 3-4 2 3" />
    </>
  ),
  richText: (
    <>
      <path d="M5 6h14M5 12h10M5 18h12" />
    </>
  ),
  imageBanner: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="8.5" cy="10.5" r="1.2" />
      <path d="M21 15l-4.5-4.5L9 18" />
    </>
  ),
  featuredCollection: (
    <>
      <rect x="3" y="4" width="8" height="8" rx="1.5" />
      <rect x="13" y="4" width="8" height="8" rx="1.5" />
      <rect x="3" y="14" width="8" height="6" rx="1.5" />
      <rect x="13" y="14" width="8" height="6" rx="1.5" />
    </>
  ),
  featuredProducts: (
    <>
      <path d="M6 8h12l-1 11H7L6 8z" />
      <path d="M9 8V7a3 3 0 016 0v1" />
    </>
  ),
  newsletter: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M4 8l8 6 8-6" />
    </>
  ),
  spacer: (
    <>
      <path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  save: (
    <>
      <path d="M5 4h11l3 3v13H5z" />
      <path d="M8 4v6h8" />
    </>
  ),
  desktop: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  tablet: <rect x="6" y="3" width="12" height="18" rx="2" />,
  mobile: <rect x="8" y="3" width="8" height="18" rx="2" />,
  up: <path d="M6 14l6-6 6 6" />,
  down: <path d="M6 10l6 6 6-6" />,
  copy: (
    <>
      <rect x="8" y="8" width="11" height="11" rx="2" />
      <path d="M5 16V6a2 2 0 012-2h10" />
    </>
  ),
  trash: (
    <>
      <path d="M5 7h14M10 7V5h4v2M8 7l1 12h6l1-12" />
    </>
  ),
  chevron: <path d="M8 10l4 4 4-4" />,
  exit: (
    <>
      <path d="M15 6l-6 6 6 6" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  check: <path d="M5 12l5 5 9-9" />,
  image: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.4" />
      <path d="M21 16l-5-5-8 8" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
};
