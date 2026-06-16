'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Generation = {
  id: string
  prompt: string
  imageUrl: string
  type: string
  status: string
  createdAt: string
  metadata?: {
    productName?: string
    customNote?: string
    seed?: number
  } | null
}

const TYPE_LABELS: Record<string, string> = {
  FLYER: 'Flyer',
  SOCIAL_POST: 'Social Post',
  BANNER: 'Banner',
}

export default function GalleryClient({
  initialGenerations,
}: {
  initialGenerations: Generation[]
}) {
  const router = useRouter()
  const [generations, setGenerations] = useState<Generation[]>(initialGenerations)
  const [selectedGen, setSelectedGen] = useState<Generation | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete(id: string) {
    if (!window.confirm('Are you sure you want to delete this generation?')) return

    setDeletingId(id)
    try {
      const res = await fetch(`/api/generations/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')

      setGenerations((prev) => prev.filter((g) => g.id !== id))
      if (selectedGen?.id === id) {
        setSelectedGen(null)
      }
      router.refresh()
    } catch (err) {
      alert('Error deleting generation. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  function handleDownload(gen: Generation) {
    const a = document.createElement('a')
    a.href = gen.imageUrl
    a.download = `adloom-${gen.type.toLowerCase()}-${gen.id}.jpg`
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  if (generations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-2xl border border-(--color-border)">
        <div className="text-6xl mb-4 opacity-30">🖼️</div>
        <h2 className="text-xl font-semibold mb-2">No generations yet</h2>
        <p className="text-(--color-muted-foreground) text-sm max-w-sm mb-6">
          Head over to the Generate tab to create your first piece of AI marketing content.
        </p>
        <button
          onClick={() => router.push('/generate')}
          className="px-6 py-3 rounded-xl bg-(--color-primary) text-(--color-primary-foreground) font-semibold hover:bg-(--color-primary-hover) transition-colors"
        >
          ✨ Generate content
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {generations.map((gen) => (
          <div
            key={gen.id}
            className="group relative bg-white rounded-xl overflow-hidden border border-(--color-border) shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col"
            onClick={() => setSelectedGen(gen)}
          >
            {/* Image Thumbnail */}
            <div className="aspect-square bg-(--color-muted) relative overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gen.imageUrl}
                alt={gen.metadata?.productName || 'Generated content'}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              {/* Type Badge */}
              <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider rounded-md">
                {TYPE_LABELS[gen.type] || gen.type}
              </div>
            </div>

            {/* Meta */}
            <div className="p-3 flex flex-col gap-1">
              <p className="font-medium text-sm truncate">
                {gen.metadata?.productName || 'Custom Generation'}
              </p>
              <p className="text-xs text-(--color-muted-foreground)">
                {new Date(gen.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {selectedGen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm"
          onClick={() => setSelectedGen(null)}
        >
          <div
            className="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-4xl w-full max-h-full flex flex-col md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image side */}
            <div className="flex-1 bg-(--color-muted) relative flex items-center justify-center min-h-[300px] md:min-h-[500px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedGen.imageUrl}
                alt="Full size"
                className="max-w-full max-h-[80vh] object-contain"
              />
            </div>

            {/* Details side */}
            <div className="w-full md:w-80 flex flex-col border-l border-(--color-border) shrink-0 bg-white max-h-[80vh] overflow-y-auto">
              <div className="p-5 flex-1 space-y-6">
                <div>
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-bold text-lg">
                      {selectedGen.metadata?.productName || 'Generated Image'}
                    </h3>
                    <button
                      onClick={() => setSelectedGen(null)}
                      className="text-(--color-muted-foreground) hover:bg-(--color-muted) w-8 h-8 rounded-full flex items-center justify-center -mr-2"
                    >
                      ✕
                    </button>
                  </div>
                  <p className="text-xs text-(--color-muted-foreground) font-medium uppercase tracking-wide">
                    {TYPE_LABELS[selectedGen.type] || selectedGen.type}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-(--color-muted-foreground) uppercase tracking-wide mb-2">
                    Date Created
                  </p>
                  <p className="text-sm">
                    {new Date(selectedGen.createdAt).toLocaleString()}
                  </p>
                </div>

                {selectedGen.metadata?.customNote && (
                  <div>
                    <p className="text-xs font-semibold text-(--color-muted-foreground) uppercase tracking-wide mb-2">
                      Custom Note
                    </p>
                    <p className="text-sm italic text-(--color-foreground)">
                      "{selectedGen.metadata.customNote}"
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-xs font-semibold text-(--color-muted-foreground) uppercase tracking-wide mb-2">
                    AI Prompt
                  </p>
                  <p className="text-sm text-(--color-foreground) bg-(--color-muted) p-3 rounded-lg leading-relaxed">
                    {selectedGen.prompt}
                  </p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-5 border-t border-(--color-border) bg-white space-y-3 shrink-0">
                <button
                  onClick={() => handleDownload(selectedGen)}
                  className="w-full py-2.5 bg-(--color-primary) text-(--color-primary-foreground) rounded-xl font-semibold text-sm hover:bg-(--color-primary-hover) transition-colors flex items-center justify-center gap-2"
                >
                  <span>⬇</span> Download Image
                </button>
                <button
                  onClick={() => handleDelete(selectedGen.id)}
                  disabled={deletingId === selectedGen.id}
                  className="w-full py-2.5 border border-red-200 text-red-600 rounded-xl font-semibold text-sm hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  {deletingId === selectedGen.id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
