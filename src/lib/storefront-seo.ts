import { products } from './catalogue'
import { seoConfig, type seoHead, type SeoHeadContext } from './monstarx/seo'

// The native workspace syncs text only. Pin the cards to the same GitHub
// revision as the home and kitchen images in the MonstarX sharing settings.
const cards =
  'https://cdn.jsdelivr.net/gh/Vinoth-monstar/vadakkuraan-foods@c7a13b7e9c66b09099ba991a46b6eb6eb375ce2a/public/social/'

export function storefrontConfig(ctx: SeoHeadContext) {
  const match = ctx.matches?.at(-1)
  const path = match?.fullPath || match?.pathname || '/'
  const pathname = match?.pathname?.replace(/\/$/, '')
  const product = products.find((item) => pathname === '/products/' + item.slug)
  let config = seoConfig

  if (product) {
    const bilingual = product.name + ' · ' + product.tamil
    const page = {
      ...seoConfig.pages.find((entry) => entry.path === path),
      path,
      title: seoConfig.titleTemplate.replace('%s', bilingual).length <= 70 ? bilingual : product.name,
      description:
        product.name +
        ' from Thanjavur. ' +
        product.serving +
        ' Ask about pack sizes, prices and delivery on WhatsApp.',
      image: cards + product.slug + '.jpg',
    }
    config = {
      ...seoConfig,
      imageAlt: 'Vadakkuraan Foods ' + product.name + ' pack — ' + product.tamil,
      pages: [page, ...seoConfig.pages.filter((entry) => entry.path !== path)],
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

// Provide dimensions only for the JPEGs produced for this storefront.
export function addCardDetails(
  head: ReturnType<typeof seoHead>,
  { config, product }: ReturnType<typeof storefrontConfig>,
) {
  const type = head.meta.find((tag) => tag.property === 'og:type')
  if (product && type) type.content = 'product'
  const image = head.meta.find((tag) => tag.property === 'og:image')?.content
  if (image?.startsWith(cards)) {
    head.meta.push(
      { property: 'og:image:secure_url', content: image },
      { property: 'og:image:type', content: 'image/jpeg' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:image:alt', content: config.imageAlt },
    )
  }
}
