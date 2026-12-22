import {Form, Link, redirect, useLoaderData} from 'react-router';
import {getCustomizerAccess} from '~/lib/customizer/auth';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [
    {title: 'Store Admin | Access denied'},
    {name: 'robots', content: 'noindex, nofollow'},
  ];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({context}) {
  const access = await getCustomizerAccess(context);

  if (access.reason === 'disabled') {
    throw new Response('Not Found', {status: 404});
  }

  if (access.allowed) {
    throw redirect('/admin/customizer');
  }

  if (access.reason === 'unauthenticated') {
    throw redirect('/admin/login?return_to=/admin/customizer');
  }

  return {email: access.email || ''};
}

export default function AdminAccessDenied() {
  const {email} = useLoaderData();

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <p className="admin-login-kicker">Store Admin</p>
        <h1>Access denied</h1>
        <p>
          {email
            ? `${email} is signed in, but this account is not authorized to manage the storefront.`
            : 'This account is not authorized to manage the storefront.'}
        </p>
        <div className="admin-login-actions">
          <Form method="post" action="/admin/logout">
            <button type="submit">Sign out</button>
          </Form>
          <Link to="/">Back to store</Link>
        </div>
      </div>
    </div>
  );
}

/** @typedef {import('./+types/admin_.access').Route} Route */
