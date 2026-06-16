'use client'

import { useCallback, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import ProductFormModal, { type ProductFormData } from './ProductFormModal'

type Product = {
  id: string
  name: string
  description: string | null
  category: string | null
  price: number | null
  imageUrl: string | null
  isActive: boolean
  createdAt: string
}

type Props = {
  initialProducts: Product[]
}

export default function ProductList({ initialProducts }: Props) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<ProductFormData | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  // Optimistic products state mirrors server data; refreshed on mutations
  const [products, setProducts] = useState<Product[]>(initialProducts)

  function openAddModal() {
    setEditTarget(null)
    setModalOpen(true)
  }

  function openEditModal(p: Product) {
    setEditTarget({
      id: p.id,
      name: p.name,
      description: p.description ?? '',
      category: p.category ?? '',
      price: p.price != null ? String(p.price) : '',
      imageUrl: p.imageUrl ?? '',
      isActive: p.isActive,
    })
    setModalOpen(true)
  }

  const handleSaved = useCallback(() => {
    startTransition(() => router.refresh())
    // Fetch fresh list to update local state without full navigation
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => Array.isArray(data) && setProducts(data))
      .catch(() => {})
  }, [router])

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this product? This cannot be undone.')) return
    setDeletingId(id)
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setProducts((prev) => prev.filter((p) => p.id !== id))
      startTransition(() => router.refresh())
    } catch {
      alert('Failed to delete product.')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleToggleActive(p: Product) {
    setTogglingId(p.id)
    // Optimistic update
    setProducts((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, isActive: !x.isActive } : x))
    )
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !p.isActive }),
      })
      if (!res.ok) throw new Error()
      startTransition(() => router.refresh())
    } catch {
      // Revert on failure
      setProducts((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, isActive: p.isActive } : x))
      )
      alert('Failed to update product status.')
    } finally {
      setTogglingId(null)
    }
  }

  const activeCount = products.filter((p) => p.isActive).length

  return (
    <>
      {/* Page header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-(--color-muted-foreground) mt-1 text-sm">
            {products.length === 0
              ? 'Add your first product to get started'
              : `${activeCount} active · ${products.length - activeCount} inactive`}
          </p>
        </div>
        <button
          id="add-product-btn"
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-(--color-primary) text-(--color-primary-foreground) text-sm font-semibold hover:bg-(--color-primary-hover) transition-colors shadow-sm"
        >
          <span className="text-lg leading-none">+</span>
          Add product
        </button>
      </div>

      {/* Empty state */}
      {products.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-xl font-semibold mb-2">No products yet</h2>
          <p className="text-(--color-muted-foreground) text-sm max-w-xs mb-6">
            Add your first product and Adloom will use it to generate on-brand marketing
            content for you.
          </p>
          <button
            onClick={openAddModal}
            className="px-5 py-2.5 rounded-lg bg-(--color-primary) text-(--color-primary-foreground) text-sm font-semibold hover:bg-(--color-primary-hover) transition-colors"
          >
            Add your first product
          </button>
        </div>
      )}

      {/* Product grid */}
      {products.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              deleting={deletingId === p.id}
              toggling={togglingId === p.id}
              onEdit={() => openEditModal(p)}
              onDelete={() => handleDelete(p.id)}
              onToggleActive={() => handleToggleActive(p)}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <ProductFormModal
        open={modalOpen}
        initial={editTarget}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />
    </>
  )
}

// ─── Product Card ──────────────────────────────────────────────────────────────

function ProductCard({
  product: p,
  deleting,
  toggling,
  onEdit,
  onDelete,
  onToggleActive,
}: {
  product: Product
  deleting: boolean
  toggling: boolean
  onEdit: () => void
  onDelete: () => void
  onToggleActive: () => void
}) {
  // Track whether the image URL failed to load
  const [imgError, setImgError] = useState(false)

  return (
    <div
      className={`bg-white rounded-xl border border-(--color-border) overflow-hidden flex flex-col transition-all duration-200 hover:shadow-md hover:border-(--color-primary)/30 ${
        deleting ? 'opacity-40 pointer-events-none' : ''
      }`}
    >
      {/* Image */}
      <div className="h-44 bg-(--color-muted) flex items-center justify-center overflow-hidden shrink-0">
        {p.imageUrl && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.imageUrl}
            alt={p.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="text-5xl opacity-30">📦</span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Name + badges */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-sm leading-tight truncate">{p.name}</h3>
            {p.category && (
              <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-(--color-muted) text-(--color-muted-foreground)">
                {p.category}
              </span>
            )}
          </div>
          {/* Active badge */}
          <span
            className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${
              p.isActive
                ? 'bg-green-100 text-green-700'
                : 'bg-(--color-muted) text-(--color-muted-foreground)'
            }`}
          >
            {p.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>

        {/* Description */}
        {p.description && (
          <p className="text-xs text-(--color-muted-foreground) line-clamp-2">
            {p.description}
          </p>
        )}

        {/* Price */}
        {p.price != null && (
          <p className="text-sm font-semibold text-(--color-foreground)">
            ₦{p.price.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
          </p>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 mt-auto pt-2 border-t border-(--color-border)">
          {/* Toggle active */}
          <button
            type="button"
            role="switch"
            aria-checked={p.isActive}
            onClick={onToggleActive}
            disabled={toggling}
            title={p.isActive ? 'Deactivate' : 'Activate'}
            className={`relative w-9 h-5 rounded-full transition-colors shrink-0 disabled:opacity-50 ${
              p.isActive ? 'bg-(--color-primary)' : 'bg-(--color-border)'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                p.isActive ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>

          <div className="flex-1" />

          {/* Edit */}
          <button
            type="button"
            onClick={onEdit}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-(--color-border) hover:bg-(--color-muted) transition-colors"
          >
            Edit
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            {deleting ? '…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}
