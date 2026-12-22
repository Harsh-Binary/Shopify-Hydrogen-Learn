import {ProductItem} from '~/components/ProductItem';

/**
 * @param {{
 *   settings: Record<string, any>;
 *   data?: {products?: Array<any>} | null;
 * }}
 */
export function FeaturedProductsSection({settings, data}) {
  const products = data?.products ?? [];
  if (!products.length) return null;

  const headingId = `featured-products-${settings.title || 'products'}`;

  return (
    <section
      className={`recommended-products custom-align-${settings.alignment || 'left'}`}
      aria-labelledby={headingId}
    >
      {settings.title ? <h2 id={headingId}>{settings.title}</h2> : null}
      <div
        className="recommended-products-grid"
        style={{'--section-columns': settings.columns || '4'}}
      >
        {products.map((product) => (
          <ProductItem key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
