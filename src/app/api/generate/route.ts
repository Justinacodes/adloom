import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// ─── Content type config ───────────────────────────────────────────────────────

const CONTENT_TYPES = {
  FLYER: {
    width: 1024,
    height: 1024,
    label: 'marketing flyer',
    layout: 'square, portrait-friendly',
  },
  SOCIAL_POST: {
    width: 1024,
    height: 1024,
    label: 'social media post',
    layout: 'square, Instagram and Facebook ready',
  },
  BANNER: {
    width: 1792,
    height: 1024,
    label: 'promotional banner',
    layout: 'wide horizontal, landscape',
  },
} as const

type ContentType = keyof typeof CONTENT_TYPES

// ─── Prompt builder ───────────────────────────────────────────────────────────

function buildPrompt(
  business: {
    name: string
    description: string | null
    category: string | null
    tone: string
    brandColors: unknown
  },
  product: {
    name: string
    description: string | null
    price: number | null
    category: string | null
  },
  type: ContentType,
  customNote?: string | null
): string {
  const colors = business.brandColors as { primary?: string; secondary?: string } | null
  const cfg = CONTENT_TYPES[type]

  const parts = [
    `A professional ${cfg.label} advertisement`,
    `for a ${business.category ?? 'retail'} brand called "${business.name}"`,
    business.description ? `(${business.description})` : '',
    `showcasing the product "${product.name}"`,
    product.description ? `which is ${product.description}` : '',
    product.price != null ? `priced at ₦${product.price.toLocaleString()}` : '',
    `Visual style: ${business.tone}, modern, premium`,
    colors?.primary ? `primary brand color ${colors.primary}` : '',
    colors?.secondary ? `with accent color ${colors.secondary}` : '',
    `${cfg.layout} format`,
    'high quality product photography aesthetic, clean background, professional lighting',
    'no text, no words, no watermarks',
    customNote ? customNote : '',
  ]

  // Trim to 300 chars — shorter prompts are more reliable with Pollinations
  return parts
    .map((s) => s.trim())
    .filter(Boolean)
    .join('. ')
    .slice(0, 300)
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: { productId?: string; type?: string; customNote?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { productId, type = 'FLYER', customNote } = body

  if (!productId) {
    return NextResponse.json({ error: 'productId is required' }, { status: 400 })
  }
  if (!Object.keys(CONTENT_TYPES).includes(type)) {
    return NextResponse.json({ error: 'Invalid content type' }, { status: 400 })
  }

  // Load business
  const business = await prisma.business.findUnique({ where: { clerkUserId: userId } })
  if (!business) {
    return NextResponse.json(
      { error: 'Business profile not found. Please complete your settings first.' },
      { status: 404 }
    )
  }

  // Load product (verify ownership via businessId)
  const product = await prisma.product.findFirst({
    where: { id: productId, businessId: business.id, isActive: true },
  })
  if (!product) {
    return NextResponse.json({ error: 'Product not found or inactive' }, { status: 404 })
  }

  const cfg = CONTENT_TYPES[type as ContentType]
  const prompt = buildPrompt(business, product, type as ContentType, customNote)
  const seed = Math.floor(Math.random() * 999_999)

  // Build Pollinations.AI URL (free, no API key needed).
  // We do NOT fetch this server-side — Pollinations URLs are permanent and the
  // browser fetches the image directly (client-side, no server timeout).
  const pollinationsUrl =
    `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}` +
    `?width=${cfg.width}&height=${cfg.height}&model=turbo&seed=${seed}`

  // Save Generation record immediately — status COMPLETED because the URL is always valid
  const generation = await prisma.generation.create({
    data: {
      businessId: business.id,
      prompt,
      imageUrl: pollinationsUrl,
      type,
      status: 'COMPLETED',
      metadata: {
        productId,
        productName: product.name,
        seed,
        customNote: customNote ?? null,
      },
    },
  })

  return NextResponse.json({ generation })
}
