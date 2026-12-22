const COLLECTIONS_QUERY = `#graphql
  query CustomizerCollections(
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collections(first: 50, sortKey: TITLE) {
      nodes {
        id
        title
        handle
      }
    }
  }
`;

const FEATURED_COLLECTION_QUERY = `#graphql
  fragment CustomizerFeaturedCollection on Collection {
    id
    title
    handle
    description
    image {
      id
      url
      altText
      width
      height
    }
    products(first: $first) {
      nodes {
        ...CustomizerProduct
      }
    }
  }
  fragment CustomizerProduct on Product {
    id
    title
    handle
    featuredImage {
      id
      url
      altText
      width
      height
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
  }
  query CustomizerFeaturedCollection(
    $handle: String
    $first: Int!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      ...CustomizerFeaturedCollection
    }
    collections(first: 1, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...CustomizerFeaturedCollection
      }
    }
  }
`;

const FEATURED_PRODUCTS_QUERY = `#graphql
  fragment CustomizerProduct on Product {
    id
    title
    handle
    featuredImage {
      id
      url
      altText
      width
      height
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
  }
  query CustomizerFeaturedProducts(
    $first: Int!
    $handle: String
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    products(first: $first, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...CustomizerProduct
      }
    }
    collection(handle: $handle) {
      id
      products(first: $first) {
        nodes {
          ...CustomizerProduct
        }
      }
    }
  }
`;

const COLLECTION_IMAGE_QUERY = `#graphql
  query CustomizerCollectionImage(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      title
      handle
      image {
        id
        url
        altText
        width
        height
      }
    }
  }
`;

/**
 * @param {Storefront} storefront
 */
export async function loadCollections(storefront) {
  const data = await storefront.query(COLLECTIONS_QUERY);
  return data.collections?.nodes || [];
}

/**
 * @param {Array<{id: string, type: string, settings: Record<string, any>}>} layout
 * @param {Storefront} storefront
 */
export async function loadSectionData(layout, storefront) {
  const entries = await Promise.all(
    layout.map(async (section) => {
      try {
        return [section.id, await loadOneSection(section, storefront)];
      } catch (error) {
        console.error(`Unable to load section ${section.id}`, error);
        return [section.id, null];
      }
    }),
  );

  return Object.fromEntries(entries);
}

/**
 * @param {{id: string, type: string, settings: Record<string, any>}} section
 * @param {Storefront} storefront
 */
async function loadOneSection(section, storefront) {
  if (section.type === 'featuredCollection') {
    const handle = section.settings.collectionHandle?.trim();
    const first = Number(section.settings.productsToShow) || 4;
    const data = await storefront.query(FEATURED_COLLECTION_QUERY, {
      variables: {handle: handle || '__none__', first},
    });

    return {
      collection: data.collection || data.collections?.nodes?.[0] || null,
    };
  }

  if (section.type === 'featuredProducts') {
    const limit = Number(section.settings.limit) || 4;
    const handle = section.settings.collectionHandle?.trim();
    const data = await storefront.query(FEATURED_PRODUCTS_QUERY, {
      variables: {
        first: limit,
        handle: handle || '__none__',
      },
    });

    const products =
      section.settings.source === 'collection'
        ? data.collection?.products?.nodes || []
        : data.products?.nodes || [];

    return {products};
  }

  if (
    section.type === 'imageBanner' &&
    section.settings.imageSource === 'collection'
  ) {
    const handle = section.settings.collectionHandle?.trim();
    if (!handle) return {collection: null};

    const data = await storefront.query(COLLECTION_IMAGE_QUERY, {
      variables: {handle},
    });

    return {collection: data.collection || null};
  }

  return null;
}

/** @typedef {import('@shopify/hydrogen').Storefront} Storefront */
