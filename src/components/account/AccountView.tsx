'use client'

import Link from 'next/link'
import { useState, useTransition, type CSSProperties, type FormEvent } from 'react'

import { toggleWishlist, updateProfile, type FormState } from '@/app/(frontend)/actions'
import { Avatar } from '@/components/account/Avatar'
import { ArrowIcon, CloseIcon, HeartIcon } from '@/components/icons'
import { Sheet } from '@/components/Sheet'
import type { ShopProduct } from '@/lib/catalog'
import { AVATARS } from '@/lib/avatars'
import { formatMoney } from '@/lib/money'

export type AccountTab = 'orders' | 'wishlist' | 'settings'

type OrderStatus = 'placed' | 'packed' | 'shipped' | 'delivered'

export type AccountOrder = {
  id: number
  number: string
  status: OrderStatus
  placedAt: string
  shippedAt: string | null
  deliveredAt: string | null
  subtotal: number
  shipping: number
  total: number
  shipTo: string
  lines: { key: string; title: string; slug: string | null; variant: string; image: string | null; amount: number }[]
}

type Props = {
  initialTab: AccountTab
  profile: { name: string; avatar: string | null; email: string; newsletter: boolean; isAdmin: boolean }
  orders: AccountOrder[]
  wishlist: ShopProduct[]
  currency: string
}

const STATUS_LABEL: Record<OrderStatus, string> = { placed: 'Placed', packed: 'Packed', shipped: 'On its way', delivered: 'Delivered' }
const STEPS: OrderStatus[] = ['placed', 'packed', 'shipped', 'delivered']

const day = (iso: string | null) => (iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)) : '')

const initials = (name: string, email: string) =>
  (name.trim() ? name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]) : [email[0]]).join('').toUpperCase()

export function AccountView({ initialTab, profile, orders, wishlist: initialWishlist, currency }: Props) {
  const [tab, setTab] = useState<AccountTab>(initialTab)
  const [openOrder, setOpenOrder] = useState<AccountOrder | null>(null)
  const [orderVisible, setOrderVisible] = useState(false)
  const [wishlist, setWishlist] = useState(initialWishlist)
  const [name, setName] = useState(profile.name)
  const [newsletter, setNewsletter] = useState(profile.newsletter)
  const [avatar, setAvatar] = useState(profile.avatar)
  const [saveState, setSaveState] = useState<FormState>({ status: 'idle' })
  const [saving, startSaving] = useTransition()
  const [, startRemoving] = useTransition()

  const pick = (next: AccountTab) => {
    setTab(next)
    window.history.replaceState(null, '', next === 'orders' ? '/account' : `/account?tab=${next}`)
  }

  const showOrder = (order: AccountOrder) => {
    setOpenOrder(order)
    setOrderVisible(true)
  }

  const removeSaved = (product: ShopProduct) => {
    setWishlist((items) => items.filter((item) => item.id !== product.id))
    startRemoving(async () => {
      await toggleWishlist(product.id)
    })
  }

  const save = (next: { name: string; newsletter: boolean; avatar: string | null }) => {
    startSaving(async () => setSaveState(await updateProfile(next)))
  }

  const onProfile = (event: FormEvent) => {
    event.preventDefault()
    save({ name, newsletter, avatar })
  }

  const tabs: { id: AccountTab; label: string; count: string }[] = [
    { id: 'orders', label: 'Orders', count: String(orders.length) },
    { id: 'wishlist', label: 'Wishlist', count: String(wishlist.length) },
    { id: 'settings', label: 'Settings', count: '' },
  ]

  const reached = openOrder ? STEPS.indexOf(openOrder.status) : 0
  const stepDate = (step: OrderStatus): string => {
    if (!openOrder) return ''
    if (step === 'placed') return day(openOrder.placedAt)
    if (step === 'shipped') return day(openOrder.shippedAt)
    if (step === 'delivered') return day(openOrder.deliveredAt)
    return STEPS.indexOf(step) <= reached ? 'Done' : ''
  }

  return (
    <div className="page-width account">
      <aside className="account__side">
        <div className="account__who rise">
          <Avatar avatar={avatar} initials={initials(name, profile.email)} />
          <span className="account__ident">
            <span>{name || 'Your account'}</span>
            <span>{profile.email}</span>
          </span>
        </div>
        <nav aria-label="Account" className="account__tabs">
          {tabs.map((item) => (
            <button key={item.id} type="button" aria-current={tab === item.id ? 'page' : undefined} onClick={() => pick(item.id)}>
              <span>{item.label}</span>
              <span className="account__count">{item.count}</span>
            </button>
          ))}
          {profile.isAdmin ? (
            <a href="/build/start" target="_blank" rel="noopener" className="account__build">
              Build mode
            </a>
          ) : null}
        </nav>
        <Link href="/sign-out" className="link-button account__signout">
          Sign out
        </Link>
      </aside>

      <section className="account__main" aria-live="polite">
        {tab === 'orders' ? (
          <div className="account__panel" key="orders">
            <div className="account__head">
              <h1 className="display">Orders</h1>
              <span>
                {orders.length} {orders.length === 1 ? 'order' : 'orders'}
              </span>
            </div>
            {orders.length ? (
              <ul className="order-list">
                {orders.map((order, index) => (
                  <li key={order.id} style={{ '--i': index } as CSSProperties}>
                    <button type="button" className="order-row" aria-haspopup="dialog" onClick={() => showOrder(order)}>
                      <span className="order-row__thumbs">
                        {order.lines.slice(0, 3).map((line) =>
                          line.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
                            <img key={line.key} src={line.image} alt="" />
                          ) : null,
                        )}
                      </span>
                      <span className="order-row__text">
                        <span>Order {order.number}</span>
                        <span>
                          {day(order.placedAt)} · {order.lines.length} {order.lines.length === 1 ? 'item' : 'items'}
                        </span>
                      </span>
                      <span className="status-chip" data-status={order.status}>
                        {STATUS_LABEL[order.status]}
                      </span>
                      <span className="order-row__total">{formatMoney(order.total, currency)}</span>
                      <span className="order-row__arrow" aria-hidden>
                        <ArrowIcon size={18} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="account__empty">
                <p>No orders yet.</p>
                <Link href="/shop">Browse the shop</Link>
              </div>
            )}
          </div>
        ) : null}

        {tab === 'wishlist' ? (
          <div className="account__panel" key="wishlist">
            <div className="account__head">
              <h1 className="display">Wishlist</h1>
              <span>{wishlist.length} saved</span>
            </div>
            {wishlist.length ? (
              <div className="wish-grid">
                {wishlist.map((product, index) => (
                  <div key={product.id} className="wish" style={{ '--i': index } as CSSProperties}>
                    <span className="wish__media">
                      <Link href={`/products/${product.slug}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
                        <img src={product.colours[0]?.image.url} alt={product.title} />
                      </Link>
                      <button type="button" className="wish__remove" aria-label={`Remove ${product.title} from wishlist`} onClick={() => removeSaved(product)}>
                        <HeartIcon filled />
                      </button>
                    </span>
                    <span className="wish__row">
                      <span>{product.title}</span>
                      <span>{formatMoney(product.price, currency)}</span>
                    </span>
                    <Link href={`/products/${product.slug}`} className="btn btn--outline wish__cta">
                      Choose a size
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="account__empty">
                <p>Nothing saved yet. Tap the heart on any piece to keep it here.</p>
                <Link href="/shop">Browse the shop</Link>
              </div>
            )}
          </div>
        ) : null}

        {tab === 'settings' ? (
          <div className="account__panel account__settings" key="settings">
            <h1 className="display">Settings</h1>
            <form className="card-box" onSubmit={onProfile}>
              <h2 className="display">Profile</h2>
              <fieldset className="avatar-picker">
                <legend>Profile picture</legend>
                {AVATARS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={avatar === item.key}
                    onClick={() => {
                      const next = avatar === item.key ? null : item.key
                      setAvatar(next)
                      save({ name, newsletter, avatar: next })
                    }}
                  >
                    <Avatar avatar={item.key} initials="" size={56} />
                    {item.label}
                  </button>
                ))}
              </fieldset>
              <label className="field">
                Name
                <input className="input" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={80} />
              </label>
              <div className="field">
                <span>Email</span>
                <span className="account__email">{profile.email}</span>
                <span className="field__hint">This is where we send your sign-in codes.</span>
              </div>
              <div className="account__save">
                <button type="submit" className="btn btn--dark" disabled={saving}>
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <span role="status" data-state={saveState.status}>
                  {saveState.status === 'idle' ? '' : saveState.message}
                </span>
              </div>
            </form>
            <div className="card-box">
              <label className="switch-row">
                <span>
                  <span>Drop emails</span>
                  <span>One email when a new collection goes live.</span>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={newsletter}
                  onChange={(event) => {
                    setNewsletter(event.target.checked)
                    save({ name, newsletter: event.target.checked, avatar })
                  }}
                />
              </label>
            </div>
            <p className="account__leave">
              Want your account removed? <Link href="/help/contact">Contact us</Link> and we will delete it within 30 days.
            </p>
          </div>
        ) : null}
      </section>

      <Sheet id="order" open={orderVisible} onClose={() => setOrderVisible(false)} side="right" labelledBy="order-title" className="order-sheet">
        {openOrder ? (
          <>
            <div className="sheet__head order-sheet__head">
              <div>
                <h2 id="order-title" className="display sheet__title">
                  Order {openOrder.number}
                </h2>
                <span className="order-sheet__date">Placed {day(openOrder.placedAt)}</span>
              </div>
              <button type="button" className="icon-btn icon-btn--soft" aria-label="Close order" onClick={() => setOrderVisible(false)}>
                <CloseIcon />
              </button>
            </div>
            <ol className="timeline" aria-label="Order progress">
              {STEPS.map((step, index) => (
                <li key={step} data-done={index <= reached} data-current={index === reached} style={{ '--i': index } as CSSProperties}>
                  <span className="timeline__dot" aria-hidden />
                  <span className="timeline__text">
                    <span>
                      {STATUS_LABEL[step]}
                      {index === reached ? <span className="visually-hidden"> (current)</span> : null}
                    </span>
                    <span>{stepDate(step)}</span>
                  </span>
                </li>
              ))}
            </ol>
            <ul className="order-lines">
              {openOrder.lines.map((line) => (
                <li key={line.key}>
                  <span className="order-lines__image">
                    {line.image ? (
                      /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
                      <img src={line.image} alt="" />
                    ) : null}
                  </span>
                  <span className="order-lines__text">
                    {line.slug ? <Link href={`/products/${line.slug}`}>{line.title}</Link> : <span>{line.title}</span>}
                    <span>{line.variant}</span>
                  </span>
                  <span>{formatMoney(line.amount, currency)}</span>
                </li>
              ))}
            </ul>
            <dl className="order-sums">
              <div>
                <dt>Subtotal</dt>
                <dd>{formatMoney(openOrder.subtotal, currency)}</dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd>{openOrder.shipping === 0 ? 'Free' : formatMoney(openOrder.shipping, currency)}</dd>
              </div>
              <div className="order-sums__total">
                <dt>Total</dt>
                <dd>{formatMoney(openOrder.total, currency)}</dd>
              </div>
            </dl>
            <div className="order-ship">
              <span>Shipping to</span>
              <span>{openOrder.shipTo}</span>
            </div>
            <div className="order-sheet__foot">
              <Link href="/help/contact" className="btn btn--outline">
                Get help with this order
              </Link>
            </div>
          </>
        ) : null}
      </Sheet>
    </div>
  )
}
