'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { useBag } from '@/components/bag/BagProvider'
import { ArrowIcon, BackIcon, ChevronIcon, CloseIcon, HeartIcon, SearchIcon, UserIcon } from '@/components/icons'
import { Sheet } from '@/components/Sheet'
import type { ShopCategory, ShopEdit, ShopProduct } from '@/lib/catalog'
import { formatMoney } from '@/lib/money'

type MenuData = {
  storeName: string
  currency: string
  signedIn: boolean
  categories: (ShopCategory & { count: number; image: string | null })[]
  edits: (ShopEdit & { thumbs: string[] })[]
  promos: { sale: ShopProduct | null; newest: ShopProduct | null }
}

type View = 'root' | 'shop' | 'collections'

export function Menu({ storeName, currency, signedIn, categories, edits, promos }: MenuData) {
  const { panel, closePanel, openPanel } = useBag()
  const open = panel === 'menu'
  const pathname = usePathname()
  const [view, setView] = useState<View>('root')

  useEffect(() => {
    if (!open) {
      const reset = window.setTimeout(() => setView('root'), 320)
      return () => window.clearTimeout(reset)
    }
  }, [open])

  useEffect(() => {
    closePanel()
    // closing on navigation only; closePanel is stable for a render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const backFromSubmenu = () => {
    if (view === 'root') return false
    setView('root')
    return true
  }

  const go = { onClick: closePanel }
  const firstEdit = edits[0]
  const layering = edits.find((edit) => edit.slug === 'the-layering-edit') ?? edits[2]

  const promoCards = (
    <aside className="menu-promos" aria-label="Featured">
      {promos.sale ? (
        <Link href={`/products/${promos.sale.slug}`} className="promo promo--product" {...go} style={{ '--i': 0 } as React.CSSProperties}>
          <span className="promo__badge">On sale</span>
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
          <img src={promos.sale.colours[0]?.image.url} alt="" />
          <span className="promo__body">
            <span className="promo__title">{promos.sale.title}</span>
            <span className="promo__price">
              {formatMoney(promos.sale.price, currency)} {promos.sale.compareAtPrice ? <s>{formatMoney(promos.sale.compareAtPrice, currency)}</s> : null}
            </span>
          </span>
        </Link>
      ) : null}
      {firstEdit ? (
        <Link href={`/collections/${firstEdit.slug}`} className="promo promo--edit" {...go} style={{ '--i': 1, background: firstEdit.background, color: firstEdit.ink } as React.CSSProperties}>
          <span className="eyebrow" style={{ color: firstEdit.muted }}>
            Collection
          </span>
          <span className="display promo__headline">{firstEdit.title}</span>
          <span className="promo__text">{firstEdit.description}</span>
          <span className="promo__cta">
            Explore <ArrowIcon size={16} />
          </span>
        </Link>
      ) : null}
      {promos.newest ? (
        <Link href={`/products/${promos.newest.slug}`} className="promo promo--product" {...go} style={{ '--i': 2 } as React.CSSProperties}>
          <span className="promo__badge promo__badge--dark">New in</span>
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
          <img src={promos.newest.colours[0]?.image.url} alt="" />
          <span className="promo__body">
            <span className="promo__title">{promos.newest.title}</span>
            <span className="promo__price">{formatMoney(promos.newest.price, currency)}</span>
          </span>
        </Link>
      ) : null}
      {layering && layering !== firstEdit ? (
        <Link href={`/collections/${layering.slug}`} className="promo promo--edit" {...go} style={{ '--i': 3, background: layering.background, color: layering.ink } as React.CSSProperties}>
          <span className="eyebrow" style={{ color: layering.muted }}>
            {layering.season}
          </span>
          <span className="display promo__headline">{layering.title}</span>
          <span className="promo__cta">
            Shop the edit <ArrowIcon size={16} />
          </span>
        </Link>
      ) : null}
    </aside>
  )

  return (
    <Sheet id="site-menu" open={open} onClose={closePanel} side="left" labelledBy="menu-title" className="menu" onEscape={backFromSubmenu} aside={promoCards}>
      <div className="menu__view menu__view--root" data-active={view === 'root'} inert={view !== 'root'}>
        <div className="sheet__head">
          <h2 id="menu-title" className="menu__brand">
            {storeName}
            <span className="visually-hidden"> menu</span>
          </h2>
          <button type="button" className="icon-btn icon-btn--soft" onClick={closePanel} aria-label="Close menu">
            <CloseIcon />
          </button>
        </div>
        <ul className="menu__links">
          <li style={{ '--i': 0 } as React.CSSProperties}>
            <Link href="/" {...go} aria-current={pathname === '/' ? 'page' : undefined}>
              <span className="roll">Home</span>
            </Link>
          </li>
          <li style={{ '--i': 1 } as React.CSSProperties}>
            <Link href="/shop" {...go}>
              <span className="roll">Shop</span>
            </Link>
            <button type="button" className="menu__chev" aria-label="Shop categories" onClick={() => setView('shop')}>
              <ChevronIcon />
            </button>
          </li>
          <li style={{ '--i': 2 } as React.CSSProperties}>
            <Link href="/collections" {...go}>
              <span className="roll">Collections</span>
            </Link>
            <button type="button" className="menu__chev" aria-label="All collections" onClick={() => setView('collections')}>
              <ChevronIcon />
            </button>
          </li>
          <li style={{ '--i': 3 } as React.CSSProperties}>
            <Link href="/shop?sort=newest" {...go}>
              <span className="roll">New in</span>
            </Link>
          </li>
          <li style={{ '--i': 4 } as React.CSSProperties}>
            <Link href="/shop?sale=1" {...go} className="menu__sale">
              <span className="roll">Sale</span>
            </Link>
          </li>
        </ul>
        <div className="menu__tiles">
          <Link href={signedIn ? '/account' : '/sign-in'} {...go} className="menu__tile">
            <UserIcon />
            {signedIn ? 'Account' : 'Sign in'}
          </Link>
          <Link href={signedIn ? '/account?tab=wishlist' : '/sign-in?next=/account?tab=wishlist'} {...go} className="menu__tile">
            <HeartIcon />
            Wishlist
          </Link>
          <button type="button" className="menu__tile" onClick={() => openPanel('search')}>
            <SearchIcon />
            Search
          </button>
        </div>
        <p className="menu__label">Popular categories</p>
        <div className="menu__cats">
          {categories.slice(0, 4).map((category) => (
            <Link key={category.id} href={`/shop?category=${category.slug}`} {...go} className="menu__cat">
              {category.image ? (
                /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
                <img src={category.image} alt="" />
              ) : null}
              <span>{category.title}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="menu__view menu__view--sub" data-active={view === 'shop'} inert={view !== 'shop'}>
        <button type="button" className="menu__back" onClick={() => setView('root')}>
          <BackIcon /> Back to menu
        </button>
        <p className="display menu__subtitle">Shop</p>
        <ul className="menu__rows">
          <li>
            <Link href="/shop" {...go}>
              All products <ArrowIcon size={18} />
            </Link>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <Link href={`/shop?category=${category.slug}`} {...go}>
                {category.title}
                <span className="menu__count">{category.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="menu__view menu__view--sub" data-active={view === 'collections'} inert={view !== 'collections'}>
        <button type="button" className="menu__back" onClick={() => setView('root')}>
          <BackIcon /> Back to menu
        </button>
        <p className="display menu__subtitle">Collections</p>
        <ul className="menu__edits">
          {edits.map((edit) => (
            <li key={edit.id}>
              <Link href={`/collections/${edit.slug}`} {...go}>
                <span className="menu__edit-name">
                  {edit.title}
                  <span>{edit.season}</span>
                </span>
                <span className="menu__thumbs">
                  {edit.thumbs.map((thumb) => (
                    /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
                    <img key={thumb} src={thumb} alt="" />
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/collections" {...go} className="chip">
          All collections
        </Link>
      </div>
    </Sheet>
  )
}
