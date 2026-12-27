import { createFileRoute } from '@tanstack/react-router'
import { seoConfig } from '@/lib/monstarx/seo'
import { storefrontLlmsTxt } from '@/lib/storefront-seo'

/**
 * GET /llms.txt — the app explained to AI answer engines (ChatGPT, Claude, Perplexity, Google's AI answers) in
 * plain markdown, combining the MonstarX SEO/GEO settings with the storefront catalogue.
 */
export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: () => {
        if (!seoConfig.llms.enabled) return new Response('Not found', { status: 404 })
        return new Response(storefrontLlmsTxt(), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300' } })
      },
    },
  },
})
