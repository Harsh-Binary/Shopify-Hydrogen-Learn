import {Suspense} from 'react';
import {Await, NavLink, useAsyncValue} from 'react-router';
import {useAnalytics, useOptimisticCart} from '@shopify/hydrogen';
import {useAside} from '~/components/Aside';
import {parseMenuLines} from '~/lib/customizer/theme-schema';

/**
 * @param {HeaderProps}
 */
export function Header({
  header,
  isLoggedIn,
  cart,
  publicStoreDomain,
  customizerEnabled = false,
  settings = {},
  preview = false,
}) {
  const {shop, menu} = header;
  const logoText = settings.logoText?.trim() || shop.name;
  const menuItems =
    settings.menuSource === 'custom'
      ? parseMenuLines(settings.customMenu)
      : (menu || FALLBACK_HEADER_MENU).items;
  const textColor = settings.textColor || '#111111';

  return (
    <div className="header-shell">
      {settings.showAnnouncement ? (
        <div
          className="announcement-bar"
          style={{
            background: settings.announcementBackground || '#111111',
            color: settings.announcementTextColor || '#ffffff',
          }}
        >
          {settings.announcementLink ? (
            <a href={settings.announcementLink}>{settings.announcementText}</a>
          ) : (
            <span>{settings.announcementText}</span>
          )}
        </div>
      ) : null}
      <header
        className={`header${settings.sticky === false ? ' header-static' : ''}`}
        style={{
          background: settings.backgroundColor || '#ffffff',
          color: textColor,
          paddingTop: `${Number(settings.paddingY) || 16}px`,
          paddingBottom: `${Number(settings.paddingY) || 16}px`,
        }}
      >
        <NavLink prefetch="intent" to="/" style={{color: textColor}} end>
          {settings.logoImage ? (
            <img
              src={settings.logoImage}
              alt={logoText}
              style={{width: `${Number(settings.logoWidth) || 140}px`}}
            />
          ) : (
            <strong>{logoText}</strong>
          )}
        </NavLink>
        <HeaderMenu
          items={menuItems}
          viewport="desktop"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
          textColor={textColor}
        />
        <HeaderCtas
          isLoggedIn={isLoggedIn}
          cart={cart}
          customizerEnabled={customizerEnabled}
          settings={settings}
          preview={preview}
        />
      </header>
    </div>
  );
}

/**
 * @param {{
 *   items?: Array<{id: string, title: string, url?: string | null}>;
 *   menu?: HeaderProps['header']['menu'];
 *   primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
 *   viewport: Viewport;
 *   publicStoreDomain: HeaderProps['publicStoreDomain'];
 *   textColor?: string;
 * }}
 */
export function HeaderMenu({
  items,
  menu,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
  textColor = '#111111',
}) {
  const className = `header-menu-${viewport}`;
  const {close} = useAside();
  const menuItems = items || (menu || FALLBACK_HEADER_MENU).items;

  return (
    <nav className={className} role="navigation">
      {viewport === 'mobile' && (
        <NavLink
          end
          onClick={close}
          prefetch="intent"
          style={{color: textColor}}
          to="/"
        >
          Home
        </NavLink>
      )}
      {menuItems.map((item) => {
        if (!item.url) return null;

        const url =
          item.url.includes('myshopify.com') ||
          item.url.includes(publicStoreDomain) ||
          item.url.includes(primaryDomainUrl)
            ? new URL(item.url).pathname
            : item.url;
        return (
          <NavLink
            className="header-menu-item"
            end
            key={item.id}
            onClick={close}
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

/**
 * @param {Pick<HeaderProps, 'isLoggedIn' | 'cart' | 'customizerEnabled' | 'settings' | 'preview'>}
 */
function HeaderCtas({
  isLoggedIn,
  cart,
  customizerEnabled = false,
  settings = {},
  preview = false,
}) {
  return (
    <nav className="header-ctas" role="navigation">
      {preview ? null : <HeaderMenuMobileToggle />}
      {customizerEnabled && !preview ? (
        <NavLink prefetch="intent" to="/admin/customizer">
          Customizer
        </NavLink>
      ) : null}
      {settings.showAccount === false ? null : (
        <NavLink prefetch="intent" to="/account">
          {preview ? (
            'Sign in'
          ) : (
            <Suspense fallback="Sign in">
              <Await resolve={isLoggedIn} errorElement="Sign in">
                {(loggedIn) => (loggedIn ? 'Account' : 'Sign in')}
              </Await>
            </Suspense>
          )}
        </NavLink>
      )}
      {settings.showSearch === false ? null : preview ? (
        <span>Search</span>
      ) : (
        <SearchToggle />
      )}
      {settings.showCart === false ? null : preview ? (
        <span>Cart</span>
      ) : (
        <CartToggle cart={cart} />
      )}
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <button
      className="header-menu-mobile-toggle reset"
      onClick={() => open('mobile')}
    >
      <h3>☰</h3>
    </button>
  );
}

function SearchToggle() {
  const {open} = useAside();
  return (
    <button className="reset" onClick={() => open('search')}>
      Search
    </button>
  );
}

/**
 * @param {{count: number}}
 */
function CartBadge({count}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <a
      href="/cart"
      onClick={(e) => {
        e.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        });
      }}
    >
      Cart <span aria-label={`(items: ${count})`}>{count}</span>
    </a>
  );
}

/**
 * @param {Pick<HeaderProps, 'cart'>}
 */
function CartToggle({cart}) {
  return (
    <Suspense fallback={<CartBadge count={0} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue();
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}

const FALLBACK_HEADER_MENU = {
  id: 'gid://shopify/Menu/199655587896',
  items: [
    {
      id: 'gid://shopify/MenuItem/461609500728',
      resourceId: null,
      tags: [],
      title: 'Collections',
      type: 'HTTP',
      url: '/collections',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609533496',
      resourceId: null,
      tags: [],
      title: 'Blog',
      type: 'HTTP',
      url: '/blogs/journal',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609566264',
      resourceId: null,
      tags: [],
      title: 'Policies',
      type: 'HTTP',
      url: '/policies',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609599032',
      resourceId: 'gid://shopify/Page/92591030328',
      tags: [],
      title: 'About',
      type: 'PAGE',
      url: '/pages/about',
      items: [],
    },
  ],
};

/** @typedef {'desktop' | 'mobile'} Viewport */
/**
 * @typedef {Object} HeaderProps
 * @property {HeaderQuery} header
 * @property {Promise<CartApiQueryFragment|null>} cart
 * @property {Promise<boolean>} isLoggedIn
 * @property {string} publicStoreDomain
 * @property {boolean} [customizerEnabled]
 * @property {Record<string, any>} [settings]
 * @property {boolean} [preview]
 */

/** @typedef {import('@shopify/hydrogen').CartViewPayload} CartViewPayload */
/** @typedef {import('storefrontapi.generated').HeaderQuery} HeaderQuery */
/** @typedef {import('storefrontapi.generated').CartApiQueryFragment} CartApiQueryFragment */
