import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const resolvedParams = await params
  const { id } = resolvedParams

  const business = await prisma.business.findUnique({ where: { clerkUserId: userId } })
  if (!business) {
    return NextResponse.json({ error: 'Business not found' }, { status: 404 })
  }

  const generation = await prisma.generation.findUnique({ where: { id } })
  if (!generation) {
    return NextResponse.json({ error: 'Generation not found' }, { status: 404 })
  }

  if (generation.businessId !== business.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  await prisma.generation.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
