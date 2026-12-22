import {createCookieSessionStorage} from 'react-router';

const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8;

/**
 * Signed, HTTP-only session used only for customizer admin login.
 */
export class AdminSession {
  /**
   * @public
   * @default false
   */
  isPending = false;

  #sessionStorage;
  #session;

  /**
   * @param {SessionStorage} sessionStorage
   * @param {Session} session
   */
  constructor(sessionStorage, session) {
    this.#sessionStorage = sessionStorage;
    this.#session = session;
  }

  /**
   * @static
   * @param {Request} request
   * @param {string[]} secrets
   */
  static async init(request, secrets) {
    const url = new URL(request.url);
    const storage = createCookieSessionStorage({
      cookie: {
        name: 'admin_session',
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
        secure: url.protocol === 'https:',
        secrets,
        maxAge: ADMIN_SESSION_MAX_AGE,
      },
    });

    const session = await storage
      .getSession(request.headers.get('Cookie'))
      .catch(() => storage.getSession());

    return new this(storage, session);
  }

  /**
   * @returns {{id: string, email: string, expiresAt: number} | null}
   */
  getAdmin() {
    const id = this.#session.get('adminSessionId');
    const email = this.#session.get('adminEmail');
    const expiresAt = Number(this.#session.get('adminExpiresAt') || 0);
    if (!id || !email || !expiresAt || Date.now() > expiresAt) {
      return null;
    }
    return {id: String(id), email: String(email), expiresAt};
  }

  /**
   * @param {string} email
   * @param {string} sessionId
   */
  login(email, sessionId) {
    this.isPending = true;
    this.#session.set('adminSessionId', sessionId);
    this.#session.set('adminEmail', email.trim().toLowerCase());
    this.#session.set('adminExpiresAt', Date.now() + ADMIN_SESSION_MAX_AGE * 1000);
  }

  logout() {
    this.isPending = true;
    this.#session.unset('adminSessionId');
    this.#session.unset('adminEmail');
    this.#session.unset('adminExpiresAt');
  }

  destroy() {
    this.isPending = true;
    return this.#sessionStorage.destroySession(this.#session);
  }

  commit() {
    this.isPending = false;
    return this.#sessionStorage.commitSession(this.#session, {
      maxAge: ADMIN_SESSION_MAX_AGE,
    });
  }
}

/** @typedef {import('react-router').SessionStorage} SessionStorage */
/** @typedef {import('react-router').Session} Session */
