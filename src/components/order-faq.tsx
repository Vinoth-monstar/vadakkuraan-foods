import { mediaUrl } from '@/lib/storefront-assets'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowUpRight, MessageCircle, Plus } from 'lucide-react'
import { contact, featured } from '@/lib/catalogue'
import { useOrders } from './ordering-guide'

const questions = [
  {
    id: 'buy',
    question: 'How do I place an order?',
    answer:
      'Add the packs you like to your enquiry and check the quantities. Open the WhatsApp draft and send it when you’re ready. We’ll confirm prices, availability and payment details.',
    action: 'Open order enquiry',
    mode: 'retail',
  },
  {
    id: 'delivery',
    question: 'Do you deliver to my area?',
    answer:
      'Share your six-digit PIN code so we can check delivery time and courier charges. If you’re outside India, tell us your city and country and we’ll check what’s possible.',
    action: 'Check delivery on WhatsApp',
    message: 'Vanakkam! Could you confirm delivery availability, timing and courier charges for my location?',
  },
  {
    id: 'allergens',
    question: 'Where can I check for allergens?',
    answer:
      'Check the ingredient and allergen information on the current pack. Some of our products contain wheat. If you have a food allergy, ask us for the latest label before you order.',
    action: 'Request a pack label',
    message:
      'Vanakkam! I’d like to check the ingredients and allergen information. Could you share the latest pack label?',
  },
  {
    id: 'laddus',
    question: 'Can I order laddus too?',
    answer:
      'Yes, we also make rice and millet laddus. Ask us which varieties are available this week and we’ll share the pack sizes and prices.',
    action: 'Ask about laddus',
    message:
      'Vanakkam! Which rice or millet laddus are available this week? Please share the pack sizes and prices.',
  },
  {
    id: 'bulk',
    question: 'Can I buy in bulk for my shop?',
    answer:
      'Tell our Thanjavur team where your shop is and which products you’re interested in. We’ll share wholesale prices, case sizes and delivery options.',
    action: 'Make a wholesale enquiry',
    mode: 'trade',
  },
] as const

function PackParcel() {
  return (
    <div className="faq-parcel" aria-hidden="true">
      <svg viewBox="0 0 460 320" className="parcel-back">
        <defs>
          <linearGradient id="parcel-kraft" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#e4b772" />
            <stop offset="1" stopColor="#926136" />
          </linearGradient>
        </defs>
        <path fill="url(#parcel-kraft)" d="M96 186l30-52h208l30 52-14 105H110Z" />
        <path fill="#b3834e" d="M96 186l-64-26 50-50 44 24Zm268 0 64-26-50-50-44 24Z" />
        <path fill="#e7c182" d="M96 182l-64-22 50-50 44 24Zm268 0 64-22-50-50-44 24Z" />
      </svg>
      <div className="parcel-packs">
        {featured.map((pack) => (
          <img
            key={pack.id}
            src={pack.small}
            width={330}
            height={440}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ))}
      </div>
      <svg viewBox="0 0 460 320" className="parcel-front">
        <defs>
          <linearGradient id="box-surface" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#426342" />
            <stop offset="1" stopColor="#163421" />
          </linearGradient>
          <linearGradient id="box-shadow" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#082713" stopOpacity=".58" />
            <stop offset="1" stopColor="#082713" stopOpacity="0" />
          </linearGradient>
          <clipPath id="carton-front">
            <path d="M96 184h268l-9 111H105Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#carton-front)">
          <path fill="url(#box-surface)" d="M96 184h268v111H96Z" />
          <image
            href="/range/rice.svg"
            x="58"
            y="191"
            width="116"
            height="150"
            opacity=".39"
            transform="rotate(-18 130 250)"
          />
          <image
            href="/range/millet.svg"
            x="281"
            y="196"
            width="116"
            height="153"
            opacity=".39"
            transform="rotate(12 335 235)"
          />
          <path fill="url(#box-shadow)" d="M96 184h268v24H96Z" />
          <path d="M96 185h268M104 292h253" stroke="#d6a96e" strokeWidth="2.5" />
        </g>
      </svg>
      <img
        className="parcel-logo"
        src={mediaUrl('/brand.png')}
        alt=""
        loading="lazy"
        width={990}
        height={395}
      />
    </div>
  )
}

export function OrderFaq() {
  const [open, setOpen] = useState<string | null>('buy')
  const group = useRef<HTMLElement>(null)
  const { show } = useOrders()

  useEffect(() => {
    const section = group.current!
    const parcel = section.querySelector('.faq-parcel')
    const parcelThreshold = 0.6
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          if (entry.target === parcel && entry.intersectionRatio < parcelThreshold) continue
          entry.target.setAttribute('data-entered', '')
          observer.unobserve(entry.target)
        }
      },
      { threshold: [0, parcelThreshold] },
    )
    section.setAttribute('data-animated', '')
    section
      .querySelectorAll('.faq-intro h2, .faq-parcel, .faq-item')
      .forEach((item) => observer.observe(item))
    return () => {
      observer.disconnect()
      section.removeAttribute('data-animated')
    }
  }, [])

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const end = questions.length - 1
    let next: number
    switch (event.key) {
      case 'ArrowDown':
        next = index === end ? 0 : index + 1
        break
      case 'ArrowUp':
        next = index === 0 ? end : index - 1
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = end
        break
      default:
        return
    }
    event.preventDefault()
    group.current?.querySelector<HTMLButtonElement>('#question-' + questions[next].id)?.focus()
  }

  return (
    <section ref={group} className="order-faq page-width" id="faq" aria-labelledby="faq-title">
      <div className="faq-intro">
        <h2 className="display" id="faq-title">
          Before you <em>order.</em>
        </h2>
        <PackParcel />
      </div>
      <div className="faq-list">
        {questions.map((item, i) => {
          const selected = open === item.id
          const buttonId = 'question-' + item.id
          const answerId = 'answer-' + item.id
          return (
            <div className="faq-item" key={item.id} data-open={selected}>
              <h3>
                <button
                  id={buttonId}
                  aria-controls={answerId}
                  aria-expanded={selected}
                  onClick={() => setOpen(selected ? null : item.id)}
                  onKeyDown={(e) => navigate(e, i)}
                >
                  <span className="faq-symbol" aria-hidden="true">
                    <Plus size={20} />
                  </span>
                  <span>{item.question}</span>
                </button>
              </h3>
              <div
                className="faq-answer"
                id={answerId}
                aria-labelledby={buttonId}
                role="region"
                aria-hidden={!selected}
                inert={!selected}
              >
                <div>
                  <p>{item.answer}</p>
                  {'mode' in item ? (
                    <button className="faq-action" onClick={() => show(item.mode)}>
                      {item.action}
                      <ArrowUpRight size={16} />
                    </button>
                  ) : (
                    <a
                      className="faq-action"
                      target="_blank"
                      rel="noreferrer"
                      href={contact.whatsapp(item.message)}
                    >
                      {item.action}
                      <ArrowUpRight size={16} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )
        })}
        <div className="faq-help">
          <p>Still have a question?</p>
          <a
            href={contact.whatsapp('Vanakkam! I have a question about Vadakkuraan Foods.')}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={17} />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
