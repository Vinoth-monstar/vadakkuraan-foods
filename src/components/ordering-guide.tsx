import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Check, Copy, Mail, Minus, Phone, Plus, Trash2, X } from 'lucide-react'
import { business, registeredCompany } from '@/lib/business'
import { contact, products, categories } from '@/lib/catalogue'
import { copyText } from '@/lib/monstarx/clipboard'

type Basket = Record<number, number>
type Mode = 'retail' | 'trade'
type Orders = { count: number; show: (mode?: Mode) => void; add: (id: number, units?: number) => void }
const OrderContext = createContext<Orders | null>(null)
const storageKey = 'vadakkuraan.enquiry.v1'

export function useOrders() {
  const orders = useContext(OrderContext)
  if (!orders) throw new Error('Missing OrderProvider')
  return orders
}

function restoreBasket(): Basket {
  const basket: Basket = {}
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || '{}')
    for (const { id } of products) {
      if (Number.isInteger(data[id]) && data[id] > 0 && data[id] <= 99) basket[id] = data[id]
    }
  } catch {
    /* Local storage is optional. */
  }
  return basket
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [basket, setBasket] = useState<Basket>({})
  const [ready, setReady] = useState(false)
  const [mode, setMode] = useState<Mode>('retail')
  const dialog = useRef<HTMLDialogElement>(null)
  const [pin, setPin] = useState('')
  const [note, setNote] = useState('')
  useEffect(() => {
    setBasket(restoreBasket())
    setReady(true)
  }, [])
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(basket))
      } catch {
        /* Private browsing */
      }
    }
  }, [basket, ready])
  function show(view: Mode = 'retail') {
    setMode(view)
    dialog.current?.showModal()
    dialog.current?.scrollTo({ top: 0 })
  }
  function adjust(id: number, delta: number) {
    setBasket((current) => {
      const next = { ...current, [id]: Math.min(99, (current[id] || 0) + delta) }
      if (next[id] <= 0) delete next[id]
      return next
    })
  }
  const close = () => dialog.current?.close()
  const items = products.filter((p) => basket[p.id])
  const count = Object.values(basket).reduce((a, b) => a + b, 0)
  const message = [
    'Vanakkam Vadakkuraan Foods!',
    'Please confirm prices and availability for',
    ...items.map((p) => basket[p.id] + ' × ' + p.name + (p.label?.weight ? ' (' + p.label.weight + ')' : '')),
    pin ? 'Delivery PIN ' + pin : '',
    note.trim(),
    'Please include pack sizes, courier charges and payment details. Thank you!',
  ]
    .filter(Boolean)
    .join('\n')
  const validPin = !pin || /^[1-9]\d{5}$/.test(pin)

  return (
    <OrderContext.Provider
      value={{
        count,
        show,
        add: (id, units = 1) => {
          adjust(id, units)
          show()
        },
      }}
    >
      {children}
      <dialog
        className="order-panel"
        ref={dialog}
        aria-labelledby="order-heading"
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
      >
        <div className="panel-body">
          <div className="panel-top">
            <p className="eyebrow">Vadakkuraan Foods</p>
            <button className="circle" aria-label="Close enquiry" onClick={close}>
              <X />
            </button>
          </div>
          <h2 className="display" id="order-heading">
            {mode === 'retail' ? 'Order enquiry' : 'Wholesale enquiry'}
          </h2>
          {mode === 'trade' ? (
            <TradeEnquiry />
          ) : (
            <>
              {!count ? (
                <div className="empty-list">
                  <img src={products[0].small} alt="" />
                  <h3 className="display">Choose your packs</h3>
                  <p>Add products to your list, then ask us about prices and delivery.</p>
                  <Link to="/" hash="products" onClick={close} className="button-dark">
                    Browse products <ArrowUpRight size={17} />
                  </Link>
                  <a
                    className="text-link"
                    target="_blank"
                    rel="noreferrer"
                    href={contact.whatsapp(
                      'Vanakkam! Please share the current Vadakkuraan Foods range and prices.',
                    )}
                  >
                    Ask for a price list <ArrowUpRight size={16} />
                  </a>
                </div>
              ) : (
                <>
                  <p>We’ll confirm current prices, pack sizes and delivery charges before you order.</p>
                  <ul className="basket-items">
                    {items.map((p) => (
                      <li key={p.id}>
                        <img src={p.small} alt="" data-tone={p.info.tone} />
                        <div>
                          <strong>{p.name}</strong>
                          {p.label?.weight && <small>{p.label.weight}</small>}
                          <Quantity
                            label={p.name}
                            value={basket[p.id]}
                            onChange={(delta) => adjust(p.id, delta)}
                          />
                        </div>
                        <button
                          className="remove"
                          aria-label={'Remove ' + p.name}
                          onClick={() => adjust(p.id, -basket[p.id])}
                        >
                          <Trash2 size={17} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button onClick={close} className="text-link">
                    Continue browsing
                  </button>
                  <label>
                    Delivery PIN code <span>(optional)</span>
                    <input
                      type="text"
                      maxLength={6}
                      inputMode="numeric"
                      autoComplete="postal-code"
                      value={pin}
                      aria-invalid={!validPin}
                      placeholder="6-digit PIN"
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    />
                  </label>
                  {!validPin && (
                    <p role="alert">Enter a six-digit PIN beginning with 1–9 or leave it blank.</p>
                  )}
                  <label>
                    Questions for our team <span>(optional)</span>
                    <textarea
                      rows={2}
                      maxLength={400}
                      placeholder="Ingredients, allergens, delivery…"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </label>
                  <DraftActions message={message} valid={validPin} />
                </>
              )}
              <button className="switch-mode" onClick={() => show('trade')}>
                Buying for a business? <u>Wholesale enquiry</u>
              </button>
            </>
          )}
          <div className="panel-contact">
            <a href={contact.call}>
              <Phone size={15} />
              {contact.phone}
            </a>
            <a href={business.action} rel="noreferrer" target="_blank">
              Instagram <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </dialog>
    </OrderContext.Provider>
  )
}

export function Quantity({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (delta: number) => void
}) {
  return (
    <div className="quantity">
      <button disabled={value <= 1} aria-label={'Decrease ' + label} onClick={() => onChange(-1)}>
        <Minus size={15} />
      </button>
      <output aria-label={'Quantity of ' + label}>{value}</output>
      <button disabled={value >= 99} aria-label={'Increase ' + label} onClick={() => onChange(1)}>
        <Plus size={15} />
      </button>
    </div>
  )
}

function TradeEnquiry() {
  const [type, setType] = useState('Retailer')
  const [city, setCity] = useState('')
  const [volume, setVolume] = useState('')
  const [interests, setInterests] = useState<string[]>([])
  const [request, setRequest] = useState('Trade price list')
  const draft = [
    'Vanakkam Vadakkuraan Foods! I have a wholesale enquiry.',
    type + (city.trim() ? ' in ' + city.trim() : ''),
    'Interested in ' + (interests.length ? interests.join(', ') : 'the full range'),
    volume.trim() ? 'Monthly volume · ' + volume.trim() : '',
    'Request · ' + request,
    'Please share case sizes, minimum quantities and delivery coverage. Thank you!',
  ]
    .filter(Boolean)
    .join('\n')
  return (
    <>
      <p>Tell us what you’d like to stock. We’ll confirm case sizes, delivery coverage and trade terms.</p>
      <small className="udyam-registration">{registeredCompany.udyamStatement}</small>
      <label>
        Business type
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {['Retailer', 'Distributor', 'Restaurant or café', 'Institution', 'Other business'].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        City
        <input
          autoComplete="address-level2"
          maxLength={80}
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Your city or town"
        />
      </label>
      <fieldset>
        <legend>Products of interest</legend>
        <div className="interests">
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={interests.includes(c)}
              onClick={() =>
                setInterests(interests.includes(c) ? interests.filter((i) => i !== c) : [...interests, c])
              }
            >
              {c}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        Estimated monthly volume
        <input
          placeholder="Packs or cases per month"
          maxLength={100}
          value={volume}
          onChange={(e) => setVolume(e.target.value)}
        />
      </label>
      <label>
        What would you like?
        <select value={request} onChange={(e) => setRequest(e.target.value)}>
          <option>Trade price list</option>
          <option>Samples</option>
          <option>Trade price list and samples</option>
        </select>
      </label>
      <DraftActions message={draft} trade />
    </>
  )
}

function DraftActions({
  message,
  valid = true,
  trade = false,
}: {
  message: string
  valid?: boolean
  trade?: boolean
}) {
  const [copy, setCopy] = useState<'done' | 'failed' | null>(null)
  useEffect(() => setCopy(null), [message])
  return (
    <div className="draft-actions">
      <a
        className="button-dark"
        aria-disabled={!valid}
        target="_blank"
        rel="noreferrer"
        href={valid ? contact.whatsapp(message) : undefined}
      >
        Review in WhatsApp <ArrowUpRight size={18} />
      </a>
      <p>You can edit your message before sending.</p>
      {trade ? (
        <a
          className="text-link"
          href={
            'mailto:' + contact.email + '?subject=Wholesale%20enquiry&body=' + encodeURIComponent(message)
          }
        >
          <Mail size={15} /> Create email draft
        </a>
      ) : (
        <button
          className="text-link"
          disabled={!valid}
          onClick={async () => {
            try {
              await copyText(message)
              setCopy('done')
            } catch {
              setCopy('failed')
            }
          }}
        >
          {copy === 'done' ? (
            <>
              <Check size={15} /> Enquiry copied
            </>
          ) : (
            <>
              <Copy size={15} /> Copy for Instagram
            </>
          )}
        </button>
      )}
      {copy === 'failed' && (
        <textarea
          aria-label="Copy your enquiry"
          readOnly
          value={message}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  )
}
