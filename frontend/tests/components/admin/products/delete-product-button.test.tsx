import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DeleteProductButton } from '@/components/admin/products/delete-product-button'

const deleteProductAction = vi.fn()
vi.mock('@/lib/admin/products/actions', () => ({ deleteProductAction: (input: unknown) => deleteProductAction(input) }))

beforeEach(() => deleteProductAction.mockReset())

describe('DeleteProductButton', () => {
  it('asks first, and keeping the product sends nothing', async () => {
    render(<DeleteProductButton productId={7} productName="Test Hoodie" />)
    const u = userEvent.setup()
    await u.click(screen.getByRole('button', { name: 'Delete product' }))
    expect(screen.getByRole('alertdialog', { name: 'Delete Test Hoodie?' })).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Keep product' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(deleteProductAction).not.toHaveBeenCalled()
  })

  it('deletes the product after the confirmation', async () => {
    let finish: (value: undefined) => void = () => {}
    deleteProductAction.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    render(<DeleteProductButton productId={7} productName="Test Hoodie" />)
    const u = userEvent.setup()
    await u.click(screen.getByRole('button', { name: 'Delete product' }))
    await u.click(screen.getByRole('button', { name: 'Delete for good' }))
    expect(deleteProductAction).toHaveBeenCalledWith({ productId: 7 })
    expect(screen.getByRole('button', { name: 'Delete product' })).toBeDisabled()
    finish(undefined)
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Delete product' })).toBeEnabled())
  })

  it('shows the failure and lets the admin try again', async () => {
    deleteProductAction.mockResolvedValue({ ok: false, message: 'Something went wrong. Please try again.' })
    render(<DeleteProductButton productId={7} productName="Test Hoodie" />)
    const u = userEvent.setup()
    await u.click(screen.getByRole('button', { name: 'Delete product' }))
    await u.click(screen.getByRole('button', { name: 'Delete for good' }))
    expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument()
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Delete product' })).toBeEnabled())
  })
})
