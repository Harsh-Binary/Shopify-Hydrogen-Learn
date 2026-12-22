import {Form, Link, redirect, useActionData, useLoaderData, useNavigation} from 'react-router';
import {
  authenticateCustomizerAdmin,
  clearFailedLogins,
  persistAdminLogin,
  getCustomizerAccess,
  getSafeAdminReturnTo,
  isLoginRateLimited,
  isSameOriginRequest,
  recordFailedLogin,
} from '~/lib/customizer/auth';
import {isCustomizerEnabled} from '~/lib/customizer/store';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [
    {title: 'Store Admin | Sign in'},
    {name: 'robots', content: 'noindex, nofollow'},
  ];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({request, context}) {
  if (!isCustomizerEnabled(context.env)) {
    throw new Response('Not Found', {status: 404});
  }

  const access = await getCustomizerAccess(context);
  const url = new URL(request.url);
  const returnTo = getSafeAdminReturnTo(url.searchParams.get('return_to'));

  if (access.allowed) {
    throw redirect(returnTo);
  }

  return {returnTo};
}

/**
 * @param {Route.ActionArgs} args
 */
export async function action({request, context}) {
  if (!isCustomizerEnabled(context.env)) {
    throw new Response('Not Found', {status: 404});
  }

  if (!isSameOriginRequest(request)) {
    return {
      ok: false,
      error: 'This sign-in request could not be verified. Please try again.',
    };
  }

  if (isLoginRateLimited(request)) {
    return {
      ok: false,
      error: 'Too many sign-in attempts. Please wait a few minutes and try again.',
    };
  }

  const formData = await request.formData();
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const returnTo = getSafeAdminReturnTo(formData.get('return_to'));

  const authenticated = await authenticateCustomizerAdmin(
    email,
    password,
    context,
  );

  if (!authenticated) {
    recordFailedLogin(request);
    return {
      ok: false,
      error: 'Invalid email or password.',
    };
  }

  clearFailedLogins(request);
  const sessionId = crypto.randomUUID();
  await persistAdminLogin(sessionId, email);
  context.adminSession.login(email, sessionId);
  throw redirect(returnTo);
}

export default function AdminLogin() {
  const {returnTo} = useLoaderData();
  const actionData = useActionData();
  const navigation = useNavigation();
  const submitting = navigation.state !== 'idle';

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <p className="admin-login-kicker">Store Admin</p>
        <h1>Sign in to manage your storefront</h1>
        <Form method="post" className="admin-login-form">
          <input type="hidden" name="return_to" value={returnTo} />
          <label>
            <span>Email Address</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              placeholder="admin@example.com"
              required
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="••••••••••••"
              required
            />
          </label>
          {actionData?.error ? (
            <p className="admin-login-error" role="alert">
              {actionData.error}
            </p>
          ) : null}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign In'}
          </button>
        </Form>
        <p className="admin-login-note">Authorized administrators only</p>
        <Link to="/" className="admin-login-back">
          Back to store
        </Link>
      </div>
    </div>
  );
}

/** @typedef {import('./+types/admin_.login').Route} Route */
