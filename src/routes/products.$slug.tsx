import { mediaUrl } from '@/lib/storefront-assets'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import { ArrowLeft, ArrowUpRight, Plus, Wheat } from 'lucide-react'
import { products, contact } from '@/lib/catalogue'
import type { Product } from '@/lib/catalogue'
import { Quantity, useOrders } from '@/components/ordering-guide'
import { ProductCard } from '@/components/food-explorer'

export const Route = createFileRoute('/products/$slug')({
  loader: ({ params }) => {
    const item = products.find((p) => p.slug === params.slug)
    if (!item) throw notFound()
    return item
  },
  component: ProductPage,
})

function ProductPage() {
  const item = Route.useLoaderData()
  return <ProductDetails key={item.id} item={item} />
}

function ProductDetails({ item }: { item: Product }) {
  const { add } = useOrders()
  const [quantity, setQuantity] = useState(1)
  const [view, setView] = useState<'pack' | 'art' | 'back'>('pack')
  const related = products
    .filter((p) => p.id !== item.id && (p.grain === item.grain || p.category === item.category))
    .sort((a, b) => Number(b.grain === item.grain) - Number(a.grain === item.grain))
    .slice(0, 3)
  const label = item.label
  const labelImage = mediaUrl('/products/' + item.id + (view === 'art' ? '-label.webp' : '-back.jpeg'))
  const question =
    'Vanakkam! Could you send the latest pack label, ingredients, allergens and cooking instructions for ' +
    item.name +
    '?'
  return (
    <main id="main" className="page-width detail-page">
      <Link className="back-link" to="/" hash="products">
        <ArrowLeft size={17} /> Back to products
      </Link>
      <div className="details-grid" data-tone={item.info.tone}>
        <div>
          <div className="detail-photo">
            {view !== 'pack' ? (
              <a href={labelImage} target="_blank" rel="noreferrer" aria-label="Open full size label">
                <img src={labelImage} alt={item.name + (view === 'art' ? ' front artwork' : ' back label')} />
              </a>
            ) : (
              <img src={item.image} fetchPriority="high" alt={item.name + ' packaging'} />
            )}
          </div>
          <div className="label-views">
            <button aria-pressed={view === 'pack'} onClick={() => setView('pack')}>
              Pouch
            </button>
            <button aria-pressed={view === 'art'} onClick={() => setView('art')}>
              Front label
            </button>
            {label && (
              <button aria-pressed={view === 'back'} onClick={() => setView('back')}>
                Back label
              </button>
            )}
          </div>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">
            <Wheat size={20} />
            {item.info.name}
          </p>
          <h1 className="display">{item.name}</h1>
          <p lang="ta">{item.tamil}</p>
          <p>{item.serving}</p>
          {label?.weight && (
            <p className="label-notice">
              {label.weight} per pack <span>Contains wheat</span>
            </p>
          )}
          <div className="add-row">
            <Quantity label={item.name} value={quantity} onChange={(d) => setQuantity((n) => n + d)} />
            <button className="button-dark" onClick={() => add(item.id, quantity)}>
              Add to enquiry <Plus size={18} />
            </button>
          </div>
          <p className="detail-note">We’ll confirm prices, availability and courier charges with you.</p>
          <section className="product-questions" id="product-questions" aria-labelledby="product-questions-title">
            <h2 id="product-questions-title">Product questions</h2>
            {label ? (
              <>
                <details open>
                  <summary>
                    <span>What are the ingredients in {item.name}?</span> <Plus aria-hidden="true" />
                  </summary>
                  <p>
                    {label.ingredients} <strong>Contains wheat.</strong> Read the current pack for complete
                    allergen information{item.category === 'Noodles' ? ', including the enclosed masala' : ''}.
                  </p>
                </details>
                <details>
                  <summary>
                    <span>How do I cook {item.name}?</span> <Plus aria-hidden="true" />
                  </summary>
                  <ol>
                    {label.instructions.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ol>
                </details>
              </>
            ) : (
              <>
                <details open>
                  <summary>
                    <span>Which grain is featured in {item.name}?</span> <Plus aria-hidden="true" />
                  </summary>
                  <p>This pasta features {item.info.name}.</p>
                </details>
                <details open>
                  <summary>
                    <span>Where can I check the ingredients and cooking directions?</span> <Plus aria-hidden="true" />
                  </summary>
                  <p>
                    Ask us for the current pack label to confirm ingredients, allergens, pack weight and cooking directions.
                    {' '}
                    <a className="text-link" href={contact.whatsapp(question)} target="_blank" rel="noreferrer">
                      Request the pack label <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </p>
                </details>
              </>
            )}
            <Link to="/faq" className="text-link">See all product FAQs <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </section>
        </div>
      </div>
      <section className="related">
        <h2 className="display">You may also like</h2>
        <div className="product-grid">
          {related.map((p) => (
            <ProductCard key={p.id} item={p} />
          ))}
        </div>
      </section>
    </main>
  )
}
