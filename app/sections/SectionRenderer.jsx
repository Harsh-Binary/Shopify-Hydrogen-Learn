import {FeaturedCollectionSection} from '~/sections/FeaturedCollectionSection';
import {FeaturedProductsSection} from '~/sections/FeaturedProductsSection';
import {HeroSection} from '~/sections/HeroSection';
import {ImageBannerSection} from '~/sections/ImageBannerSection';
import {NewsletterSection} from '~/sections/NewsletterSection';
import {RichTextSection} from '~/sections/RichTextSection';
import {SpacerSection} from '~/sections/SpacerSection';

/**
 * @param {{
 *   layout: Array<{id: string, type: string, settings: Record<string, any>}>;
 *   sectionData?: Record<string, any>;
 *   selectedId?: string | null;
 *   onSelect?: (id: string) => void;
 * }}
 */
export function SectionRenderer({
  layout,
  sectionData = {},
  selectedId = null,
  onSelect,
}) {
  return (
    <div className="dynamic-sections">
      {layout.map((section) => {
        const content = renderSection(section, sectionData[section.id]);
        if (!content) return null;

        const framed = (
          <div
            className="dynamic-section-frame"
            style={{
              paddingTop: `${Number(section.settings?.paddingTop) || 0}px`,
              paddingBottom: `${Number(section.settings?.paddingBottom) || 0}px`,
              backgroundColor:
                section.settings?.backgroundColor || 'transparent',
            }}
          >
            {content}
          </div>
        );

        if (!onSelect) {
          return <div key={section.id}>{framed}</div>;
        }

        return (
          <div
            key={section.id}
            className={`customizer-preview-section${
              selectedId === section.id ? ' is-selected' : ''
            }`}
          >
            <button
              type="button"
              className="customizer-preview-hitarea"
              onClick={() => onSelect(section.id)}
            >
              Edit section
            </button>
            {framed}
          </div>
        );
      })}
    </div>
  );
}

/**
 * @param {{id: string, type: string, settings: Record<string, any>}} section
 * @param {any} data
 */
function renderSection(section, data) {
  switch (section.type) {
    case 'hero':
      return <HeroSection settings={section.settings} />;
    case 'richText':
      return <RichTextSection settings={section.settings} />;
    case 'imageBanner':
      return <ImageBannerSection settings={section.settings} data={data} />;
    case 'featuredCollection':
      return (
        <FeaturedCollectionSection settings={section.settings} data={data} />
      );
    case 'featuredProducts':
      return (
        <FeaturedProductsSection settings={section.settings} data={data} />
      );
    case 'newsletter':
      return <NewsletterSection settings={section.settings} />;
    case 'spacer':
      return <SpacerSection settings={section.settings} />;
    default:
      return null;
  }
}
