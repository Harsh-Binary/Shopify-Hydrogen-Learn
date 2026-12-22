import {Link} from 'react-router';

const HEIGHTS = {
  small: '16rem',
  medium: '24rem',
  large: '32rem',
};

/**
 * @param {{
 *   settings: Record<string, any>;
 * }}
 */
export function HeroSection({settings}) {
  const overlay = Math.min(80, Math.max(0, Number(settings.overlayOpacity) || 0)) / 100;
  const backgroundImage = settings.backgroundImage?.trim();
  const alignment = settings.alignment || 'center';

  return (
    <section
      className={`custom-hero custom-hero-${settings.height || 'medium'} custom-align-${alignment}`}
      style={{
        backgroundColor: settings.backgroundColor || '#111111',
        color: settings.textColor || '#ffffff',
        minHeight: HEIGHTS[settings.height] || HEIGHTS.medium,
        backgroundImage: backgroundImage
          ? `linear-gradient(rgba(0, 0, 0, ${overlay}), rgba(0, 0, 0, ${overlay})), url(${backgroundImage})`
          : undefined,
      }}
    >
      <div className="custom-hero-content">
        {settings.heading ? <h1>{settings.heading}</h1> : null}
        {settings.text ? <p>{settings.text}</p> : null}
        {settings.buttonLabel && settings.buttonLink ? (
          <Link
            className="custom-hero-button"
            to={settings.buttonLink}
            style={{
              background: settings.buttonBackground || '#ffffff',
              color: settings.buttonTextColor || '#111111',
            }}
          >
            {settings.buttonLabel}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
