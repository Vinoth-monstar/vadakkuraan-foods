import { noodleInstructions, products, semiyaInstructions } from './catalogue'
import type { SeoPageConfig } from './monstarx/seo'

export type StorefrontQuestion = {
  id: string
  question: string
  answer: string
  action?: { label: string } & (
    | { enquiry: 'retail' | 'trade' }
    | { message: string }
    | { product: string }
  )
}

const questions = {
  noodles: {
    id: 'noodles',
    question: 'How do I cook Vadakkuraan Foods noodles?',
    answer: noodleInstructions.join(' '),
    action: { label: 'See Poongar Rice Noodles', product: 'poongar-rice-noodles' },
  },
  semiya: {
    id: 'semiya',
    question: 'How do I cook Vadakkuraan Foods semiya?',
    answer: semiyaInstructions.join(' '),
    action: { label: 'See Kambu Semiya', product: 'kambu-semiya' },
  },
  pasta: {
    id: 'pasta',
    question: 'How do I cook Poongar Pasta and Thuyamalli Murungai Pasta?',
    answer:
      'Use the directions on the current pasta pack. If you are choosing between Poongar Pasta and Thuyamalli Murungai Pasta, send us the product name and ask for the current pack label and cooking directions.',
    action: {
      label: 'Ask for pasta directions',
      message: 'Vanakkam! Could you share the current pasta pack label and cooking instructions?',
    },
  },
  range: {
    id: 'range',
    question: 'What products does Vadakkuraan Foods make?',
    answer:
      `Our Thanjavur, Tamil Nadu catalogue has ${products.length} varieties of noodles, semiya (vermicelli) and pasta made with traditional rice varieties and millets. The range includes Poongar Rice Noodles, Kambu Semiya, Poongar Pasta and Thuyamalli Murungai Pasta.`,
  },
  millets: {
    id: 'millets',
    question: 'What are Kambu, Ragi, Varagu and Kuthiraivali?',
    answer:
      'Kambu is pearl millet, Ragi is finger millet, Varagu is kodo millet and Kuthiraivali is barnyard millet. All four are available as semiya. Varagu and Kuthiraivali are also available as noodles.',
  },
  allergens: {
    id: 'allergens',
    question: 'Do Vadakkuraan Foods noodles and semiya contain wheat?',
    answer:
      'Yes. All 16 noodle and semiya labels shown on this site list wheat flour. Select Back label on the product page to read the pack. Check your current pack for the full allergen information, including the masala where supplied. For either pasta, ask us for its latest label.',
    action: {
      label: 'Request a pack label',
      message: 'Vanakkam! Could you share the current ingredient and allergen information for this product?',
    },
  },
  sizes: {
    id: 'pack-sizes',
    question: 'Where can I find ingredients and pack sizes?',
    answer:
      'Open a product page for the ingredients, cooking instructions and readable pack weight where we have one. Choose Back label and tap the photo to read it full size. Ask us to confirm the current weight if it is missing from the page.',
  },
  buy: {
    id: 'buy',
    question: 'How do I order Vadakkuraan Foods products?',
    answer:
      'Select the packs and quantities you want and add them to your enquiry. Open and send the WhatsApp draft. Our team will confirm prices, stock, courier charges and payment details before you order.',
    action: { label: 'Open order enquiry', enquiry: 'retail' },
  },
  delivery: {
    id: 'delivery',
    question: 'Can you deliver to my PIN code in India?',
    answer:
      'Send your six-digit PIN code and the packs you want. Our team will check whether we can deliver and confirm the estimated delivery time and courier charges.',
    action: {
      label: 'Check delivery on WhatsApp',
      message: 'Vanakkam! Could you check delivery availability, timing and courier charges for my PIN code?',
    },
  },
  international: {
    id: 'international',
    question: 'Do you ship outside India?',
    answer:
      'International delivery is confirmed by destination. Tell us your city, country and which packs you want so we can check whether shipping is possible and what it would cost.',
  },
  laddus: {
    id: 'laddus',
    question: 'Can I order traditional rice or millet laddus?',
    answer:
      'We also make traditional rice and millet laddus. Ask which varieties are currently available and we’ll confirm the pack sizes and prices.',
    action: {
      label: 'Ask about laddus',
      message: 'Vanakkam! Which rice or millet laddus are available? Please share the pack sizes and prices.',
    },
  },
  bulk: {
    id: 'bulk',
    question: 'Can retailers and restaurants order in bulk?',
    answer:
      'Yes. Tell our Thanjavur team where your business is and which products and quantities you need. We’ll confirm samples, trade prices, case sizes and delivery options.',
    action: { label: 'Make a wholesale enquiry', enquiry: 'trade' },
  },
} satisfies Record<string, StorefrontQuestion>

export const faqTopics: { id: string; title: string; questions: StorefrontQuestion[] }[] = [
  {
    id: 'cooking',
    title: 'Cooking instructions',
    questions: [questions.noodles, questions.semiya, questions.pasta],
  },
  {
    id: 'ingredients',
    title: 'Products, ingredients and allergens',
    questions: [questions.range, questions.millets, questions.allergens, questions.sizes],
  },
  {
    id: 'ordering',
    title: 'Orders, delivery and wholesale',
    questions: [questions.buy, questions.delivery, questions.international, questions.laddus, questions.bulk],
  },
]

export const homeQuestions: StorefrontQuestion[] = [
  questions.buy,
  questions.noodles,
  questions.semiya,
  questions.allergens,
  questions.delivery,
  questions.bulk,
]

export const faqPage = {
  path: '/faq',
  title: 'Cooking, Ingredients & Ordering FAQs',
  description:
    'Learn how to cook Vadakkuraan Foods noodles and semiya, check ingredients and wheat allergens, and ask about pack sizes, delivery or wholesale.',
  summary:
    'Answers on cooking, ingredients, wheat allergens, pack sizes, ordering and delivery, with links to all 18 product pages.',
  faq: faqTopics.flatMap((topic) => topic.questions.map(({ question, answer }) => ({ q: question, a: answer }))),
} satisfies SeoPageConfig
