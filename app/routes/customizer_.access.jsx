import {redirect} from 'react-router';
import {getCustomizerAccess} from '~/lib/customizer/auth';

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

  if (access.reason === 'forbidden') {
    throw redirect('/admin/access');
  }

  throw redirect('/admin/login?return_to=/admin/customizer');
}

/** @typedef {import('./+types/customizer_.access').Route} Route */
