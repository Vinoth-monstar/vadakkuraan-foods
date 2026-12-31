import type { ReactNode } from 'react'
import { HeadContent, Outlet, Scripts, createRootRoute, Link, useRouterState } from '@tanstack/react-router'
import { seoConfig, seoHead } from '@/lib/monstarx/seo'
import { addStorefrontHeadDetails, storefrontConfig } from '@/lib/storefront-seo'
import { SiteHeader, SiteFooter } from '@/components/site-shell'
import { OrderProvider } from '@/components/ordering-guide'
import { CatalogueProvider } from '@/components/catalogue-state'
import { fontSheets } from '@/lib/storefront-assets'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: (ctx) => {
    const page = storefrontConfig(ctx)
    const seo = seoHead(ctx, page.config)
    addStorefrontHeadDetails(seo, page)
    return seo
  },
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  const missing = useRouterState({
    select: (state) => state.matches.some((match) => match.status === 'notFound' || match._notFound),
  })
  return (
    <html lang={seoConfig.locale || 'en'}>
      <head>
        {missing ? (
          <>
            <meta charSet="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <meta name="robots" content="noindex, follow" />
            <title>Page not found | Vadakkuraan Foods</title>
          </>
        ) : <HeadContent />}
        {fontSheets.map((href) => <link key={href} rel="stylesheet" href={href} />)}
        <link rel="stylesheet" href={appCss} />
        <link rel="icon" href="/grain.svg" type="image/svg+xml" />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  return (
    <OrderProvider>
      <SiteHeader />
      <CatalogueProvider>
        <Outlet />
      </CatalogueProvider>
      <SiteFooter />
    </OrderProvider>
  )
}

function NotFound() {
  return (
    <main id="main" className="page-width py-32 text-center">
      <h1 className="display text-5xl mb-8">We couldn’t find that page.</h1>
      <Link to="/" hash="products" className="button-dark">
        Explore our products
      </Link>
    </main>
  )
}
