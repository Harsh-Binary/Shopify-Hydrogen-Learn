/**
 * @param {{
 *   pageId: string;
 *   previewData?: Record<string, any> | null;
 *   settings?: Record<string, any>;
 * }}
 */
export function PreviewMain({pageId, previewData = {}, settings = {}}) {
  if (pageId === 'home') return null;

  if (pageId === 'product') {
    const product = previewData.product;
    return (
      <div
        className={`product${
          settings.mediaPosition === 'right' ? ' product-media-right' : ''
        }`}
      >
        {product?.featuredImage?.url ? (
          <img src={product.featuredImage.url} alt={product.title} />
        ) : (
          <div className="preview-placeholder">Product image</div>
        )}
        <div className="product-main">
          <h1>{product?.title || 'Sample product'}</h1>
          <p>
            {product?.priceRange?.minVariantPrice
              ? `${product.priceRange.minVariantPrice.currencyCode} ${product.priceRange.minVariantPrice.amount}`
              : '$0.00'}
          </p>
          {settings.showDescription === false ? null : (
            <p>{product?.description || 'Product description preview.'}</p>
          )}
        </div>
      </div>
    );
  }

  if (pageId === 'collection') {
    const collection = previewData.collection;
    return (
      <div className="collection">
        {settings.showTitle === false ? null : (
          <h1>{collection?.title || 'Collection'}</h1>
        )}
        {settings.showDescription === false ? null : (
          <p>{collection?.description || 'Collection description preview.'}</p>
        )}
        <PreviewProductGrid products={collection?.products?.nodes || []} />
      </div>
    );
  }

  if (pageId === 'collections') {
    return (
      <div className="collections">
        {settings.showHeading === false ? null : (
          <h1>{settings.heading || 'Collections'}</h1>
        )}
        <div className="collections-grid">
          {(previewData.collections || []).map((collection) => (
            <div key={collection.id} className="collection-item">
              {collection.image?.url ? (
                <img src={collection.image.url} alt={collection.title} />
              ) : null}
              <h2>{collection.title}</h2>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (pageId === 'catalog') {
    const products =
      previewData.collection?.products?.nodes ||
      (previewData.product ? [previewData.product] : []);
    return (
      <div className="collection">
        {settings.showHeading === false ? null : (
          <h1>{settings.heading || 'Products'}</h1>
        )}
        <PreviewProductGrid products={products} />
      </div>
    );
  }

  if (pageId === 'cart') {
    const count = previewData.cart?.totalQuantity || 0;
    return (
      <div className="cart">
        <h1>{settings.heading || 'Cart'}</h1>
        <p>
          {count
            ? `${count} item${count === 1 ? '' : 's'} in cart`
            : settings.emptyText || 'Your cart is empty.'}
        </p>
      </div>
    );
  }

  if (pageId === 'page') {
    const page = previewData.page;
    return (
      <div className="page">
        {settings.showTitle === false ? null : (
          <h1>{page?.title || 'Content page'}</h1>
        )}
        <div
          dangerouslySetInnerHTML={{
            __html: page?.body || '<p>Page content preview.</p>',
          }}
        />
      </div>
    );
  }

  if (pageId === 'search') {
    return (
      <div className="search">
        <h1>{settings.heading || 'Search'}</h1>
        <input type="search" placeholder="Search…" readOnly />
        <PreviewProductGrid
          products={previewData.product ? [previewData.product] : []}
        />
      </div>
    );
  }

  if (pageId === 'blog') {
    return (
      <div className="blog">
        {settings.showTitle === false ? null : (
          <h1>{previewData.blog?.title || 'Blog'}</h1>
        )}
        <p>{previewData.article?.title || 'Latest article preview'}</p>
      </div>
    );
  }

  if (pageId === 'article') {
    const article = previewData.article;
    return (
      <div className="article">
        {settings.showTitle === false ? null : (
          <h1>{article?.title || 'Article'}</h1>
        )}
        {article?.image?.url ? (
          <img src={article.image.url} alt={article.title} />
        ) : null}
        <div
          dangerouslySetInnerHTML={{
            __html: article?.contentHtml || '<p>Article content preview.</p>',
          }}
        />
      </div>
    );
  }

  if (pageId === 'policies') {
    return (
      <div className="policies">
        <h1>{settings.heading || 'Policies'}</h1>
        <p>Privacy Policy</p>
        <p>Refund Policy</p>
        <p>Shipping Policy</p>
      </div>
    );
  }

  return null;
}

/**
 * @param {{products: Array<any>}}
 */
function PreviewProductGrid({products}) {
  if (!products.length) {
    return <p>No products to preview.</p>;
  }

  return (
    <div className="products-grid">
      {products.map((product) => (
        <div key={product.id} className="product-item">
          {product.featuredImage?.url ? (
            <img src={product.featuredImage.url} alt={product.title} />
          ) : null}
          <h4>{product.title}</h4>
        </div>
      ))}
    </div>
  );
}
