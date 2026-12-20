// Search and AI-answer-engine settings for this app, written by MonstarX's SEO/GEO settings.
//
// Change them in Preview → SEO/GEO or through the authorized builder SEO tools, not here: every save replaces this file. The managed helper
// src/lib/monstarx/seo.ts turns them into the <head> of every page, /robots.txt, /sitemap.xml and /llms.txt.

import type { SeoConfig } from '@/lib/monstarx/seo'

export const seo: SeoConfig = {
  "siteUrl": "",
  "siteName": "vadakkuraanfoods",
  "defaultTitle": "Vadakkuraan Foods — Old grains. New favourites.",
  "titleTemplate": "%s · vadakkuraanfoods",
  "defaultDescription": "Discover homemade millet noodles, traditional rice semiya and laddu from Vadakkuraan Foods. Contact us for current varieties, prices and courier details.",
  "keywords": [],
  "locale": "en",
  "themeColor": "",
  "image": null,
  "imageAlt": "",
  "twitterSite": "",
  "twitterCard": "summary_large_image",
  "indexable": false,
  "robots": {
    "mode": "allow",
    "disallow": [],
    "aiCrawlers": "allow",
    "custom": ""
  },
  "sitemap": {
    "enabled": true,
    "exclude": [],
    "extra": []
  },
  "llms": {
    "enabled": true,
    "summary": "",
    "notes": ""
  },
  "organization": {
    "name": "vadakkuraanfoods",
    "type": "Organization",
    "logo": null,
    "sameAs": [],
    "email": "",
    "phone": "",
    "address": ""
  },
  "verification": {
    "google": "",
    "bing": "",
    "yandex": "",
    "pinterest": ""
  },
  "faq": [],
  "pages": [
    {
      "path": "/",
      "title": "Homemade Noodles & Semiya",
      "description": "Traditional grains for your everyday table. Explore Vadakkuraan Foods’ homemade noodles, semiya and laddu, and get in touch to order.",
      "summary": "Vadakkuraan Foods makes homemade noodles and semiya with millets and traditional rice. Explore the food, watch kitchen films and contact the business through its Instagram profile or published ordering phone number."
    },
    {
      "path": "/kitchen",
      "title": "Kitchen Films & Family Favourites",
      "description": "Watch Vadakkuraan Foods’ kitchen films, explore traditional grains and discover noodles, semiya and laddu. Get in touch for current varieties and prices.",
      "summary": "Explore eleven Vadakkuraan Foods films about noodles, semiya, laddu and family moments. Seven films play on the website; four open on Instagram. Contact the business to confirm current products, prices and courier arrangements."
    },
    {
      "path": "/llms.txt"
    },
    {
      "path": "/products/$slug"
    },
    {
      "path": "/robots.txt"
    },
    {
      "path": "/sitemap.xml"
    }
  ],
  "paths": [
    "/",
    "/kitchen",
    "/llms.txt",
    "/products/$slug",
    "/robots.txt",
    "/sitemap.xml"
  ],
  "privatePaths": [
    "/"
  ]
}

export default seo
