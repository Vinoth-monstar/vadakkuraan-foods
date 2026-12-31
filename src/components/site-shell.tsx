import { mediaUrl } from '@/lib/storefront-assets'
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Menu, Wheat, X } from 'lucide-react'
import { business, registeredCompany } from '@/lib/business'
import { contact } from '@/lib/catalogue'
import { useOrders } from './ordering-guide'

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const { show, count } = useOrders()
  const close = () => setOpen(false)
  return (
    <header
      id="top"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
      className="site-header"
    >
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="page-width top-bar">
        <Link to="/" className="brand" onClick={close} aria-label="Vadakkuraan Foods home">
          <img src={mediaUrl('/brand.png')} alt="Vadakkuraan Foods" width="990" height="395" />
        </Link>
        <nav aria-label="Main navigation" id="navigation" data-open={open} onClick={close}>
          <Link to="/" hash="products">
            Our products
          </Link>
          <Link to="/" hash="grains">
            Our grains
          </Link>
          <Link to="/kitchen">Kitchen</Link>
          <Link to="/" hash="founder">
            Our story
          </Link>
          <button onClick={() => show('trade')}>Wholesale</button>
        </nav>
        <div className="header-actions">
          <button
            className="button-dark"
            onClick={() => {
              close()
              show()
            }}
          >
            Order enquiry {count ? <span className="count">{count}</span> : <ArrowUpRight size={19} />}
          </button>
          <button
            className="menu"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="navigation"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

export function OrderSection() {
  const { show } = useOrders()
  return (
    <section className="trade-section" id="wholesale">
      <div className="page-width">
        <div>
          <p className="eyebrow">
            <Wheat size={19} />
            Wholesale
          </p>
          <h2 className="display">
            Stock Vadakkuraan <em>on your shelves.</em>
          </h2>
        </div>
        <div>
          <p>
            Explore all 18 varieties for your shop, restaurant or distribution network. Ask our Thanjavur team
            for samples, case sizes and trade prices.
          </p>
          <button className="button-dark" onClick={() => show('trade')}>
            Make a wholesale enquiry <ArrowUpRight size={18} />
          </button>
          <small className="udyam-registration">{registeredCompany.udyamStatement}</small>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  const { show } = useOrders()
  return (
    <footer id="company-details" className="page-width footer">
      <div className="footer-links">
        <div>
          <Link to="/" className="brand">
            <img width="990" height="395" src={mediaUrl('/brand.png')} alt="Vadakkuraan Foods" />
          </Link>
          <div className="registered-office">
            <strong>{registeredCompany.name}</strong>
            <p>CIN {registeredCompany.cin}</p>
            <address>
              <strong>Registered office</strong>
              {registeredCompany.officeAddress}
            </address>
          </div>
        </div>
        <div>
          <Link to="/" hash="products">
            Our products
          </Link>
          <Link to="/" hash="grains">
            Our grains
          </Link>
          <Link to="/kitchen">Kitchen films</Link>
          <Link to="/" hash="mission">
            Mission &amp; vision
          </Link>
        </div>
        <div>
          <Link to="/faq">Product FAQs</Link>
          <button onClick={() => show()}>Order enquiry</button>
          <button onClick={() => show('trade')}>Wholesale</button>
          <a href={business.action} target="_blank" rel="noreferrer">
            Instagram <ArrowUpRight size={15} />
          </a>
        </div>
        <div>
          <strong>Customer queries &amp; grievances</strong>
          <a href={contact.call}>{contact.phone}</a>
          <a href={'mailto:' + contact.email}>{contact.email}</a>
        </div>
      </div>
      <div className="fine-print">
        <span>© {new Date().getFullYear()} Vadakkuraan Foods</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  )
}
