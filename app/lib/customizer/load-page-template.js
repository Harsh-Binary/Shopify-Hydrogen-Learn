import {loadSectionData} from '~/lib/customizer/load-section-data';
import {getTheme} from '~/lib/customizer/store';
import {getPageSections} from '~/lib/customizer/theme';

/**
 * @param {{storefront: import('@shopify/hydrogen').Storefront}} context
 * @param {string} pageId
 */
export async function loadPageTemplate(context, pageId) {
  const theme = await getTheme();
  const sections = getPageSections(theme, pageId);
  const sectionData = await loadSectionData(sections, context.storefront);

  return {
    pageId,
    sections,
    sectionData,
    theme,
  };
}
