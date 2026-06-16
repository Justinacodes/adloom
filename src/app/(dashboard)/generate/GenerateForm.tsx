'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

// Small helper that shows the 📦 emoji when an imageUrl fails to load
function ProductThumb({ src, alt }: { src: string | null; alt: string }) {
  const [err, setErr] = useState(false)
  if (!src || err) return <span className="text-xl opacity-40">📦</span>
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className="w-full h-full object-cover" onError={() => setErr(true)} />
  )
}

type Product = {
  id: string
  name: string
  category: string | null
  price: number | null
  imageUrl: string | null
  description: string | null
}

type ContentType = 'FLYER' | 'SOCIAL_POST' | 'BANNER'

const CONTENT_TYPES: { value: ContentType; label: string; icon: string; desc: string }[] = [
  { value: 'FLYER', label: 'Flyer', icon: '📄', desc: '1:1 square, print-ready' },
  { value: 'SOCIAL_POST', label: 'Social Post', icon: '📱', desc: '1:1 square, Instagram & Facebook' },
  { value: 'BANNER', label: 'Banner', icon: '🖥️', desc: '16:9 wide, website & ads' },
]

const PROGRESS_STEPS = [
  { label: 'Preparing your content…', sub: 'Building a prompt from your business & product' },
  { label: 'Generating image with AI…', sub: 'Painting your content — takes 20–40 s' },
  { label: 'Done! Saved to gallery ✓', sub: 'Your image is ready' },
]

type GenerationResult = {
  id: string
  imageUrl: string   // Pollinations URL stored in DB
  prompt: string
  type: string
}

type Props = {
  products: Product[]
  businessName: string
}

export default function GenerateForm({ products, businessName }: Props) {
  const router = useRouter()

  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id ?? '')
  const [contentType, setContentType] = useState<ContentType>('FLYER')
  const [customNote, setCustomNote] = useState('')
  const [generating, setGenerating] = useState(false)
  const [step, setStep] = useState(0)
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [imgLoaded, setImgLoaded] = useState(false)
  const [error, setError] = useState('')

  // Refs to resolve/reject the img-load Promise from within the onLoad/onError handlers
  const imgLoadRef = useRef<{ resolve: () => void; reject: (e: Error) => void } | null>(null)
  const imgTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  async function handleGenerate() {
    if (!selectedProductId) return

    setGenerating(true)
    setResult(null)
    setError('')
    setImgLoaded(false)
    setStep(0)

    try {
      // ── Step 0: API call — builds prompt & saves DB record (~1 s) ───────────────
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProductId,
          type: contentType,
          customNote: customNote.trim() || undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Generation failed')

      // ── Step 1: Wait for the <img> to load from Pollinations ─────────────────────
      // We use an <img> tag (not fetch) because Pollinations blocks cross-origin fetch()
      // but allows normal image loads. The img is rendered hidden in the DOM below.
      setStep(1)
      setResult(data.generation)   // setting result mounts the hidden <img>

      await new Promise<void>((resolve, reject) => {
        imgLoadRef.current = { resolve, reject }
        // 90-second timeout in case Pollinations is very slow
        imgTimeoutRef.current = setTimeout(
          () => reject(new Error('Image generation timed out. Please try again.')),
          90_000
        )
      })

      // ── Step 2: Image is loaded ───────────────────────────────────────────────────
      setStep(2)
      router.refresh() // update dashboard generation count
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setResult(null)
    } finally {
      if (imgTimeoutRef.current) clearTimeout(imgTimeoutRef.current)
      setGenerating(false)
    }
  }

  function handleImgLoad() {
    if (!imgLoadRef.current) return
    clearTimeout(imgTimeoutRef.current!)
    imgLoadRef.current.resolve()
    imgLoadRef.current = null
    setImgLoaded(true)
  }

  function handleImgError() {
    if (!imgLoadRef.current) return
    clearTimeout(imgTimeoutRef.current!)
    imgLoadRef.current.reject(new Error('Image generation failed. Please try again.'))
    imgLoadRef.current = null
  }

  const selectedProduct = products.find((p) => p.id === selectedProductId)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6 items-start">
      {/* ── Left panel: Controls ─────────────────────────────────── */}
      <div
        className={`bg-white rounded-2xl border border-(--color-border) p-6 space-y-6 transition-opacity duration-300 ${
          generating ? 'opacity-50 pointer-events-none' : ''
        }`}
      >
        {/* Product picker */}
        <div>
          <label className="block text-sm font-semibold mb-3">Select a product</label>
          {products.length === 0 ? (
            <div className="text-sm text-(--color-muted-foreground) border border-dashed border-(--color-border) rounded-xl p-4 text-center">
              No active products.{' '}
              <a href="/products" className="text-(--color-primary) underline">
                Add products first
              </a>
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {products.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedProductId(p.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                    selectedProductId === p.id
                      ? 'border-(--color-primary) bg-orange-50 shadow-sm'
                      : 'border-(--color-border) hover:border-(--color-primary)/40 hover:bg-(--color-muted)'
                  }`}
                  id={`product-select-${p.id}`}
                >
                  <div className="w-12 h-12 rounded-lg bg-(--color-muted) flex items-center justify-center shrink-0 overflow-hidden">
                    <ProductThumb src={p.imageUrl} alt={p.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-(--color-muted-foreground) truncate">
                      {p.category ?? 'No category'}
                      {p.price != null && ` · ₦${p.price.toLocaleString()}`}
                    </p>
                  </div>
                  {selectedProductId === p.id && (
                    <span className="ml-auto text-(--color-primary) text-lg shrink-0">✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content type */}
        <div>
          <label className="block text-sm font-semibold mb-3">Content type</label>
          <div className="grid grid-cols-3 gap-2">
            {CONTENT_TYPES.map((ct) => (
              <button
                key={ct.value}
                type="button"
                onClick={() => setContentType(ct.value)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition-all ${
                  contentType === ct.value
                    ? 'border-(--color-primary) bg-orange-50 shadow-sm'
                    : 'border-(--color-border) hover:border-(--color-primary)/40 hover:bg-(--color-muted)'
                }`}
                id={`content-type-${ct.value.toLowerCase()}`}
              >
                <span className="text-2xl">{ct.icon}</span>
                <span className="text-xs font-semibold">{ct.label}</span>
                <span className="text-[10px] text-(--color-muted-foreground) leading-tight">{ct.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom note */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Additional instructions
            <span className="ml-1 text-(--color-muted-foreground) font-normal">(optional)</span>
          </label>
          <textarea
            rows={2}
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder={`e.g. "include a 30% off sale" or "festive Christmas theme"`}
            className="w-full px-3 py-2 rounded-lg border border-(--color-border) bg-white text-sm focus:outline-none focus:ring-2 focus:ring-(--color-primary) focus:border-transparent resize-none"
            id="custom-note"
          />
        </div>

        {/* Generate button */}
        <button
          type="button"
          id="generate-btn"
          onClick={handleGenerate}
          disabled={generating || !selectedProductId}
          className="w-full py-3 rounded-xl bg-(--color-primary) text-(--color-primary-foreground) font-semibold text-sm hover:bg-(--color-primary-hover) transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
        >
          {generating ? (
            <>
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Generating…
            </>
          ) : (
            <>
              <span className="text-base">✨</span>
              Generate content
            </>
          )}
        </button>
      </div>

      {/* ── Right panel ──────────────────────────────────────────── */}
      <div className="bg-(--color-muted) rounded-2xl border border-(--color-border) min-h-[520px] flex flex-col items-center justify-center p-6">

        {/* Idle state */}
        {!generating && !result && !error && (
          <div className="text-center space-y-3">
            <div className="text-6xl opacity-20 select-none">✨</div>
            <p className="text-(--color-muted-foreground) text-sm max-w-xs">
              Select a product and content type, then click{' '}
              <strong>Generate content</strong> to create your first AI image.
            </p>
            <p className="text-xs text-(--color-muted-foreground) opacity-70">
              Powered by Flux Turbo · Free · No API key required
            </p>
          </div>
        )}

        {/* Generating state — progress steps */}
        {generating && (
          <div className="text-center space-y-6 w-full max-w-xs">
            <div className="space-y-3">
              {PROGRESS_STEPS.map((s, i) => (
                <div
                  key={s.label}
                  className={`flex items-start gap-3 text-left transition-all duration-500 ${
                    i === step ? 'opacity-100' : i < step ? 'opacity-40' : 'opacity-20'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-xs font-bold transition-colors ${
                      i < step
                        ? 'bg-(--color-primary) text-white'
                        : i === step
                        ? 'border-2 border-(--color-primary) bg-white'
                        : 'border-2 border-(--color-border) bg-white'
                    }`}
                  >
                    {i < step ? '✓' : i === step ? (
                      <span className="inline-block w-2 h-2 bg-(--color-primary) rounded-full animate-pulse" />
                    ) : null}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{s.label}</p>
                    <p className="text-xs text-(--color-muted-foreground)">{s.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {selectedProduct && (
              <div className="mt-4 p-3 bg-white rounded-xl border border-(--color-border) flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-(--color-muted) flex items-center justify-center shrink-0 overflow-hidden">
                  <ProductThumb src={selectedProduct.imageUrl} alt={selectedProduct.name} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{selectedProduct.name}</p>
                  <p className="text-xs text-(--color-muted-foreground)">
                    {CONTENT_TYPES.find((ct) => ct.value === contentType)?.label}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Error state */}
        {error && !generating && (
          <div className="text-center space-y-4 max-w-sm">
            <div className="text-4xl">⚠️</div>
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              {error}
            </p>
            <button
              type="button"
              onClick={handleGenerate}
              className="px-5 py-2.5 rounded-xl bg-(--color-primary) text-(--color-primary-foreground) text-sm font-semibold hover:bg-(--color-primary-hover) transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {/* Result panel.
            IMPORTANT: rendered (with `hidden` while generating) so the <img> starts
            loading in the DOM as soon as result is set — browsers still fetch images
            inside display:none elements. onLoad/onError resolve the awaited Promise. */}
        {result && (
          <div className={generating ? 'hidden' : 'w-full space-y-4'}>
            {/* Skeleton while img loads (only if onLoad hasn't fired yet) */}
            {!imgLoaded && (
              <div className="w-full aspect-square rounded-xl bg-white border border-(--color-border) animate-pulse flex flex-col items-center justify-center gap-3">
                <span className="text-5xl opacity-20">🖼️</span>
                <p className="text-xs text-(--color-muted-foreground)">Loading image…</p>
              </div>
            )}

            {/* The actual image — always mounted so it preloads; invisible until loaded */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={result.imageUrl}
              alt={`Generated ${result.type.toLowerCase()}`}
              onLoad={handleImgLoad}
              onError={handleImgError}
              className={`w-full rounded-xl shadow-lg object-contain border border-(--color-border) ${
                imgLoaded ? 'block' : 'hidden'
              }`}
            />

            {/* Actions — only shown once image is visible */}
            {imgLoaded && (
              <>
                <div className="flex items-center gap-3">
                  <a
                    href={result.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-(--color-secondary) text-(--color-secondary-foreground) text-sm font-semibold text-center hover:bg-(--color-secondary-hover) transition-colors"
                    id="download-btn"
                  >
                    ⬇ Open / Download
                  </a>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-(--color-border) text-sm font-semibold hover:bg-(--color-muted) transition-colors"
                    id="regenerate-btn"
                  >
                    ↺ Generate again
                  </button>
                </div>

                <p className="text-xs text-(--color-muted-foreground) text-center">
                  ✓ Saved to your{' '}
                  <a href="/gallery" className="text-(--color-primary) underline">
                    gallery
                  </a>
                </p>

                <details className="bg-white rounded-xl border border-(--color-border) text-xs overflow-hidden">
                  <summary className="px-4 py-3 cursor-pointer font-medium text-(--color-muted-foreground) hover:text-(--color-foreground) transition-colors select-none">
                    View AI prompt used
                  </summary>
                  <p className="px-4 pb-4 pt-1 text-(--color-muted-foreground) leading-relaxed">
                    {result.prompt}
                  </p>
                </details>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
