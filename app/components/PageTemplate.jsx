import {getMainSection} from '~/lib/customizer/theme';
import {SectionRenderer} from '~/sections/SectionRenderer';

/**
 * @param {{
 *   pageId: string;
 *   sections?: Array<{id: string, type: string, settings: Record<string, any>}>;
 *   sectionData?: Record<string, any>;
 *   selectedId?: string | null;
 *   onSelect?: (id: string) => void;
 *   children?: React.ReactNode;
 * }}
 */
export function PageTemplate({
  pageId,
  sections = [],
  sectionData = {},
  selectedId = null,
  onSelect,
  children = null,
}) {
  const mainSection = getMainSection(sections);
  const mainIndex = mainSection
    ? sections.findIndex((section) => section.id === mainSection.id)
    : sections.length;
  const before = sections.slice(0, mainIndex);
  const after = mainSection ? sections.slice(mainIndex + 1) : [];

  return (
    <div className={`page-template page-template-${pageId}`}>
      {before.length ? (
        <SectionRenderer
          layout={before}
          sectionData={sectionData}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ) : null}

      {mainSection ? (
        <MainSectionFrame
          section={mainSection}
          selectedId={selectedId}
          onSelect={onSelect}
        >
          {children}
        </MainSectionFrame>
      ) : (
        children
      )}

      {after.length ? (
        <SectionRenderer
          layout={after}
          sectionData={sectionData}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ) : null}
    </div>
  );
}

/**
 * @param {{
 *   section: {id: string, type: string, settings: Record<string, any>};
 *   selectedId?: string | null;
 *   onSelect?: (id: string) => void;
 *   children?: React.ReactNode;
 * }}
 */
function MainSectionFrame({section, selectedId, onSelect, children}) {
  const settings = section.settings || {};
  const content = (
    <div
      className={`page-main-section page-main-${section.type}`}
      data-media-position={settings.mediaPosition || 'left'}
      style={{
        paddingTop: `${Number(settings.paddingTop) || 0}px`,
        paddingBottom: `${Number(settings.paddingBottom) || 0}px`,
        backgroundColor: settings.backgroundColor || 'transparent',
      }}
    >
      {children}
    </div>
  );

  if (!onSelect) return content;

  return (
    <div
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
      {content}
    </div>
  );
}
