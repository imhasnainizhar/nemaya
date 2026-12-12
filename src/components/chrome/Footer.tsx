import Link from 'next/link'

import type { ShopCategory } from '@/lib/catalog'

import { NewsletterForm } from './NewsletterForm'

type HelpLink = { slug: string; title: string }

export function Footer({ storeName, categories, help }: { storeName: string; categories: ShopCategory[]; help: HelpLink[] }) {
  const legal = help.filter((page) => page.slug === 'privacy' || page.slug === 'terms')
  const support = help.filter((page) => page.slug !== 'privacy' && page.slug !== 'terms')
  return (
    <footer className="site-footer">
      <div className="page-width site-footer__inner">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Link href="/" className="site-footer__wordmark">
              {storeName}
            </Link>
            <p>Organic streetwear, made slow in small runs. Dense cotton, quiet colours and cuts that get better with every wear.</p>
            <NewsletterForm />
          </div>
          <nav aria-label="Footer" className="site-footer__links">
            <div>
              <span>Shop</span>
              <Link href="/shop">All products</Link>
              <Link href="/collections">Collections</Link>
              {categories.slice(0, 3).map((category) => (
                <Link key={category.id} href={`/shop?category=${category.slug}`}>
                  {category.title}
                </Link>
              ))}
            </div>
            <div>
              <span>Help</span>
              <Link href="/account">Account</Link>
              {support.map((page) => (
                <Link key={page.slug} href={`/help/${page.slug}`}>
                  {page.title}
                </Link>
              ))}
            </div>
          </nav>
        </div>
        <div className="site-footer__legal">
          <span>© {new Date().getFullYear()} Nemaya</span>
          <span>
            {legal.map((page) => (
              <Link key={page.slug} href={`/help/${page.slug}`}>
                {page.title}
              </Link>
            ))}
          </span>
        </div>
      </div>
    </footer>
  )
}
