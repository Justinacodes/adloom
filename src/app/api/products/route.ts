import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const business = await prisma.business.findUnique({ where: { clerkUserId: userId } })
  if (!business) return NextResponse.json([])

  const products = await prisma.product.findMany({
    where: { businessId: business.id },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(products)
}

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const business = await prisma.business.findUnique({ where: { clerkUserId: userId } })
  if (!business) return NextResponse.json({ error: 'Business not found' }, { status: 404 })

  const body = await req.json()
  const { name, description, category, price, imageUrl, isActive } = body

  if (!name?.trim()) {
    return NextResponse.json({ error: 'Product name is required' }, { status: 400 })
  }

  const product = await prisma.product.create({
    data: {
      businessId: business.id,
      name: name.trim(),
      description: description?.trim() || null,
      category: category?.trim() || null,
      price: price != null && price !== '' ? parseFloat(price) : null,
      imageUrl: imageUrl?.trim() || null,
      isActive: isActive ?? true,
    },
  })

  return NextResponse.json(product, { status: 201 })
}
