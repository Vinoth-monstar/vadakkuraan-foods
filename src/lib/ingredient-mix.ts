import { featured } from './catalogue'

// Both renderers use the same product-specific mix, including the first
// frame before WebGL loads. Repeating a shape increases its share of the orbit.
const mixes = {
  15: {
    name: 'Poongar red rice',
    shapes: ['noodles', 'redRice', 'redRice', 'redRice', 'redRice', 'redRice'],
  },
  52: {
    name: 'Pearl millet',
    shapes: ['milletEar', 'millet', 'semiya', 'millet', 'millet', 'millet', 'semiya', 'millet', 'millet'],
  },
  60: {
    name: 'Rice & moringa',
    shapes: ['moringa', 'whiteRice', 'fusilli', 'whiteRice', 'whiteRice', 'fusilli', 'whiteRice'],
  },
} as const

export type Ingredient = (typeof mixes)[keyof typeof mixes]['shapes'][number]
export const ingredientMix = featured.map((pack) => mixes[pack.id as keyof typeof mixes])
export function shapeAt(product: number, position: number): Ingredient {
  const shapes = ingredientMix[product].shapes
  return shapes[position % shapes.length]
}
