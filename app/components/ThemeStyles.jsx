const FONT_FAMILIES = {
  system:
    'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
  georgia: 'Georgia, Times New Roman, serif',
  trebuchet: 'Trebuchet MS, Lucida Grande, Lucida Sans Unicode, sans-serif',
};

const PAGE_WIDTHS = {
  standard: '72rem',
  wide: '90rem',
  full: '100%',
};

const HEADING_SCALES = {
  small: '1.6rem',
  medium: '2rem',
  large: '2.6rem',
};

/**
 * @param {{
 *   theme?: Record<string, any> | null;
 * }}
 */
export function ThemeStyles({theme}) {
  const settings = theme?.theme || {};
  const header = theme?.header || {};

  return (
    <style>{`
      :root {
        --theme-page-width: ${PAGE_WIDTHS[settings.pageWidth] || PAGE_WIDTHS.standard};
        --theme-heading-size: ${HEADING_SCALES[settings.headingScale] || HEADING_SCALES.medium};
        --header-height: ${header.showAnnouncement ? '104px' : '64px'};
      }
      body {
        background: ${settings.bodyBackground || '#ffffff'};
        color: ${settings.bodyText || '#111111'};
        font-family: ${FONT_FAMILIES[settings.fontFamily] || FONT_FAMILIES.system};
      }
      main h1, .page-template h1 {
        font-size: var(--theme-heading-size);
      }
      .page-template,
      .home,
      .collection,
      .collections,
      .product,
      .cart,
      .page,
      .search,
      .blogs,
      .blog,
      .article,
      .policies,
      .policy {
        max-width: var(--theme-page-width);
      }
    `}</style>
  );
}
