import { mediaUrl } from '@/lib/storefront-assets'
export const categories = ['Noodles', 'Semiya', 'Pasta'] as const
export type Category = (typeof categories)[number]
const tamilCategory = { Noodles: 'நூடுல்ஸ்', Semiya: 'சேமியா', Pasta: 'பாஸ்தா' }

export const grains = {
  Poongar: { ta: 'பூங்கார்', family: 'Rice', name: 'Poongar rice', tone: 'rose' },
  Kambu: { ta: 'கம்பு', family: 'Millet', name: 'Pearl millet', tone: 'gold' },
  'Thuyamalli Murungai': {
    ta: 'தூயமல்லி முருங்கை',
    family: 'Rice',
    name: 'Thuyamalli rice with moringa',
    tone: 'sage',
  },
  Rathasali: { ta: 'இரத்தசாலி', family: 'Rice', name: 'Rathasali rice', tone: 'clay' },
  Kuthiraivali: { ta: 'குதிரைவாலி', family: 'Millet', name: 'Barnyard millet', tone: 'oat' },
  'Karuppu Kavuni': { ta: 'கருப்பு கவுனி', family: 'Rice', name: 'Black rice', tone: 'plum' },
  Kullakar: { ta: 'குள்ளகார்', family: 'Rice', name: 'Kullakar rice', tone: 'rose' },
  Varagu: { ta: 'வரகு', family: 'Millet', name: 'Kodo millet', tone: 'gold' },
  Ragi: { ta: 'ராகி', family: 'Millet', name: 'Finger millet', tone: 'clay' },
} as const
export type Grain = keyof typeof grains
export const grainNames = Object.keys(grains) as Grain[]

type Label = { weight?: string; ingredients: string; instructions: string[] }
export const noodleInstructions = [
  'For 100 g of noodles, bring 500 ml of water to a rolling boil. Add salt to taste and a teaspoon of cooking oil.',
  'Cook the noodles for 5 minutes. Drain and rinse under cold water.',
  'Sauté chopped onion, tomato and your choice of vegetables. Stir in the enclosed masala, then toss with the cooked noodles.',
]

export const semiyaInstructions = [
  'Soak 150 g of semiya in salted water for 2 minutes. Drain well and steam for 5–7 minutes.',
  'For upma, temper mustard seeds, black gram and bengal gram in oil with onion, green chilli and curry leaves. Add salt, toss with the steamed semiya and sauté for 2–3 minutes.',
  'For sweet semiya, toss the steamed semiya with grated coconut, sugar or country sugar, and a pinch of cardamom.',
]

const noodleLabel = (grainIngredients: string, weight?: string): Label => ({
  weight,
  ingredients: grainIngredients + ', wheat flour, guar gum and water.',
  instructions: noodleInstructions,
})

const semiyaLabel = (grainIngredients: string, weight?: string): Label => ({
  weight,
  ingredients: grainIngredients + ', wheat flour, guar gum and water.',
  instructions: semiyaInstructions,
})

// Only transcribe weights, directions and ingredients for packs with matching back labels.
const labels: Partial<Record<number, Label>> = {
  1: noodleLabel('Rathasali flour'),
  3: noodleLabel('Black rice flour', '100 g'),
  5: noodleLabel('Thooyamalli rice flour, moringa leaf powder'),
  7: noodleLabel('Kullakar rice flour', '100 g'),
  15: noodleLabel('Poongar rice flour'),
  17: noodleLabel('Barnyard millet flour', '100 g'),
  27: noodleLabel('Kodo millet flour'),
  29: semiyaLabel('Finger millet flour (ragi)', '150 g'),
  31: semiyaLabel('Thooyamalli rice flour, moringa leaf powder', '150 g'),
  33: semiyaLabel('Rathasali rice flour'),
  35: semiyaLabel('Kodo millet flour', '150 g'),
  37: semiyaLabel('Poongar rice flour', '150 g'),
  46: semiyaLabel('Kullakar rice flour'),
  48: semiyaLabel('Barnyard millet flour', '150 g'),
  50: semiyaLabel('Black rice flour', '150 g'),
  52: semiyaLabel('Pearl millet flour', '150 g'),
}

function pack<Id extends number>(id: Id, grain: Grain, category: Category, serving: string) {
  const info = grains[grain]
  const name = grain + (id === 15 ? ' Rice ' : ' ') + category
  const tamil = info.ta + ' ' + tamilCategory[category]
  const slug = name.toLowerCase().replaceAll(' ', '-')
  const aliases = [
    grain,
    category,
    name,
    tamil,
    info.name,
    info.family,
    category === 'Semiya' ? 'vermicelli' : '',
    grain === 'Thuyamalli Murungai' ? 'thooyamalli drumstick' : '',
  ]
  return {
    id,
    grain,
    category,
    name,
    tamil,
    slug,
    serving,
    info,
    label: labels[id],
    image: mediaUrl('/products/' + id + '.webp'),
    small: mediaUrl('/products/' + id + '-small.webp'),
    keywords: aliases.join(' ').toLowerCase().normalize(),
  }
}

export type Product = ReturnType<typeof pack>

export const featured = [
  pack(15, 'Poongar', 'Noodles', 'Try a quick toss with curry leaves and crisp vegetables.'),
  pack(3, 'Karuppu Kavuni', 'Noodles', 'Add colourful peppers, sliced cabbage and a splash of lime.'),
  pack(60, 'Thuyamalli Murungai', 'Pasta', 'Pair these spirals with tomato, garlic and fresh herbs.'),
] as const

// The first row doubles as the landing positions for the three featured packs.
export const products = [
  ...featured,
  pack(1, 'Rathasali', 'Noodles', 'Toss with ribbons of carrot, beans and toasted sesame.'),
  pack(17, 'Kuthiraivali', 'Noodles', 'Finish with spring onions, pepper and a little sesame oil.'),
  pack(52, 'Kambu', 'Semiya', 'Brighten breakfast with mustard seeds and a squeeze of lime.'),
  pack(5, 'Thuyamalli Murungai', 'Noodles', 'Top with garlic, green peas and roasted peanuts.'),
  pack(7, 'Kullakar', 'Noodles', 'Serve with sautéed mushrooms, ginger and black pepper.'),
  pack(27, 'Varagu', 'Noodles', 'Toss with crunchy beans and a fresh coconut garnish.'),
  pack(33, 'Rathasali', 'Semiya', 'Fold in roasted cashews and a tempering of curry leaves.'),
  pack(37, 'Poongar', 'Semiya', 'Serve with grated coconut and a pinch of cardamom.'),
  pack(35, 'Varagu', 'Semiya', 'Add mustard seeds, ginger and diced carrots for a quick upma.'),
  pack(29, 'Ragi', 'Semiya', 'Pair with a little jaggery and freshly grated coconut.'),
  pack(31, 'Thuyamalli Murungai', 'Semiya', 'Try with green peas, curry leaves and fresh coriander.'),
  pack(46, 'Kullakar', 'Semiya', 'Stir through caramelised shallots and a squeeze of lemon.'),
  pack(50, 'Karuppu Kavuni', 'Semiya', 'Pair with sweet coconut milk and crushed cardamom.'),
  pack(48, 'Kuthiraivali', 'Semiya', 'Serve with a mustard seed tempering and coconut chutney.'),
  pack(62, 'Poongar', 'Pasta', 'Spoon over a warm sauce of roasted tomatoes and peppers.'),
]
export const contact = {
  phone: '+91 90477 89345',
  call: 'tel:+919047789345',
  email: 'vadakkuraanfoods@gmail.com',
  whatsapp: (text: string) => 'https://wa.me/919047789345?text=' + encodeURIComponent(text),
}
