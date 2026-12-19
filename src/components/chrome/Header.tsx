'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { useBag } from '@/components/bag/BagProvider'
import { MenuIcon, SearchIcon, UserIcon } from '@/components/icons'

type Logo = { url: string; alt: string; width: number | null; height: number | null }

type Props = { storeName: string; logo: Logo | null; announcement: string; transparentOnHome: boolean; signedIn: boolean }

export function Header({ storeName, logo, announcement, transparentOnHome, signedIn }: Props) {
  const pathname = usePathname()
  const { count, openPanel, panel } = useBag()
  const [atTop, setAtTop] = useState(true)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const y = window.scrollY
        setAtTop(y < 24)
        setHidden(y > 120 && y > last)
        last = y
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const overlay = transparentOnHome && pathname === '/'
  const menuOpen = panel === 'menu'

  return (
    <div className="masthead" data-overlay={overlay} data-at-top={atTop} data-hidden={hidden && !panel}>
      {announcement ? (
        <div className="announce" aria-label="Announcement">
          <div className="marquee">
            <span>{`${announcement} · `.repeat(4)}</span>
            <span aria-hidden>{`${announcement} · `.repeat(4)}</span>
          </div>
        </div>
      ) : null}
      <header className="site-header">
        <nav aria-label="Main" className="site-header__side">
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => openPanel('menu')}
          >
            <MenuIcon />
            <span>Menu</span>
          </button>
          <Link href="/shop" className="site-header__link" aria-current={pathname === '/shop' ? 'page' : undefined}>
            Shop
          </Link>
          <Link href="/collections" className="site-header__link" aria-current={pathname.startsWith('/collections') ? 'page' : undefined}>
            Collections
          </Link>
        </nav>
        <Link href="/" className="wordmark" aria-label={`${storeName}, home`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded file of any size, shown at a fixed height */}
          {logo ? <img src={logo.url} alt="" className="wordmark__logo" width={logo.width ?? undefined} height={logo.height ?? undefined} /> : storeName}
        </Link>
        <div className="site-header__side site-header__side--end">
          <button type="button" className="icon-btn" aria-label="Search" aria-expanded={panel === 'search'} onClick={() => openPanel('search')}>
            <SearchIcon />
          </button>
          <Link href={signedIn ? '/account' : '/sign-in'} className="icon-btn" aria-label={signedIn ? 'Account' : 'Sign in'} aria-current={pathname.startsWith('/account') ? 'page' : undefined}>
            <UserIcon />
          </Link>
          <button type="button" className="bag-button" onClick={() => openPanel('bag')} aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <span>Bag</span>
            <span className="bag-button__count" key={count}>
              {count}
            </span>
          </button>
        </div>
      </header>
    </div>
  )
}
