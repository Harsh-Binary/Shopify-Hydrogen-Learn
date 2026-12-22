import {Suspense, useState} from 'react';
import {Await, NavLink} from 'react-router';
import {parseMenuLines} from '~/lib/customizer/theme-schema';

/**
 * @param {FooterProps}
 */
export function Footer({
  footer: footerPromise,
  header,
  publicStoreDomain,
  settings = {},
  preview = false,
}) {
  const content = (footer) => (
    <FooterContent
      footer={footer}
      header={header}
      publicStoreDomain={publicStoreDomain}
      settings={settings}
    />
  );

  if (preview) {
    return content(null);
  }

  return (
    <Suspense>
      <Await resolve={footerPromise}>{content}</Await>
    </Suspense>
  );
}

/**
 * @param {{
 *   footer: FooterQuery | null;
 *   header: HeaderQuery;
 *   publicStoreDomain: string;
 *   settings: Record<string, any>;
 * }}
 */
function FooterContent({footer, header, publicStoreDomain, settings}) {
  const [subscribed, setSubscribed] = useState(false);
  const logoText = settings.logoText?.trim() || header?.shop?.name || '';
  const menuItems =
    settings.menuSource === 'custom'
      ? parseMenuLines(settings.customMenu)
      : (footer?.menu || FALLBACK_FOOTER_MENU).items;
  const socials = [
    {label: 'Instagram', url: settings.instagram},
    {label: 'Facebook', url: settings.facebook},
    {label: 'X', url: settings.twitter},
    {label: 'YouTube', url: settings.youtube},
  ].filter((item) => item.url);

  return (
    <footer
      className={`footer footer-${settings.layout || 'columns'}`}
      style={{
        background: settings.backgroundColor || '#111111',
        color: settings.textColor || '#ffffff',
        paddingTop: `${Number(settings.paddingY) || 32}px`,
        paddingBottom: `${Number(settings.paddingY) || 32}px`,
      }}
    >
      <div className="footer-inner">
        {logoText ? <strong className="footer-logo">{logoText}</strong> : null}

        {settings.showMenu !== false ? (
          <FooterMenu
            items={menuItems}
            primaryDomainUrl={header?.shop?.primaryDomain?.url || ''}
            publicStoreDomain={publicStoreDomain}
            textColor={settings.textColor || '#ffffff'}
          />
        ) : null}

        {settings.showNewsletter ? (
          <div className="footer-newsletter">
            {settings.newsletterHeading ? (
              <h2>{settings.newsletterHeading}</h2>
            ) : null}
            {settings.newsletterText ? <p>{settings.newsletterText}</p> : null}
            {subscribed ? (
              <p>Thanks for subscribing.</p>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  setSubscribed(true);
                }}
              >
                <input type="email" name="email" placeholder="Email" required />
                <button type="submit">
                  {settings.newsletterButton || 'Subscribe'}
                </button>
              </form>
            )}
          </div>
        ) : null}

        {settings.showSocial && socials.length ? (
          <div className="footer-social">
            {socials.map((item) => (
              <a
                key={item.label}
                href={item.url}
                rel="noopener noreferrer"
                target="_blank"
                style={{color: settings.textColor || '#ffffff'}}
              >
                {item.label}
              </a>
            ))}
          </div>
        ) : null}
      </div>
      {settings.copyright ? (
        <p className="footer-copyright">{settings.copyright}</p>
      ) : null}
    </footer>
  );
}

/**
 * @param {{
 *   items: Array<{id: string, title: string, url?: string | null}>;
 *   primaryDomainUrl: string;
 *   publicStoreDomain: string;
 *   textColor: string;
 * }}
 */
function FooterMenu({items, primaryDomainUrl, publicStoreDomain, textColor}) {
  return (
    <nav className="footer-menu" role="navigation">
      {items.map((item) => {
        if (!item.url) return null;
        const url =
          item.url.includes('myshopify.com') ||
          item.url.includes(publicStoreDomain) ||
          item.url.includes(primaryDomainUrl)
            ? new URL(item.url).pathname
            : item.url;
        const isExternal = !url.startsWith('/');
        return isExternal ? (
          <a
            href={url}
            key={item.id}
            rel="noopener noreferrer"
            target="_blank"
            style={{color: textColor}}
          >
            {item.title}
          </a>
        ) : (
          <NavLink
            end
            key={item.id}
            prefetch="intent"
            style={{color: textColor}}
            to={url}
          >
            {item.title}
          </NavLink>
        );
      })}
    </nav>
  );
}

const FALLBACK_FOOTER_MENU = {
  id: 'gid://shopify/Menu/199655620664',
  items: [
    {
      id: 'gid://shopify/MenuItem/461633060920',
      resourceId: 'gid://shopify/ShopPolicy/23358046264',
      tags: [],
      title: 'Privacy Policy',
      type: 'SHOP_POLICY',
      url: '/policies/privacy-policy',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461633093688',
      resourceId: 'gid://shopify/ShopPolicy/23358013496',
      tags: [],
      title: 'Refund Policy',
      type: 'SHOP_POLICY',
      url: '/policies/refund-policy',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461633126456',
      resourceId: 'gid://shopify/ShopPolicy/23358111800',
      tags: [],
      title: 'Shipping Policy',
      type: 'SHOP_POLICY',
      url: '/policies/shipping-policy',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461633159224',
      resourceId: 'gid://shopify/ShopPolicy/23358079032',
      tags: [],
      title: 'Terms of Service',
      type: 'SHOP_POLICY',
      url: '/policies/terms-of-service',
      items: [],
    },
  ],
};

/**
 * @typedef {Object} FooterProps
 * @property {Promise<FooterQuery|null>} footer
 * @property {HeaderQuery} header
 * @property {string} publicStoreDomain
 * @property {Record<string, any>} [settings]
 * @property {boolean} [preview]
 */

/** @typedef {import('storefrontapi.generated').FooterQuery} FooterQuery */
/** @typedef {import('storefrontapi.generated').HeaderQuery} HeaderQuery */
