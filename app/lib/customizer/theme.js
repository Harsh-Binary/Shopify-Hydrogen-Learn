import {
  DEFAULT_HOMEPAGE_LAYOUT,
  createMainSection,
  sanitizePageSections,
} from '~/lib/customizer/schema';
import {
  FOOTER_SETTINGS,
  HEADER_SETTINGS,
  PAGE_TEMPLATES,
  THEME_SETTINGS,
} from '~/lib/customizer/theme-schema';

export function createDefaultTheme() {
  return {
    theme: {...THEME_SETTINGS.defaults},
    header: {...HEADER_SETTINGS.defaults},
    footer: {...FOOTER_SETTINGS.defaults},
    pages: Object.fromEntries(
      Object.values(PAGE_TEMPLATES).map((page) => [
        page.id,
        {
          sections:
            page.id === 'home'
              ? DEFAULT_HOMEPAGE_LAYOUT.map(cloneSection)
              : [createMainSection(page.mainType)],
        },
      ]),
    ),
  };
}

/**
 * @param {unknown} input
 * @param {Array<{id: string, type: string, settings: Record<string, any>}>} [homepageFallback]
 */
export function sanitizeTheme(input, homepageFallback) {
  const defaults = createDefaultTheme();
  const source = input && typeof input === 'object' ? input : {};

  const theme = {
    theme: sanitizeGroup(THEME_SETTINGS, source.theme, defaults.theme),
    header: sanitizeGroup(HEADER_SETTINGS, source.header, defaults.header),
    footer: sanitizeGroup(FOOTER_SETTINGS, source.footer, defaults.footer),
    pages: {},
  };

  for (const page of Object.values(PAGE_TEMPLATES)) {
    const incoming = source.pages?.[page.id]?.sections;
    const fallback =
      page.id === 'home' && Array.isArray(homepageFallback)
        ? homepageFallback
        : defaults.pages[page.id].sections;
    theme.pages[page.id] = {
      sections: sanitizePageSections(incoming || fallback, page.mainType),
    };
  }

  return theme;
}

/**
 * @param {{fields: Array<Record<string, any>>, defaults: Record<string, any>}} definition
 * @param {Record<string, any> | undefined} input
 * @param {Record<string, any>} fallback
 */
function sanitizeGroup(definition, input, fallback) {
  const settings = {...fallback};

  for (const field of definition.fields) {
    const value = input?.[field.name];
    if (value == null) continue;

    if (field.type === 'checkbox') {
      settings[field.name] = value === true || value === 'true' || value === 'on';
      continue;
    }

    if (field.type === 'number') {
      const parsed = Number(value);
      const min = field.min ?? 0;
      const max = field.max ?? 100;
      settings[field.name] = Number.isFinite(parsed)
        ? Math.min(max, Math.max(min, Math.round(parsed)))
        : fallback[field.name];
      continue;
    }

    if (field.type === 'select') {
      const allowed = field.options?.map((option) => option.value) || [];
      settings[field.name] = allowed.includes(String(value))
        ? String(value)
        : fallback[field.name];
      continue;
    }

    settings[field.name] = String(value).slice(0, 4000);
  }

  return settings;
}

/**
 * @param {{id: string, type: string, settings: Record<string, any>}} section
 */
function cloneSection(section) {
  return {
    id: section.id,
    type: section.type,
    settings: {...section.settings},
  };
}

/**
 * @param {ReturnType<typeof createDefaultTheme>} theme
 * @param {string} pageId
 */
export function getPageSections(theme, pageId) {
  return theme?.pages?.[pageId]?.sections || [];
}

/**
 * @param {Array<{id: string, type: string, settings: Record<string, any>}>} sections
 */
export function getMainSection(sections) {
  return sections.find((section) => section.type.startsWith('main')) || null;
}
