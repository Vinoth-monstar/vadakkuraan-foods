import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowUpRight, Plus } from 'lucide-react'
import { FaqAction } from '@/components/order-faq'
import { categories, products } from '@/lib/catalogue'
import { faqTopics } from '@/lib/storefront-faq'

export const Route = createFileRoute('/faq')({
  component: FaqPage,
})

function FaqPage() {
  return (
    <main id="main" className="page-width faq-guide">
      <header className="faq-guide-header">
        <h1 className="display">Frequently asked <em>questions</em></h1>
        <p>
          Find cooking instructions, ingredients and ordering details for Vadakkuraan Foods noodles, semiya and pasta.
        </p>
      </header>
      <div className="faq-guide-layout">
        <nav className="faq-guide-nav" aria-label="FAQ topics">
          {faqTopics.map((topic) => <a key={topic.id} href={'#' + topic.id}>{topic.title}</a>)}
          <a href="#product-guide">FAQs by product</a>
        </nav>
        <div>
          {faqTopics.map((topic) => (
            <section className="faq-guide-section" key={topic.id} id={topic.id} aria-labelledby={topic.id + '-title'}>
              <h2 className="display" id={topic.id + '-title'}>{topic.title}</h2>
              {topic.questions.map((item) => (
                <details className="faq-guide-question" key={item.id} id={item.id}>
                  <summary>
                    <span>{item.question}</span> <Plus size={20} aria-hidden="true" />
                  </summary>
                  <div className="faq-guide-answer">
                    <p>{item.answer}</p>
                    <FaqAction action={item.action} />
                  </div>
                </details>
              ))}
            </section>
          ))}
          <section className="faq-guide-section" id="product-guide" aria-labelledby="product-guide-title">
            <h2 className="display" id="product-guide-title">FAQs by product</h2>
            <div className="faq-product-list">
              {categories.map((category) => (
                <div key={category}>
                  <h3>{category}</h3>
                  <ul>
                    {products.filter((item) => item.category === category).map((item) => (
                      <li key={item.id}>
                        <Link to="/products/$slug" params={{ slug: item.slug }} hash="product-questions">
                          {item.name} <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
