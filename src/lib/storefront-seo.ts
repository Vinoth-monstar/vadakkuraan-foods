import { contact, products, type Product } from './catalogue'
import { registeredCompany } from './business'
import {
  absoluteUrl,
  appPagePaths,
  llmsTxt,
  seoConfig,
  sitemapXml,
  type seoHead,
  type SeoHeadContext,
  type SeoPageConfig,
} from './monstarx/seo'
import { faqPage } from './storefront-faq'
import { mediaUrl } from './storefront-assets'

// The native workspace syncs text only. Pin the cards to the same GitHub
// revision as the home and kitchen images in the MonstarX sharing settings.
const cardSource = 'https://cdn.jsdelivr.net/gh/Vinoth-monstar/vadakkuraan-foods@'
const cards = cardSource + 'c7a13b7e9c66b09099ba991a46b6eb6eb375ce2a/public/social/'

const productPaths = products.map(({ slug }) => '/products/' + slug)

function productPage(product: Product, path: string): SeoPageConfig {
  const bilingual = product.name + ' · ' + product.tamil
  const packInformation = product.label
    ? 'See the ingredients, wheat allergen information and cooking directions.'
    : 'See the featured grain and request the current ingredients, allergens and cooking directions.'
  return {
    ...seoConfig.pages.find((entry) => entry.path === path),
    path,
    title: seoConfig.titleTemplate.replace('%s', bilingual).length <= 70 ? bilingual : product.name,
    description: product.name + ' from Thanjavur. ' + packInformation,
    image: cards + product.slug + '.jpg',
  }
}

export function storefrontConfig(ctx: SeoHeadContext) {
  const match = ctx.matches?.at(-1)
  const path = match?.fullPath || match?.pathname || '/'
  const pathname = match?.pathname?.replace(/\/$/, '')
  const product = products.find((item) => pathname === '/products/' + item.slug)
  let config = seoConfig

  if (product) {
    config = {
      ...seoConfig,
      imageAlt: 'Vadakkuraan Foods ' + product.name + ' pack — ' + product.tamil,
      pages: [productPage(product, path), ...seoConfig.pages.filter((entry) => entry.path !== path)],
    }
  } else if (path === faqPage.path) {
    const existing = seoConfig.pages.find((entry) => entry.path === faqPage.path)
    config = {
      ...seoConfig,
      pages: [{ ...existing, ...faqPage }, ...seoConfig.pages.filter((entry) => entry.path !== faqPage.path)],
    }
  } else if (
    path === '/kitchen' &&
    seoConfig.pages.find((entry) => entry.path === path)?.image === cards + 'kitchen.jpg'
  ) {
    config = {
      ...seoConfig,
      imageAlt:
        'A brass bowl of vegetable semiya with cashews and curry leaves from the Vadakkuraan Foods kitchen.',
    }
  }

  return { config, product }
}

export function addStorefrontHeadDetails(
  head: ReturnType<typeof seoHead>,
  { config, product }: ReturnType<typeof storefrontConfig>,
) {
  const organizationId = absoluteUrl('/', config) + '#organization'
  const organization = head.scripts.find((script) => JSON.parse(script.children)['@type'] === 'Organization')
  if (organization) {
    organization.children = JSON.stringify({
      ...JSON.parse(organization.children),
      '@id': organizationId,
      legalName: registeredCompany.name,
      identifier: { '@type': 'PropertyValue', propertyID: 'CIN', value: registeredCompany.cin },
      logo: absoluteUrl(config.organization.logo || mediaUrl('/brand.png'), config),
      location: { '@type': 'Place', name: 'Registered office', address: registeredCompany.officeAddress },
    })
  }
  const type = head.meta.find((tag) => tag.property === 'og:type')
  if (product && type) type.content = 'product'
  const image = head.meta.find((tag) => tag.property === 'og:image')?.content
  const isHomepageCard =
    image?.startsWith(cardSource) && image.endsWith('/public/social/vadakkuraan-foods-share.jpg')
  if (image && (image.startsWith(cards) || isHomepageCard)) {
    head.meta.push(
      { property: 'og:image:secure_url', content: image },
      { property: 'og:image:type', content: 'image/jpeg' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:image:alt', content: config.imageAlt },
    )
  }
  if (product) {
    const canonical = absoluteUrl('/products/' + product.slug, config)
    const description = head.meta.find((tag) => tag.name === 'description')?.content
    head.scripts.push({
      type: 'application/ld+json',
      children: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        category: product.category,
        url: canonical,
        image: absoluteUrl(product.image, config),
        description,
        brand: { '@type': 'Brand', name: config.siteName },
        manufacturer: { '@id': organizationId },
      }),
    })
    head.scripts.push({
      type: 'application/ld+json',
      children: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/', config) },
          { '@type': 'ListItem', position: 2, name: product.name, item: canonical },
        ],
      }),
    })
  }
}

export function storefrontSitemap() {
  // The platform helper uses today's date. We have no per-page modification dates.
  return sitemapXml([...appPagePaths(), ...productPaths]).replace(/^    <lastmod>[^\n]*<\/lastmod>\n/gm, '')
}

export function storefrontLlmsTxt() {
  const catalogue = products.map((item) => ({
    ...productPage(item, '/products/' + item.slug),
    summary: item.label
      ? item.label.ingredients + ' Contains wheat. See the product page for cooking instructions and the current pack label.'
      : 'Rice pasta. Contact Vadakkuraan Foods for the current pack label, ingredients and cooking directions.',
  }))
  const entries = [{ ...seoConfig.pages.find((entry) => entry.path === faqPage.path), ...faqPage }, ...catalogue]
  const customPaths = new Set(entries.map((page) => page.path))
  const paths = [...new Set([...appPagePaths(), ...entries.map((page) => page.path)])]
  const pages = [...entries, ...seoConfig.pages.filter((page) => !customPaths.has(page.path))]
  const faq = [...new Map([...seoConfig.faq, ...faqPage.faq].map((entry) => [entry.q, entry])).values()]
  const notes = [
    seoConfig.llms.notes,
    '## Business and ordering',
    `${registeredCompany.name} makes traditional rice and millet noodles, semiya and pasta in Thanjavur, Tamil Nadu. Its name comes from Vadakkur, where its registered office is located.`,
    `For current prices, stock, delivery and wholesale terms, contact Vadakkuraan Foods at ${contact.phone} or ${contact.email}. The website accepts enquiries; the team confirms orders directly.`,
  ].filter(Boolean).join('\n\n')
  return llmsTxt(paths, { ...seoConfig, pages, faq, llms: { ...seoConfig.llms, notes } })
}
