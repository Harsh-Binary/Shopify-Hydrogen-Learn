import {Image} from '@shopify/hydrogen';
import {Link} from 'react-router';
import {ProductItem} from '~/components/ProductItem';

/**
 * @param {{
 *   settings?: Record<string, any>;
 *   data?: {
 *     collection?: {
 *       title: string;
 *       handle: string;
 *       description?: string | null;
 *       image?: {
 *         url: string;
 *         altText?: string | null;
 *         width?: number | null;
 *         height?: number | null;
 *       } | null;
 *       products?: {nodes?: Array<any>} | null;
 *     } | null;
 *   } | null;
 * }}
 */
export function FeaturedCollectionSection({settings = {}, data}) {
  const collection = data?.collection;
  if (!collection) return null;

  const heading = settings.heading?.trim() || collection.title;
  const products = collection.products?.nodes ?? [];
  const columns = settings.columns || '4';
  const showImage = settings.showImage !== false;
  const showProducts = settings.showProducts !== false;
  const showViewAll = settings.showViewAll !== false;

  return (
    <section className="featured-collection">
      {showImage && collection.image ? (
        <Link
          className="featured-collection-image"
          to={`/collections/${collection.handle}`}
        >
          <Image
            data={collection.image}
            sizes="100vw"
            alt={collection.image.altText || collection.title}
          />
        </Link>
      ) : null}
      <div className="featured-collection-copy">
        <h2>{heading}</h2>
        {settings.showDescription && collection.description ? (
          <p>{collection.description}</p>
        ) : null}
      </div>
      {showProducts && products.length ? (
        <div
          className="featured-collection-products"
          style={{'--section-columns': columns}}
        >
          {products.map((product) => (
            <ProductItem key={product.id} product={product} />
          ))}
        </div>
      ) : null}
      {showViewAll ? (
        <Link
          className="featured-collection-view-all"
          to={`/collections/${collection.handle}`}
        >
          {settings.viewAllLabel || 'View all'}
        </Link>
      ) : null}
    </section>
  );
}
