import { createFileRoute } from '@tanstack/react-router'
import { FoodExplorer } from '@/components/food-explorer'
import { OrderSection } from '@/components/site-shell'
import { KitchenStory } from '@/components/kitchen-story'
import { MissionStory } from '@/components/mission-story'
import { OrderFaq } from '@/components/order-faq'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Vadakkuraan Foods · Traditional Rice & Millet Noodles, Semiya and Pasta' },
      {
        name: 'description',
        content:
          'Browse 18 varieties of noodles, semiya and pasta made with traditional rice and millets in Thanjavur. Choose your packs and enquire about delivery.',
      },
    ],
  }),
  component: Home,
})

function Home() {
  return (
    <main id="main">
      <FoodExplorer />
      <KitchenStory />
      <MissionStory />
      <OrderFaq />
      <OrderSection />
    </main>
  )
}
