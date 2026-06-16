import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import ProductList from './ProductList'

export const metadata = {
  title: 'Products — Adloom',
  description: 'Manage your product catalog',
}

export default async function ProductsPage() {
  const { userId } = await auth()

  const business = userId
    ? await prisma.business.findUnique({ where: { clerkUserId: userId } })
    : null

  const products = business
    ? await prisma.product.findMany({
        where: { businessId: business.id },
        orderBy: { createdAt: 'desc' },
      })
    : []

  // Serialize to plain objects (dates → strings) for client component
  const serialized = products.map((p) => ({
    ...p,
    price: p.price,
    createdAt: p.createdAt.toISOString(),
    updatedAt: undefined as unknown as undefined,
  }))

  return (
    <div className="p-8">
      <ProductList initialProducts={serialized} />
    </div>
  )
}
