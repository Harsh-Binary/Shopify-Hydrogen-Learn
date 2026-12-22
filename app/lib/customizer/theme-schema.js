const ALIGNMENT_OPTIONS = [
  {label: 'Left', value: 'left'},
  {label: 'Center', value: 'center'},
  {label: 'Right', value: 'right'},
];

export const THEME_SETTINGS = {
  type: 'theme',
  label: 'Theme settings',
  description: 'Global colors, typography, and page spacing.',
  fields: [
    {name: 'bodyBackground', label: 'Page background', type: 'color'},
    {name: 'bodyText', label: 'Page text color', type: 'color'},
    {
      name: 'fontFamily',
      label: 'Font family',
      type: 'select',
      options: [
        {label: 'System sans', value: 'system'},
        {label: 'Georgia', value: 'georgia'},
        {label: 'Trebuchet', value: 'trebuchet'},
      ],
    },
    {
      name: 'pageWidth',
      label: 'Page width',
      type: 'select',
      options: [
        {label: 'Standard', value: 'standard'},
        {label: 'Wide', value: 'wide'},
        {label: 'Full', value: 'full'},
      ],
    },
    {
      name: 'headingScale',
      label: 'Heading size',
      type: 'select',
      options: [
        {label: 'Small', value: 'small'},
        {label: 'Medium', value: 'medium'},
        {label: 'Large', value: 'large'},
      ],
    },
  ],
  defaults: {
    bodyBackground: '#ffffff',
    bodyText: '#111111',
    fontFamily: 'system',
    pageWidth: 'standard',
    headingScale: 'medium',
  },
};

export const HEADER_SETTINGS = {
  type: 'header',
  label: 'Header',
  description: 'Logo, announcement bar, navigation, colors, and spacing.',
  fields: [
    {name: 'showAnnouncement', label: 'Show announcement bar', type: 'checkbox'},
    {
      name: 'announcementText',
      label: 'Announcement text',
      type: 'text',
      showIf: {name: 'showAnnouncement', equals: true},
    },
    {
      name: 'announcementLink',
      label: 'Announcement link',
      type: 'text',
      showIf: {name: 'showAnnouncement', equals: true},
    },
    {
      name: 'announcementBackground',
      label: 'Announcement background',
      type: 'color',
      showIf: {name: 'showAnnouncement', equals: true},
    },
    {
      name: 'announcementTextColor',
      label: 'Announcement text color',
      type: 'color',
      showIf: {name: 'showAnnouncement', equals: true},
    },
    {name: 'logoText', label: 'Logo text', type: 'text'},
    {name: 'logoImage', label: 'Logo image URL', type: 'text'},
    {
      name: 'logoWidth',
      label: 'Logo width',
      type: 'number',
      min: 40,
      max: 280,
    },
    {
      name: 'menuSource',
      label: 'Menu source',
      type: 'select',
      options: [
        {label: 'Shopify main menu', value: 'shopify'},
        {label: 'Custom menu', value: 'custom'},
      ],
    },
    {
      name: 'customMenu',
      label: 'Custom menu items',
      type: 'textarea',
      help: 'One item per line: Label|/path',
      showIf: {name: 'menuSource', equals: 'custom'},
    },
    {name: 'backgroundColor', label: 'Background color', type: 'color'},
    {name: 'textColor', label: 'Text color', type: 'color'},
    {
      name: 'paddingY',
      label: 'Vertical padding',
      type: 'number',
      min: 8,
      max: 40,
    },
    {name: 'sticky', label: 'Sticky header', type: 'checkbox'},
    {name: 'showSearch', label: 'Show search', type: 'checkbox'},
    {name: 'showAccount', label: 'Show account', type: 'checkbox'},
    {name: 'showCart', label: 'Show cart', type: 'checkbox'},
  ],
  defaults: {
    showAnnouncement: false,
    announcementText: 'Free shipping on orders over $50',
    announcementLink: '/collections/all',
    announcementBackground: '#111111',
    announcementTextColor: '#ffffff',
    logoText: '',
    logoImage: '',
    logoWidth: 140,
    menuSource: 'shopify',
    customMenu: 'Home|/\nCatalog|/collections/all\nContact|/pages/contact',
    backgroundColor: '#ffffff',
    textColor: '#111111',
    paddingY: 16,
    sticky: true,
    showSearch: true,
    showAccount: true,
    showCart: true,
  },
};

export const FOOTER_SETTINGS = {
  type: 'footer',
  label: 'Footer',
  description: 'Menus, newsletter, social links, colors, and layout.',
  fields: [
    {name: 'logoText', label: 'Footer logo text', type: 'text'},
    {name: 'showMenu', label: 'Show footer menu', type: 'checkbox'},
    {
      name: 'menuSource',
      label: 'Menu source',
      type: 'select',
      options: [
        {label: 'Shopify footer menu', value: 'shopify'},
        {label: 'Custom menu', value: 'custom'},
      ],
    },
    {
      name: 'customMenu',
      label: 'Custom menu items',
      type: 'textarea',
      help: 'One item per line: Label|/path',
      showIf: {name: 'menuSource', equals: 'custom'},
    },
    {name: 'showNewsletter', label: 'Show newsletter', type: 'checkbox'},
    {
      name: 'newsletterHeading',
      label: 'Newsletter heading',
      type: 'text',
      showIf: {name: 'showNewsletter', equals: true},
    },
    {
      name: 'newsletterText',
      label: 'Newsletter text',
      type: 'textarea',
      showIf: {name: 'showNewsletter', equals: true},
    },
    {
      name: 'newsletterButton',
      label: 'Newsletter button',
      type: 'text',
      showIf: {name: 'showNewsletter', equals: true},
    },
    {name: 'showSocial', label: 'Show social links', type: 'checkbox'},
    {
      name: 'instagram',
      label: 'Instagram URL',
      type: 'text',
      showIf: {name: 'showSocial', equals: true},
    },
    {
      name: 'facebook',
      label: 'Facebook URL',
      type: 'text',
      showIf: {name: 'showSocial', equals: true},
    },
    {
      name: 'twitter',
      label: 'X / Twitter URL',
      type: 'text',
      showIf: {name: 'showSocial', equals: true},
    },
    {
      name: 'youtube',
      label: 'YouTube URL',
      type: 'text',
      showIf: {name: 'showSocial', equals: true},
    },
    {
      name: 'layout',
      label: 'Layout',
      type: 'select',
      options: [
        {label: 'Stacked', value: 'stacked'},
        {label: 'Columns', value: 'columns'},
      ],
    },
    {name: 'backgroundColor', label: 'Background color', type: 'color'},
    {name: 'textColor', label: 'Text color', type: 'color'},
    {
      name: 'paddingY',
      label: 'Vertical padding',
      type: 'number',
      min: 8,
      max: 80,
    },
    {name: 'copyright', label: 'Copyright text', type: 'text'},
  ],
  defaults: {
    logoText: '',
    showMenu: true,
    menuSource: 'shopify',
    customMenu: 'Search|/search\nPrivacy|/policies/privacy-policy',
    showNewsletter: true,
    newsletterHeading: 'Join the list',
    newsletterText: 'Get product drops and store updates.',
    newsletterButton: 'Subscribe',
    showSocial: true,
    instagram: '',
    facebook: '',
    twitter: '',
    youtube: '',
    layout: 'columns',
    backgroundColor: '#111111',
    textColor: '#ffffff',
    paddingY: 32,
    copyright: '',
  },
};

export const MAIN_SECTION_TYPES = {
  mainCollections: {
    type: 'mainCollections',
    label: 'Collection list',
    description: 'Main collections page content.',
    locked: true,
    fields: [
      {name: 'heading', label: 'Heading', type: 'text'},
      {name: 'showHeading', label: 'Show heading', type: 'checkbox'},
    ],
    defaults: {heading: 'Collections', showHeading: true},
  },
  mainCatalog: {
    type: 'mainCatalog',
    label: 'Catalog',
    description: 'Main catalog page content.',
    locked: true,
    fields: [
      {name: 'heading', label: 'Heading', type: 'text'},
      {name: 'showHeading', label: 'Show heading', type: 'checkbox'},
    ],
    defaults: {heading: 'Products', showHeading: true},
  },
  mainCollection: {
    type: 'mainCollection',
    label: 'Collection',
    description: 'Main collection page content.',
    locked: true,
    fields: [
      {name: 'showTitle', label: 'Show collection title', type: 'checkbox'},
      {
        name: 'showDescription',
        label: 'Show collection description',
        type: 'checkbox',
      },
    ],
    defaults: {showTitle: true, showDescription: true},
  },
  mainProduct: {
    type: 'mainProduct',
    label: 'Product information',
    description: 'Main product page content.',
    locked: true,
    fields: [
      {name: 'showDescription', label: 'Show description', type: 'checkbox'},
      {
        name: 'mediaPosition',
        label: 'Media position',
        type: 'select',
        options: [
          {label: 'Left', value: 'left'},
          {label: 'Right', value: 'right'},
        ],
      },
    ],
    defaults: {showDescription: true, mediaPosition: 'left'},
  },
  mainCart: {
    type: 'mainCart',
    label: 'Cart',
    description: 'Main cart page content.',
    locked: true,
    fields: [
      {name: 'heading', label: 'Heading', type: 'text'},
      {name: 'emptyText', label: 'Empty cart text', type: 'text'},
    ],
    defaults: {
      heading: 'Cart',
      emptyText: 'Your cart is empty.',
    },
  },
  mainPage: {
    type: 'mainPage',
    label: 'Page',
    description: 'Main content page.',
    locked: true,
    fields: [{name: 'showTitle', label: 'Show page title', type: 'checkbox'}],
    defaults: {showTitle: true},
  },
  mainSearch: {
    type: 'mainSearch',
    label: 'Search',
    description: 'Main search page content.',
    locked: true,
    fields: [{name: 'heading', label: 'Heading', type: 'text'}],
    defaults: {heading: 'Search'},
  },
  mainBlog: {
    type: 'mainBlog',
    label: 'Blog',
    description: 'Main blog page content.',
    locked: true,
    fields: [{name: 'showTitle', label: 'Show title', type: 'checkbox'}],
    defaults: {showTitle: true},
  },
  mainArticle: {
    type: 'mainArticle',
    label: 'Article',
    description: 'Main article page content.',
    locked: true,
    fields: [{name: 'showTitle', label: 'Show title', type: 'checkbox'}],
    defaults: {showTitle: true},
  },
  mainPolicies: {
    type: 'mainPolicies',
    label: 'Policies',
    description: 'Main policies page content.',
    locked: true,
    fields: [{name: 'heading', label: 'Heading', type: 'text'}],
    defaults: {heading: 'Policies'},
  },
};

export const PAGE_TEMPLATES = {
  home: {id: 'home', label: 'Home page', path: '/', mainType: null},
  collections: {
    id: 'collections',
    label: 'Collections list',
    path: '/collections',
    mainType: 'mainCollections',
  },
  catalog: {
    id: 'catalog',
    label: 'Catalog',
    path: '/collections/all',
    mainType: 'mainCatalog',
  },
  collection: {
    id: 'collection',
    label: 'Collection page',
    path: '/collections',
    mainType: 'mainCollection',
  },
  product: {
    id: 'product',
    label: 'Product page',
    path: '/collections/all',
    mainType: 'mainProduct',
  },
  cart: {id: 'cart', label: 'Cart page', path: '/cart', mainType: 'mainCart'},
  page: {id: 'page', label: 'Content page', path: '/pages/contact', mainType: 'mainPage'},
  search: {id: 'search', label: 'Search page', path: '/search', mainType: 'mainSearch'},
  blog: {id: 'blog', label: 'Blog', path: '/blogs', mainType: 'mainBlog'},
  article: {id: 'article', label: 'Article', path: '/blogs', mainType: 'mainArticle'},
  policies: {
    id: 'policies',
    label: 'Policies',
    path: '/policies',
    mainType: 'mainPolicies',
  },
};

export const COMMON_SECTION_FIELDS = [
  {
    name: 'paddingTop',
    label: 'Padding top',
    type: 'number',
    min: 0,
    max: 120,
  },
  {
    name: 'paddingBottom',
    label: 'Padding bottom',
    type: 'number',
    min: 0,
    max: 120,
  },
  {name: 'backgroundColor', label: 'Section background', type: 'color'},
];

export const COMMON_SECTION_DEFAULTS = {
  paddingTop: 0,
  paddingBottom: 24,
  backgroundColor: '#ffffff',
};

export const EXTRA_SECTION_TYPES = {
  newsletter: {
    type: 'newsletter',
    label: 'Newsletter',
    description: 'Email signup block for any page.',
    fields: [
      {name: 'heading', label: 'Heading', type: 'text'},
      {name: 'text', label: 'Text', type: 'textarea'},
      {name: 'buttonLabel', label: 'Button label', type: 'text'},
      {name: 'alignment', label: 'Alignment', type: 'select', options: ALIGNMENT_OPTIONS},
    ],
    defaults: {
      heading: 'Stay in the loop',
      text: 'Subscribe for new arrivals and offers.',
      buttonLabel: 'Subscribe',
      alignment: 'center',
    },
  },
  spacer: {
    type: 'spacer',
    label: 'Spacer',
    description: 'Adds vertical space between sections.',
    fields: [
      {
        name: 'height',
        label: 'Height',
        type: 'number',
        min: 8,
        max: 160,
      },
    ],
    defaults: {height: 40},
  },
};

/**
 * @param {string} value
 */
export function parseMenuLines(value) {
  return String(value || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [title, url] = line.split('|').map((part) => part.trim());
      return {
        id: `custom-menu-${index}`,
        title: title || 'Link',
        url: url || '/',
      };
    });
}
