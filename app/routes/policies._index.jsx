import {useLoaderData, Link} from 'react-router';
import {PageTemplate} from '~/components/PageTemplate';
import {loadPageTemplate} from '~/lib/customizer/load-page-template';
import {getMainSection} from '~/lib/customizer/theme';

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context}) {
  const [data, template] = await Promise.all([
    context.storefront.query(POLICIES_QUERY),
    loadPageTemplate(context, 'policies'),
  ]);

  const shopPolicies = data.shop;
  const policies = [
    shopPolicies?.privacyPolicy,
    shopPolicies?.shippingPolicy,
    shopPolicies?.termsOfService,
    shopPolicies?.refundPolicy,
    shopPolicies?.subscriptionPolicy,
  ].filter((policy) => policy != null);

  if (!policies.length) {
    throw new Response('No policies found', {status: 404});
  }

  return {policies, ...template};
}

export default function Policies() {
  /** @type {LoaderReturnData} */
  const {policies, sections, sectionData} = useLoaderData();
  const mainSettings = getMainSection(sections)?.settings || {};

  return (
    <PageTemplate
      pageId="policies"
      sections={sections}
      sectionData={sectionData}
    >
    <div className="policies">
      <h1>{mainSettings.heading || 'Policies'}</h1>
      <div>
        {policies.map((policy) => (
          <fieldset key={policy.id}>
            <Link to={`/policies/${policy.handle}`}>{policy.title}</Link>
          </fieldset>
        ))}
      </div>
    </div>
    </PageTemplate>
  );
}

const POLICIES_QUERY = `#graphql
  fragment PolicyItem on ShopPolicy {
    id
    title
    handle
  }
  query Policies ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    shop {
      privacyPolicy {
        ...PolicyItem
      }
      shippingPolicy {
        ...PolicyItem
      }
      termsOfService {
        ...PolicyItem
      }
      refundPolicy {
        ...PolicyItem
      }
      subscriptionPolicy {
        id
        title
        handle
      }
    }
  }
`;

/** @typedef {import('./+types/policies._index').Route} Route */
/** @typedef {import('storefrontapi.generated').PoliciesQuery} PoliciesQuery */
/** @typedef {import('storefrontapi.generated').PolicyItemFragment} PolicyItemFragment */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
