import {Link} from 'react-router';

const HEIGHTS = {
  small: '16rem',
  medium: '24rem',
  large: '32rem',
};

/**
 * @param {{
 *   settings: Record<string, any>;
 *   data?: {collection?: {title?: string, image?: {url?: string, altText?: string | null} | null} | null} | null;
 * }}
 */
export function ImageBannerSection({settings, data}) {
  const collectionImage = data?.collection?.image;
  const imageUrl =
    settings.imageSource === 'collection'
      ? collectionImage?.url
      : settings.imageUrl;
  const imageAlt =
    settings.imageAlt ||
    collectionImage?.altText ||
    data?.collection?.title ||
    settings.heading ||
    '';
  const overlay =
    Math.min(80, Math.max(0, Number(settings.overlayOpacity) || 0)) / 100;
  const height = settings.height || 'adapt';

  if (!imageUrl) {
    return (
      <section className="custom-image-banner custom-image-banner-empty">
        <p>Add an image URL or choose a collection image in the customizer.</p>
      </section>
    );
  }

  const media = (
    <div
      className={`custom-image-banner-media custom-image-banner-${height}`}
      style={
        height === 'adapt'
          ? undefined
          : {minHeight: HEIGHTS[height] || HEIGHTS.medium}
      }
    >
      <img src={imageUrl} alt={imageAlt} />
      <div
        className={`custom-image-banner-overlay custom-align-${settings.alignment || 'center'}`}
        style={{
          background: `rgba(0, 0, 0, ${overlay})`,
          color: settings.textColor || '#ffffff',
        }}
      >
        {settings.heading ? <h2>{settings.heading}</h2> : null}
        {settings.text ? <p>{settings.text}</p> : null}
        {settings.buttonLabel && settings.link ? (
          <span className="custom-image-banner-button">{settings.buttonLabel}</span>
        ) : null}
      </div>
    </div>
  );

  return (
    <section className="custom-image-banner">
      {settings.link ? <Link to={settings.link}>{media}</Link> : media}
    </section>
  );
}
