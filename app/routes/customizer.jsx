import {redirect} from 'react-router';
import {
  getCustomizerActionDenial,
  requireCustomizerAdmin,
} from '~/lib/customizer/auth';

/**
 * Keep the old /customizer URL protected and send admins to the new editor.
 * @param {Route.LoaderArgs} args
 */
export async function loader({request, context}) {
  await requireCustomizerAdmin(context, request);
  throw redirect('/admin/customizer');
}

/**
 * @param {Route.ActionArgs} args
 */
export async function action({context}) {
  const denial = await getCustomizerActionDenial(context);
  if (denial) return denial;
  throw redirect('/admin/customizer');
}

/** @typedef {import('./+types/customizer').Route} Route */
