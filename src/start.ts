import { createMiddleware, createStart } from '@tanstack/react-start'
import { seoConfig } from '@/lib/monstarx/seo'
import { storefrontLlmsTxt, storefrontSitemap } from '@/lib/storefront-seo'

const legacyHostnames = new Set(['vadakkuraan-foods.monstarx.app', 'www.vadakkuraanfoods.com'])

const storefrontRequests = createMiddleware().server(async ({ request, next }) => {
  const url = new URL(request.url)
  const head = request.method === 'HEAD'
  const publicRead = request.method === 'GET' || head

  if (publicRead && seoConfig.siteUrl && !url.pathname.startsWith('/api/')) {
    const destination = new URL(seoConfig.siteUrl)
    const isHttp = url.protocol === 'http:' || request.headers.get('x-forwarded-proto') === 'http'
    const oldHost = url.hostname !== destination.hostname && legacyHostnames.has(url.hostname)
    if (oldHost || (url.hostname === destination.hostname && destination.protocol === 'https:' && isHttp)) {
      destination.pathname = url.pathname
      destination.search = url.search
      return Response.redirect(destination, 308)
    }
  }

  if (publicRead && url.pathname === '/sitemap.xml' && seoConfig.sitemap.enabled && seoConfig.indexable) {
    return new Response(head ? null : storefrontSitemap(), {
      headers: {
        'content-type': 'application/xml; charset=utf-8',
        'cache-control': 'public, max-age=300',
      },
    })
  }

  if (publicRead && url.pathname === '/llms.txt' && seoConfig.llms.enabled) {
    return new Response(head ? null : storefrontLlmsTxt(), {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'public, max-age=300',
      },
    })
  }

  const result = await next()
  if (result.response.status === 404) result.response.headers.set('X-Robots-Tag', 'noindex')
  return result
})

export const startInstance = createStart(() => ({
  requestMiddleware: [storefrontRequests],
}))
