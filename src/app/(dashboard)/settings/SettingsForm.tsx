'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const toneOptions = ['professional', 'friendly', 'bold', 'luxury', 'playful']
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

type DefaultValues = {
  name: string
  description: string
  category: string
  targetAudience: string
  tone: string
  primaryColor: string
  secondaryColor: string
}

export default function SettingsForm({ defaultValues }: { defaultValues: DefaultValues }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(defaultValues)

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          brandColors: { primary: form.primaryColor, secondary: form.secondaryColor },
        }),
      })
      if (!res.ok) throw new Error('Failed to save')
      router.push('/dashboard')
      router.refresh()
    } catch {
      alert('Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Field label="Business name" required>
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          placeholder="e.g. Zara Lagos"
          className={inputClass}
        />
      </Field>

      <Field label="Description" hint="What do you sell? Who are you?">
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="e.g. Premium women's fashion for the modern African woman"
          className={inputClass}
        />
      </Field>

      <Field label="Category">
        <select
          value={form.category}
          onChange={(e) => update('category', e.target.value)}
          className={inputClass}
        >
          <option value="">Select a category</option>
          {categoryOptions.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Field>

      <Field label="Target audience">
        <input
          type="text"
          value={form.targetAudience}
          onChange={(e) => update('targetAudience', e.target.value)}
          placeholder="e.g. Women aged 25–40 in Lagos"
          className={inputClass}
        />
      </Field>

      <Field label="Brand tone">
        <div className="flex flex-wrap gap-2">
          {toneOptions.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => update('tone', t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors capitalize ${
                form.tone === t
                  ? 'bg-(--color-primary) text-(--color-primary-foreground) border-(--color-primary)'
                  : 'border-(--color-border) hover:bg-(--color-muted)'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Primary color">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={form.primaryColor}
              onChange={(e) => update('primaryColor', e.target.value)}
              className="w-10 h-10 rounded cursor-pointer border border-(--color-border)"
            />
            <span className="text-sm text-(--color-muted-foreground)">{form.primaryColor}</span>
          </div>
        </Field>

        <Field label="Secondary color">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={form.secondaryColor}
              onChange={(e) => update('secondaryColor', e.target.value)}
              className="w-10 h-10 rounded cursor-pointer border border-(--color-border)"
            />
            <span className="text-sm text-(--color-muted-foreground)">{form.secondaryColor}</span>
          </div>
        </Field>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-3 rounded-lg font-semibold text-(--color-primary-foreground) bg-(--color-primary) hover:bg-(--color-primary-hover) transition-colors disabled:opacity-50"
      >
        {saving ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  )
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string
  hint?: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium">
        {label}
        {required && <span className="text-(--color-primary) ml-0.5">*</span>}
      </label>
      {hint && <p className="text-xs text-(--color-muted-foreground)">{hint}</p>}
      {children}
    </div>
  )
}

const inputClass =
  'w-full px-3 py-2 rounded-lg border border-(--color-border) bg-white text-sm focus:outline-none focus:ring-2 focus:ring-(--color-primary) focus:border-transparent'
