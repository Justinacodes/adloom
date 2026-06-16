'use client'

import { useEffect, useRef, useState } from 'react'

export type ProductFormData = {
  id?: string
  name: string
  description: string
  category: string
  price: string
  imageUrl: string
  isActive: boolean
}

const EMPTY: ProductFormData = {
  name: '',
  description: '',
  category: '',
  price: '',
  imageUrl: '',
  isActive: true,
}

const categoryOptions = [
  'Fashion & Apparel',
  'Electronics',
  'Beauty & Skincare',
  'Food & Beverages',
  'Home & Living',
  'Sports & Fitness',
  'Jewelry & Accessories',
  'Other',
]

const inputClass =
  'w-full px-3 py-2 rounded-lg border border-(--color-border) bg-white text-sm focus:outline-none focus:ring-2 focus:ring-(--color-primary) focus:border-transparent transition-shadow'

type Props = {
  open: boolean
  initial?: ProductFormData | null
  onClose: () => void
  onSaved: () => void
}

// ─── Image uploader sub-component ────────────────────────────────────────────

function ImageUploader({
  value,
  onChange,
}: {
  value: string
  onChange: (url: string) => void
}) {
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [preview, setPreview] = useState(value)
  const [previewBroken, setPreviewBroken] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Sync preview when the parent resets the form (e.g. opening edit modal)
  useEffect(() => {
    setPreview(value)
    setPreviewBroken(false)
    setUploadError('')
  }, [value])

  async function handleFile(file: File) {
    setUploadError('')
    setUploading(true)

    // Immediate local preview while upload runs
    const localUrl = URL.createObjectURL(file)
    setPreview(localUrl)
    setPreviewBroken(false)

    const fd = new FormData()
    fd.append('file', file)

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error ?? 'Upload failed')

      // Replace blob URL with the persisted URL
      URL.revokeObjectURL(localUrl)
      setPreview(data.url)
      onChange(data.url)
    } catch (err) {
      URL.revokeObjectURL(localUrl)
      setPreview(value) // revert to previous
      setUploadError(err instanceof Error ? err.message : 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    // Reset so the same file can be re-selected if needed
    e.target.value = ''
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  function handleClear() {
    setPreview('')
    setPreviewBroken(false)
    setUploadError('')
    onChange('')
  }

  const hasImage = preview && !previewBroken

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium">Product image</label>

      {/* Drop zone / preview area */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`relative rounded-xl border-2 border-dashed transition-colors overflow-hidden cursor-pointer
          ${uploading
            ? 'border-(--color-primary) bg-orange-50 cursor-not-allowed'
            : hasImage
            ? 'border-(--color-border) hover:border-(--color-primary)/50'
            : 'border-(--color-border) hover:border-(--color-primary) hover:bg-orange-50/50'
          }`}
        id="product-image-dropzone"
      >
        {hasImage ? (
          /* Image preview */
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Product preview"
              className="w-full h-48 object-cover"
              onError={() => setPreviewBroken(true)}
            />
            {/* Overlay on hover */}
            {!uploading && (
              <div className="absolute inset-0 bg-black/0 hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                <span className="text-white text-sm font-semibold bg-black/50 px-3 py-1.5 rounded-full">
                  Change image
                </span>
              </div>
            )}
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center gap-2 py-8 px-4 text-center">
            {uploading ? (
              <>
                <span className="inline-block w-7 h-7 border-2 border-(--color-primary)/30 border-t-(--color-primary) rounded-full animate-spin" />
                <p className="text-sm text-(--color-muted-foreground)">Uploading…</p>
              </>
            ) : (
              <>
                <span className="text-3xl opacity-30">🖼️</span>
                <div>
                  <p className="text-sm font-medium">Click or drag &amp; drop an image</p>
                  <p className="text-xs text-(--color-muted-foreground) mt-0.5">
                    JPEG, PNG, WebP · max 5 MB
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Upload progress overlay on existing image */}
        {uploading && hasImage && (
          <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2">
            <span className="inline-block w-7 h-7 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <p className="text-white text-sm font-semibold">Uploading…</p>
          </div>
        )}
      </div>

      {/* Clear button */}
      {hasImage && !uploading && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); handleClear() }}
          className="text-xs text-red-500 hover:text-red-700 self-start transition-colors"
          id="product-image-clear"
        >
          Remove image
        </button>
      )}

      {/* Error */}
      {uploadError && (
        <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {uploadError}
        </p>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleInputChange}
        className="hidden"
        id="product-image-file"
      />
    </div>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────

export default function ProductFormModal({ open, initial, onClose, onSaved }: Props) {
  const [form, setForm] = useState<ProductFormData>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const firstInputRef = useRef<HTMLInputElement>(null)

  // Sync form when modal opens / initial changes
  useEffect(() => {
    if (open) {
      setForm(initial ?? EMPTY)
      setError('')
      requestAnimationFrame(() => firstInputRef.current?.focus())
    }
  }, [open, initial])

  // Trap escape key
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  function update(field: keyof ProductFormData, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Product name is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const isEdit = !!form.id
      const url = isEdit ? `/api/products/${form.id}` : '/api/products'
      const method = isEdit ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim() || null,
          category: form.category || null,
          price: form.price !== '' ? parseFloat(form.price) : null,
          imageUrl: form.imageUrl || null,
          isActive: form.isActive,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to save product')
      }

      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  const isEdit = !!initial?.id

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Edit product' : 'Add product'}
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-(--color-border) shrink-0">
          <div>
            <h2 className="text-lg font-semibold">
              {isEdit ? 'Edit product' : 'Add product'}
            </h2>
            <p className="text-xs text-(--color-muted-foreground) mt-0.5">
              {isEdit ? 'Update product details' : 'Add a new product to your catalog'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-(--color-muted-foreground) hover:bg-(--color-muted) hover:text-(--color-foreground) transition-colors text-lg"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <form
          id="product-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">
              Product name <span className="text-(--color-primary)">*</span>
            </label>
            <input
              ref={firstInputRef}
              type="text"
              required
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="e.g. Lagos Print Midi Dress"
              className={inputClass}
              id="product-name"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="Brief product description for AI to use when generating content…"
              className={inputClass}
              id="product-description"
            />
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Category</label>
            <select
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
              className={inputClass}
              id="product-category"
            >
              <option value="">Select a category</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Price */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Price</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-(--color-muted-foreground)">
                ₦
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => update('price', e.target.value)}
                placeholder="0.00"
                className={`${inputClass} pl-7`}
                id="product-price"
              />
            </div>
          </div>

          {/* Image uploader */}
          <ImageUploader
            value={form.imageUrl}
            onChange={(url) => update('imageUrl', url)}
          />

          {/* Active toggle */}
          <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-(--color-muted)">
            <div>
              <p className="text-sm font-medium">Active</p>
              <p className="text-xs text-(--color-muted-foreground) mt-0.5">
                Inactive products are hidden from content generation
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.isActive}
              onClick={() => update('isActive', !form.isActive)}
              className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                form.isActive ? 'bg-(--color-primary)' : 'bg-(--color-border)'
              }`}
              id="product-active-toggle"
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  form.isActive ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-(--color-border) flex gap-3 shrink-0 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg border border-(--color-border) text-sm font-medium hover:bg-(--color-muted) transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="product-form"
            disabled={saving}
            className="flex-1 px-4 py-2.5 rounded-lg bg-(--color-primary) text-(--color-primary-foreground) text-sm font-semibold hover:bg-(--color-primary-hover) transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add product'}
          </button>
        </div>
      </div>
    </>
  )
}
