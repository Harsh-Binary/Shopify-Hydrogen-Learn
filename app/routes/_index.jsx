import {useLoaderData} from 'react-router';
import {MockShopNotice} from '~/components/MockShopNotice';
import {PageTemplate} from '~/components/PageTemplate';
import {loadPageTemplate} from '~/lib/customizer/load-page-template';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [{title: 'Hydrogen | Home'}];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({context}) {
  const template = await loadPageTemplate(context, 'home');

  return {
    isShopLinked: Boolean(context.env.PUBLIC_STORE_DOMAIN),
    ...template,
  };
}

export default function Homepage() {
  /** @type {LoaderReturnData} */
  const data = useLoaderData();
  return (
    <div className="home">
      {data.isShopLinked ? null : <MockShopNotice />}
      <PageTemplate
        pageId="home"
        sections={data.sections}
        sectionData={data.sectionData}
      />
    </div>
  );
}

/** @typedef {import('./+types/_index').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
