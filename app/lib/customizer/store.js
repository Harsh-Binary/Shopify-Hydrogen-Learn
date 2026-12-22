import {sanitizeHomepageLayout} from '~/lib/customizer/schema';
import {createDefaultTheme, sanitizeTheme} from '~/lib/customizer/theme';

const CACHE_NAME = 'hydrogen-customizer';
const HOMEPAGE_CACHE_URL = 'https://hydrogen-customizer.local/homepage-layout';
const THEME_CACHE_URL = 'https://hydrogen-customizer.local/theme';
const THEME_FILE = '.hydrogen/theme.json';

/**
 * @param {Pick<Env, 'CUSTOMIZER_ENABLED'>} env
 */
export function isCustomizerEnabled(env) {
  if (env?.CUSTOMIZER_ENABLED === 'true') return true;
  if (env?.CUSTOMIZER_ENABLED === 'false') return false;
  return process.env.NODE_ENV !== 'production';
}

export async function getHomepageLayout() {
  const theme = await getTheme();
  return theme.pages.home.sections;
}

/**
 * @param {unknown} layout
 */
export async function saveHomepageLayout(layout) {
  const theme = await getTheme();
  theme.pages.home.sections = sanitizeHomepageLayout(layout);
  const saved = await saveTheme(theme);
  return saved.pages.home.sections;
}

export async function getTheme() {
  if (globalThis.__HYDROGEN_THEME__) {
    return sanitizeTheme(globalThis.__HYDROGEN_THEME__);
  }

  const fileTheme = await readThemeFile();
  if (fileTheme) {
    const theme = sanitizeTheme(fileTheme);
    globalThis.__HYDROGEN_THEME__ = theme;
    return theme;
  }

  try {
    const cache = await caches.open(CACHE_NAME);
    const cachedTheme = await cache.match(THEME_CACHE_URL);
    if (cachedTheme) {
      const theme = sanitizeTheme(await cachedTheme.json());
      globalThis.__HYDROGEN_THEME__ = theme;
      return theme;
    }

    const cachedLayout = await cache.match(HOMEPAGE_CACHE_URL);
    if (cachedLayout) {
      const layout = sanitizeHomepageLayout(await cachedLayout.json());
      const theme = sanitizeTheme(createDefaultTheme(), layout);
      globalThis.__HYDROGEN_THEME__ = theme;
      return theme;
    }
  } catch (error) {
    console.error('Unable to read theme from cache', error);
  }

  if (globalThis.__HYDROGEN_HOMEPAGE_LAYOUT__) {
    return sanitizeTheme(
      createDefaultTheme(),
      sanitizeHomepageLayout(globalThis.__HYDROGEN_HOMEPAGE_LAYOUT__),
    );
  }

  return createDefaultTheme();
}

/**
 * @param {unknown} theme
 */
export async function saveTheme(theme) {
  const sanitized = sanitizeTheme(theme);
  globalThis.__HYDROGEN_THEME__ = sanitized;
  globalThis.__HYDROGEN_HOMEPAGE_LAYOUT__ = sanitized.pages.home.sections;

  await writeThemeFile(sanitized);

  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(
      THEME_CACHE_URL,
      new Response(JSON.stringify(sanitized), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        },
      }),
    );
    await cache.put(
      HOMEPAGE_CACHE_URL,
      new Response(JSON.stringify(sanitized.pages.home.sections), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        },
      }),
    );
  } catch (error) {
    console.error('Unable to persist theme to cache', error);
  }

  return sanitized;
}

async function readThemeFile() {
  try {
    const fs = await import('node:fs/promises');
    const path = await import('node:path');
    const file = path.join(process.cwd(), THEME_FILE);
    const raw = await fs.readFile(file, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * @param {unknown} theme
 */
async function writeThemeFile(theme) {
  try {
    const fs = await import('node:fs/promises');
    const path = await import('node:path');
    const directory = path.join(process.cwd(), '.hydrogen');
    await fs.mkdir(directory, {recursive: true});
    await fs.writeFile(
      path.join(process.cwd(), THEME_FILE),
      JSON.stringify(theme, null, 2),
      'utf8',
    );
  } catch {
    // MiniOxygen and Oxygen do not provide a writable Node filesystem.
  }
}
