import {
  COMMON_SECTION_DEFAULTS,
  COMMON_SECTION_FIELDS,
  EXTRA_SECTION_TYPES,
  MAIN_SECTION_TYPES,
} from '~/lib/customizer/theme-schema';

export const SECTION_TYPES = {
  hero: {
    type: 'hero',
    label: 'Hero banner',
    description: 'Large heading, text, image, and a call-to-action button.',
    fields: [
      {name: 'heading', label: 'Heading', type: 'text'},
      {name: 'text', label: 'Text', type: 'textarea'},
      {name: 'buttonLabel', label: 'Button label', type: 'text'},
      {name: 'buttonLink', label: 'Button link', type: 'text'},
      {name: 'backgroundImage', label: 'Background image URL', type: 'text'},
      {
        name: 'overlayOpacity',
        label: 'Image overlay opacity',
        type: 'number',
        min: 0,
        max: 80,
        help: '0 is fully transparent. 80 is a dark overlay.',
      },
      {
        name: 'height',
        label: 'Section height',
        type: 'select',
        options: [
          {label: 'Small', value: 'small'},
          {label: 'Medium', value: 'medium'},
          {label: 'Large', value: 'large'},
        ],
      },
      {
        name: 'alignment',
        label: 'Content alignment',
        type: 'select',
        options: [
          {label: 'Left', value: 'left'},
          {label: 'Center', value: 'center'},
          {label: 'Right', value: 'right'},
        ],
      },
      {name: 'backgroundColor', label: 'Background color', type: 'color'},
      {name: 'textColor', label: 'Text color', type: 'color'},
      {name: 'buttonBackground', label: 'Button background', type: 'color'},
      {name: 'buttonTextColor', label: 'Button text color', type: 'color'},
    ],
    defaults: {
      heading: 'New season essentials',
      text: 'Shop the latest arrivals from your store.',
      buttonLabel: 'Shop all',
      buttonLink: '/collections/all',
      backgroundImage: '',
      overlayOpacity: 40,
      height: 'medium',
      alignment: 'center',
      backgroundColor: '#111111',
      textColor: '#ffffff',
      buttonBackground: '#ffffff',
      buttonTextColor: '#111111',
    },
  },
  richText: {
    type: 'richText',
    label: 'Rich text',
    description: 'A heading and paragraph for store content.',
    fields: [
      {name: 'heading', label: 'Heading', type: 'text'},
      {name: 'body', label: 'Body', type: 'textarea'},
      {
        name: 'alignment',
        label: 'Alignment',
        type: 'select',
        options: [
          {label: 'Left', value: 'left'},
          {label: 'Center', value: 'center'},
          {label: 'Right', value: 'right'},
        ],
      },
      {
        name: 'contentWidth',
        label: 'Content width',
        type: 'select',
        options: [
          {label: 'Narrow', value: 'narrow'},
          {label: 'Medium', value: 'medium'},
          {label: 'Full', value: 'full'},
        ],
      },
      {name: 'backgroundColor', label: 'Background color', type: 'color'},
      {name: 'textColor', label: 'Text color', type: 'color'},
    ],
    defaults: {
      heading: 'About this store',
      body: 'Use this section to share your brand story, shipping details, or a seasonal message.',
      alignment: 'left',
      contentWidth: 'medium',
      backgroundColor: '#ffffff',
      textColor: '#111111',
    },
  },
  imageBanner: {
    type: 'imageBanner',
    label: 'Image banner',
    description: 'Full-width image with optional heading, text, and button.',
    fields: [
      {
        name: 'imageSource',
        label: 'Image source',
        type: 'select',
        options: [
          {label: 'Image URL', value: 'url'},
          {label: 'Collection image', value: 'collection'},
        ],
      },
      {
        name: 'imageUrl',
        label: 'Image URL',
        type: 'text',
        showIf: {name: 'imageSource', equals: 'url'},
      },
      {
        name: 'collectionHandle',
        label: 'Collection',
        type: 'collection',
        showIf: {name: 'imageSource', equals: 'collection'},
        help: 'Uses the selected collection image.',
      },
      {name: 'imageAlt', label: 'Image alt text', type: 'text'},
      {name: 'heading', label: 'Heading', type: 'text'},
      {name: 'text', label: 'Text', type: 'textarea'},
      {name: 'buttonLabel', label: 'Button label', type: 'text'},
      {name: 'link', label: 'Link', type: 'text'},
      {
        name: 'height',
        label: 'Section height',
        type: 'select',
        options: [
          {label: 'Adapt to image', value: 'adapt'},
          {label: 'Small', value: 'small'},
          {label: 'Medium', value: 'medium'},
          {label: 'Large', value: 'large'},
        ],
      },
      {
        name: 'alignment',
        label: 'Content alignment',
        type: 'select',
        options: [
          {label: 'Left', value: 'left'},
          {label: 'Center', value: 'center'},
          {label: 'Right', value: 'right'},
        ],
      },
      {
        name: 'overlayOpacity',
        label: 'Overlay opacity',
        type: 'number',
        min: 0,
        max: 80,
      },
      {name: 'textColor', label: 'Text color', type: 'color'},
    ],
    defaults: {
      imageSource: 'url',
      imageUrl: '',
      collectionHandle: '',
      imageAlt: '',
      heading: '',
      text: '',
      buttonLabel: '',
      link: '/collections/all',
      height: 'adapt',
      alignment: 'center',
      overlayOpacity: 30,
      textColor: '#ffffff',
    },
  },
  featuredCollection: {
    type: 'featuredCollection',
    label: 'Featured collection',
    description: 'Highlight one collection from your Shopify catalog.',
    fields: [
      {
        name: 'collectionHandle',
        label: 'Collection',
        type: 'collection',
        help: 'Choose a collection from your store catalog.',
      },
      {
        name: 'heading',
        label: 'Heading',
        type: 'text',
        help: 'Leave blank to use the collection title.',
      },
      {name: 'showImage', label: 'Show collection image', type: 'checkbox'},
      {
        name: 'showDescription',
        label: 'Show collection description',
        type: 'checkbox',
      },
      {name: 'showProducts', label: 'Show products', type: 'checkbox'},
      {
        name: 'productsToShow',
        label: 'Products to show',
        type: 'number',
        min: 1,
        max: 12,
        showIf: {name: 'showProducts', equals: true},
      },
      {
        name: 'columns',
        label: 'Product columns',
        type: 'select',
        showIf: {name: 'showProducts', equals: true},
        options: [
          {label: '2', value: '2'},
          {label: '3', value: '3'},
          {label: '4', value: '4'},
        ],
      },
      {name: 'showViewAll', label: 'Show view all button', type: 'checkbox'},
      {
        name: 'viewAllLabel',
        label: 'View all label',
        type: 'text',
        showIf: {name: 'showViewAll', equals: true},
      },
    ],
    defaults: {
      collectionHandle: '',
      heading: '',
      showImage: true,
      showDescription: false,
      showProducts: true,
      productsToShow: 4,
      columns: '4',
      showViewAll: true,
      viewAllLabel: 'View all',
    },
  },
  featuredProducts: {
    type: 'featuredProducts',
    label: 'Featured products',
    description: 'Show products from your catalog or a chosen collection.',
    fields: [
      {name: 'title', label: 'Title', type: 'text'},
      {
        name: 'source',
        label: 'Product source',
        type: 'select',
        options: [
          {label: 'Recommended products', value: 'recommended'},
          {label: 'Collection', value: 'collection'},
        ],
      },
      {
        name: 'collectionHandle',
        label: 'Collection',
        type: 'collection',
        showIf: {name: 'source', equals: 'collection'},
        help: 'Used when Product source is Collection.',
      },
      {
        name: 'limit',
        label: 'Product count',
        type: 'number',
        min: 1,
        max: 12,
      },
      {
        name: 'columns',
        label: 'Product columns',
        type: 'select',
        options: [
          {label: '2', value: '2'},
          {label: '3', value: '3'},
          {label: '4', value: '4'},
        ],
      },
      {
        name: 'alignment',
        label: 'Heading alignment',
        type: 'select',
        options: [
          {label: 'Left', value: 'left'},
          {label: 'Center', value: 'center'},
          {label: 'Right', value: 'right'},
        ],
      },
    ],
    defaults: {
      title: 'Recommended Products',
      source: 'recommended',
      collectionHandle: '',
      limit: 4,
      columns: '4',
      alignment: 'left',
    },
  },
  ...EXTRA_SECTION_TYPES,
};

export const ALL_SECTION_TYPES = {
  ...SECTION_TYPES,
  ...MAIN_SECTION_TYPES,
};

export const DEFAULT_HOMEPAGE_LAYOUT = [
  {
    id: 'default-featured-collection',
    type: 'featuredCollection',
    settings: {
      ...COMMON_SECTION_DEFAULTS,
      ...SECTION_TYPES.featuredCollection.defaults,
    },
  },
  {
    id: 'default-featured-products',
    type: 'featuredProducts',
    settings: {
      ...COMMON_SECTION_DEFAULTS,
      ...SECTION_TYPES.featuredProducts.defaults,
    },
  },
];

/**
 * @param {string} type
 */
export function getSectionDefinition(type) {
  return ALL_SECTION_TYPES[type] || null;
}

export function isLockedSection(type) {
  return Boolean(MAIN_SECTION_TYPES[type]?.locked);
}

/**
 * @param {{showIf?: {name: string, equals: unknown}}} field
 * @param {Record<string, any>} settings
 */
export function isFieldVisible(field, settings) {
  if (!field.showIf) return true;
  return settings?.[field.showIf.name] === field.showIf.equals;
}

/**
 * @param {string} type
 */
export function createSection(type) {
  const definition = SECTION_TYPES[type];
  if (!definition) {
    throw new Error(`Unknown section type: ${type}`);
  }

  return {
    id: createSectionId(),
    type,
    settings: {...COMMON_SECTION_DEFAULTS, ...definition.defaults},
  };
}

/**
 * @param {{id: string, type: string, settings: Record<string, any>}} section
 */
export function duplicateSection(section) {
  return {
    id: createSectionId(),
    type: section.type,
    settings: {...section.settings},
  };
}

export function createSectionId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `section-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * @param {unknown} input
 */
export function sanitizeHomepageLayout(input) {
  if (!Array.isArray(input)) {
    return DEFAULT_HOMEPAGE_LAYOUT.map(cloneSection);
  }

  const sections = input
    .slice(0, 20)
    .map((section) => sanitizeSection(section))
    .filter(Boolean);

  return sections.length ? sections : DEFAULT_HOMEPAGE_LAYOUT.map(cloneSection);
}

/**
 * @param {unknown} input
 * @param {string | null} mainType
 */
export function sanitizePageSections(input, mainType = null) {
  const source = Array.isArray(input) ? input : [];
  const sections = source
    .slice(0, 24)
    .map((section) => sanitizeSection(section))
    .filter(Boolean);

  if (!mainType) {
    return sections.length ? sections : DEFAULT_HOMEPAGE_LAYOUT.map(cloneSection);
  }

  const hasMain = sections.some((section) => section.type === mainType);
  if (!hasMain) {
    sections.unshift(createMainSection(mainType));
  }

  return sections;
}

/**
 * @param {string} type
 */
export function createMainSection(type) {
  const definition = MAIN_SECTION_TYPES[type];
  if (!definition) {
    throw new Error(`Unknown main section type: ${type}`);
  }

  return {
    id: `main-${type}`,
    type,
    settings: {...COMMON_SECTION_DEFAULTS, ...definition.defaults},
  };
}

/**
 * @param {any} section
 */
export function sanitizeSection(section) {
  const definition = ALL_SECTION_TYPES[section?.type];
  if (!definition) return null;

  const settings = {
    ...COMMON_SECTION_DEFAULTS,
    ...definition.defaults,
  };
  const existing = new Set(definition.fields.map((field) => field.name));
  const fields = [
    ...definition.fields,
    ...COMMON_SECTION_FIELDS.filter((field) => !existing.has(field.name)),
  ];

  for (const field of fields) {
    const value = section?.settings?.[field.name];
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
        : settings[field.name];
      continue;
    }

    if (field.type === 'select') {
      const allowed = field.options?.map((option) => option.value) || [];
      settings[field.name] = allowed.includes(String(value))
        ? String(value)
        : settings[field.name];
      continue;
    }

    settings[field.name] = String(value).slice(0, 2000);
  }

  return {
    id: String(section.id || createSectionId()),
    type: definition.type,
    settings,
  };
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
