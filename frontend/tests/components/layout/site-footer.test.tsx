import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SiteFooter } from '@/components/layout/site-footer'
import { categories } from '../../fixtures/catalog'

describe('SiteFooter', () => {
  it('states EGP prices and links to all products', () => {
    render(<SiteFooter />)
    expect(screen.getByText(/All prices in EGP/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All products' })).toHaveAttribute('href', '/products')
  })

  it('links to each top-level category', () => {
    render(<SiteFooter categories={categories} />)
    const nav = screen.getByRole('navigation', { name: 'Footer' })
    expect(within(nav).getAllByRole('link').map((link) => link.textContent)).toEqual([
      'All products',
      'Men',
      'Women',
      'Shoes',
    ])
    expect(within(nav).getByRole('link', { name: 'Men' })).toHaveAttribute('href', '/products?category=men')
  })

  it('links to WhatsApp, Instagram and Facebook in new tabs', () => {
    render(<SiteFooter />)
    const social = screen.getByRole('list', { name: 'Follow us' })
    expect(within(social).getAllByRole('link').map((link) => [link.getAttribute('aria-label'), link.getAttribute('href')])).toEqual([
      ['WhatsApp (opens in a new tab)', 'https://wa.me/201130909159'],
      ['Instagram (opens in a new tab)', 'https://www.instagram.com/fit__look'],
      ['Facebook (opens in a new tab)', 'https://www.facebook.com/people/FitLook/61595682506416/'],
    ])
    for (const link of within(social).getAllByRole('link')) {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })
})
