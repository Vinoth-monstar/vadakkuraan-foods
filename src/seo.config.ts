// Search and AI-answer-engine settings for this app, written by MonstarX's SEO/GEO settings.
//
// Change them in Preview → SEO/GEO or through the authorized builder SEO tools, not here: every save replaces this file. The managed helper
// src/lib/monstarx/seo.ts turns them into the <head> of every page, /robots.txt, /sitemap.xml and /llms.txt.

import type { SeoConfig } from '@/lib/monstarx/seo'

export const seo: SeoConfig = {
  "siteUrl": "https://vadakkuraan-foods.monstarx.app",
  "siteName": "Vadakkuraan Foods",
  "defaultTitle": "Vadakkuraan Foods | Millet & Rice Noodles, Semiya and Pasta",
  "titleTemplate": "%s | Vadakkuraan Foods",
  "defaultDescription": "Explore 18 varieties of noodles, semiya and pasta made in Thanjavur with traditional rice and millets. Choose your favourites and enquire on WhatsApp.",
  "keywords": [
    "Vadakkuraan Foods",
    "millet noodles",
    "traditional rice noodles",
    "millet semiya",
    "rice pasta",
    "Kambu Semiya",
    "Poongar Rice Noodles",
    "Thanjavur"
  ],
  "locale": "en-IN",
  "themeColor": "#203f29",
  "image": "https://cdn.jsdelivr.net/gh/Vinoth-monstar/vadakkuraan-foods@c7a13b7e9c66b09099ba991a46b6eb6eb375ce2a/public/social/vadakkuraan-foods.jpg",
  "imageAlt": "Vadakkuraan Foods packs of Poongar Rice Noodles, Kambu Semiya and Thuyamalli Murungai Pasta.",
  "twitterSite": "",
  "twitterCard": "summary_large_image",
  "indexable": true,
  "robots": {
    "mode": "allow",
    "disallow": [],
    "aiCrawlers": "allow",
    "custom": ""
  },
  "sitemap": {
    "enabled": true,
    "exclude": [],
    "extra": [
      "/products/poongar-rice-noodles",
      "/products/kambu-semiya",
      "/products/thuyamalli-murungai-pasta",
      "/products/rathasali-noodles",
      "/products/kuthiraivali-noodles",
      "/products/karuppu-kavuni-noodles",
      "/products/thuyamalli-murungai-noodles",
      "/products/kullakar-noodles",
      "/products/varagu-noodles",
      "/products/rathasali-semiya",
      "/products/poongar-semiya",
      "/products/varagu-semiya",
      "/products/ragi-semiya",
      "/products/thuyamalli-murungai-semiya",
      "/products/kullakar-semiya",
      "/products/karuppu-kavuni-semiya",
      "/products/kuthiraivali-semiya",
      "/products/poongar-pasta"
    ]
  },
  "llms": {
    "enabled": true,
    "summary": "",
    "notes": ""
  },
  "organization": {
    "name": "Vadakkuraan Foods",
    "type": "Organization",
    "logo": null,
    "sameAs": [
      "https://www.instagram.com/vadakkuraanfoods/"
    ],
    "email": "vadakkuraanfoods@gmail.com",
    "phone": "+919047789345",
    "address": "Thanjavur, Tamil Nadu, India"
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
      "title": "Millet & Rice Noodles, Semiya and Pasta",
      "description": "Explore 18 varieties of noodles, semiya and pasta made in Thanjavur with traditional rice and millets. Choose your favourites and enquire on WhatsApp.",
      "summary": "Vadakkuraan Foods makes 18 varieties of noodles, semiya and pasta in Thanjavur, Tamil Nadu, using traditional rice and millets. Customers can select packs and contact the team on WhatsApp to confirm prices, availability and delivery."
    },
    {
      "path": "/faq"
    },
    {
      "path": "/kitchen",
      "title": "Inside Our Kitchen",
      "description": "Watch our Thanjavur team rinse and sift grains, press noodles and serve family favourites in 11 short films from the Vadakkuraan Foods kitchen.",
      "image": "https://cdn.jsdelivr.net/gh/Vinoth-monstar/vadakkuraan-foods@c7a13b7e9c66b09099ba991a46b6eb6eb375ce2a/public/social/kitchen.jpg",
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
    "/faq",
    "/kitchen",
    "/llms.txt",
    "/products/$slug",
    "/robots.txt",
    "/sitemap.xml"
  ]
}

export default seo
