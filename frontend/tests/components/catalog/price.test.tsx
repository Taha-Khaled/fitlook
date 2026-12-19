import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { discountPercent, Price } from '@/components/catalog/price'
import { translatorFor } from '@/lib/i18n/translate'

const t = translatorFor('en')

describe('Price', () => {
  it('shows only the price when there is no price before discount', () => {
    const { container } = render(<Price price={350} compareAtPrice={null} t={t} />)
    expect(container).toHaveTextContent(/^EGP.350\.00$/)
    expect(container.querySelector('del')).toBeNull()
  })

  it('ignores a price before discount that is not above the price', () => {
    const { container } = render(<Price price={350} compareAtPrice={350} t={t} />)
    expect(container.querySelector('del')).toBeNull()
  })

  it('shows the sale price, the crossed-out price before discount and the discount', () => {
    render(<Price price={690} compareAtPrice={890} t={t} />)
    expect(screen.getByText(/^EGP.690\.00$/)).toBeInTheDocument()
    expect(screen.getByText('Price before discount:').closest('del')).toHaveTextContent(/EGP.890\.00/)
    expect(screen.getByText('−22%')).toBeInTheDocument()
  })

  it.each([
    [899, 1090, 18],
    [690, 890, 22],
    [50, 100, 50],
  ])('rounds the discount of %s instead of %s to %s%%', (price, compareAtPrice, percent) => {
    expect(discountPercent(price, compareAtPrice)).toBe(percent)
  })
})
