import { mediaUrl } from '@/lib/storefront-assets'
import { business } from '@/lib/business'

export type KitchenFilm = (typeof business.videos)[number]

// Editorial labels are based on selected captions, not fabricated products.
export function filmInfo(film: KitchenFilm) {
  const text = film.content?.text || film.description
  if (/தயாரிப்பதற்கு|சலிக்கும்/.test(text)) return {
    title: 'Where good semiya begins', category: 'In the making',
    description: 'From grinding to sieving, a closer look at the care behind our semiya.',
  }
  if (/8 வகையான/.test(text)) return {
    title: 'A grain for every kind of day', category: 'Semiya',
    description: 'Meet eight traditional rice and millet semiya varieties. Ask us about the current range.',
  }
  if (/thinai laddu/i.test(text)) return {
    title: 'Thinai laddu', category: 'A sweeter side',
    description: 'A little taste of our traditional-grain sweets.',
  }
  if (/பூங்கார் லட்டு/.test(text)) return {
    title: 'Little ones. Big smiles.', category: 'Family moments',
    description: 'Poongar laddu and Thuyamalli murungai noodles in a Children’s Day greeting.',
  }
  if (/^இரத்தசாலி நூடுல்ஸ்/.test(text)) return {
    title: text.split('#')[0].trim(), category: 'Traditional rice noodles',
    description: 'Get to know our traditional rice noodles, a bowl at a time.',
  }
  if (/moringa/i.test(text)) return {
    title: 'Moringa meets noodles', category: 'Noodles',
    description: 'A closer look at our moringa noodles.',
  }
  if (/millet/i.test(text) && !/semiya/i.test(text)) return {
    title: 'Millet noodles, everyday comfort', category: 'Noodles',
    description: 'Traditional grains in a familiar family favourite.',
  }
  if (/semiya/i.test(text)) return {
    title: /snacks/i.test(text) ? 'Semiya for everyday meals' : 'Noodles & semiya', category: 'From our kitchen',
    description: 'Explore a little more of the Vadakkuraan kitchen.',
  }
  return {
    title: 'A moment from our kitchen', category: 'Kitchen moments',
    description: 'A glimpse into the world of Vadakkuraan Foods.',
  }
}

// The homepage uses short silent cuts. Each opens its complete original in the player.
export const kitchenChapters = [
  { id: 'video10', clip: 'rinse', title: 'Rinsing the grains', duration: '0:21' },
  { id: 'video4', clip: 'sift', title: 'Grinding & sifting', duration: '0:10' },
  { id: 'video3', clip: 'press', title: 'Pressing the strands', duration: '0:16' },
  { id: 'video8', clip: 'serve', title: 'Rathasali noodles', duration: '0:10' },
].map((chapter) => {
  const original = business.videos.find((film) => film.id === chapter.id)!
  const path = mediaUrl('/videos/kitchen/' + chapter.clip)
  return { ...chapter, original, preview: path + '.mp4', poster: path + '.webp' }
})
