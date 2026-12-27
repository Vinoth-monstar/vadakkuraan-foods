import { createMiddleware, createStart } from '@tanstack/react-start'
import { seoConfig } from '@/lib/monstarx/seo'
import { storefrontLlmsTxt } from '@/lib/storefront-seo'

const catalogueDiscovery = createMiddleware().server(async ({ request, next }) => {
  if (
    request.method !== 'GET' ||
    new URL(request.url).pathname !== '/llms.txt' ||
    !seoConfig.llms.enabled
  ) {
    return next()
  }

  return new Response(storefrontLlmsTxt(), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  })
})

export const startInstance = createStart(() => ({
  requestMiddleware: [catalogueDiscovery],
}))
