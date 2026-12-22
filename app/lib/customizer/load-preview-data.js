const PREVIEW_QUERY = `#graphql
  query CustomizerPreview(
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    products(first: 1) {
      nodes {
        id
        title
        handle
        description
        featuredImage {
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
    }
    collections(first: 8, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        id
        title
        handle
        description
        image {
          url
          altText
          width
          height
        }
        products(first: 4) {
          nodes {
            id
            title
            handle
            featuredImage {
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
        }
      }
    }
    pages(first: 1) {
      nodes {
        id
        title
        handle
        body
      }
    }
    blogs(first: 1) {
      nodes {
        id
        title
        handle
        articles(first: 1) {
          nodes {
            id
            title
            handle
            excerpt
            publishedAt
            contentHtml
            image {
              url
              altText
              width
              height
            }
            author: authorV2 {
              name
            }
          }
        }
      }
    }
  }
`;

/**
 * @param {import('@shopify/hydrogen').Storefront} storefront
 * @param {import('@shopify/hydrogen').CartApiQueryFragment | null} [cart]
 */
export async function loadPreviewData(storefront, cart = null) {
  try {
    const data = await storefront.query(PREVIEW_QUERY);
    const collection = data.collections?.nodes?.[0] || null;
    const blog = data.blogs?.nodes?.[0] || null;

    return {
      product: data.products?.nodes?.[0] || null,
      collections: data.collections?.nodes || [],
      collection,
      page: data.pages?.nodes?.[0] || null,
      blog,
      article: blog?.articles?.nodes?.[0] || null,
      cart,
    };
  } catch (error) {
    console.error('Unable to load customizer preview data', error);
    return {
      product: null,
      collections: [],
      collection: null,
      page: null,
      blog: null,
      article: null,
      cart,
    };
  }
}
