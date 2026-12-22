import {redirect} from 'react-router';
import {revokeAdminLogin} from '~/lib/customizer/auth';

/**
 * @param {Route.LoaderArgs}
 */
export async function loader() {
  throw redirect('/admin/login');
}

/**
 * @param {Route.ActionArgs} args
 */
export async function action({context}) {
  const sessionAdmin = context.adminSession.getAdmin();
  if (sessionAdmin?.id) {
    await revokeAdminLogin(sessionAdmin.id);
  }
  context.adminSession.logout();
  throw redirect('/admin/login');
}

export default function AdminLogout() {
  return null;
}

/** @typedef {import('./+types/admin_.logout').Route} Route */
