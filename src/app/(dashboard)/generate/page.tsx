import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import GenerateForm from './GenerateForm'

export const metadata = {
  title: 'Generate Content — Adloom',
  description: 'Generate AI marketing content from your product catalog',
}

export default async function GeneratePage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const business = userId
    ? await prisma.business.findUnique({ where: { clerkUserId: userId } })
    : null

  // No business profile yet — nudge them to settings
  if (!business) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="text-6xl mb-4">⚙️</div>
        <h1 className="text-2xl font-bold mb-2">Set up your business profile first</h1>
        <p className="text-(--color-muted-foreground) text-sm max-w-xs mb-6">
          Adloom uses your brand name, tone, and colors to generate on-brand content.
          Complete your settings before generating.
        </p>
        <Link
          href="/settings"
          className="px-5 py-2.5 rounded-xl bg-(--color-primary) text-(--color-primary-foreground) font-semibold text-sm hover:bg-(--color-primary-hover) transition-colors"
        >
          Go to settings
        </Link>
      </div>
    )
  }

  const products = await prisma.product.findMany({
    where: { businessId: business.id, isActive: true },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      category: true,
      price: true,
      imageUrl: true,
      description: true,
    },
  })

  // No active products — nudge them to add products
  if (products.length === 0) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="text-6xl mb-4">📦</div>
        <h1 className="text-2xl font-bold mb-2">Add products first</h1>
        <p className="text-(--color-muted-foreground) text-sm max-w-xs mb-6">
          You need at least one active product for Adloom to generate content about. Add your
          catalog and come back here.
        </p>
        <Link
          href="/products"
          className="px-5 py-2.5 rounded-xl bg-(--color-primary) text-(--color-primary-foreground) font-semibold text-sm hover:bg-(--color-primary-hover) transition-colors"
        >
          Add products
        </Link>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Generate content</h1>
        <p className="text-(--color-muted-foreground) mt-1 text-sm">
          Pick a product and format — Adloom will craft an on-brand image for {business.name}.
        </p>
      </div>

      <GenerateForm
        products={products}
        businessName={business.name}
      />
    </div>
  )
}
