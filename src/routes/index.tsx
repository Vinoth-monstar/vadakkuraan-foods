import { createFileRoute } from '@tanstack/react-router'
import { FoodExplorer } from '@/components/food-explorer'
import { OrderSection } from '@/components/site-shell'
import { KitchenStory } from '@/components/kitchen-story'
import { MissionStory } from '@/components/mission-story'
import { OrderFaq } from '@/components/order-faq'

export const Route = createFileRoute('/')({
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
