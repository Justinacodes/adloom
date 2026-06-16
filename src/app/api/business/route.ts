import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { name, description, category, targetAudience, tone, brandColors } = body

  if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 })

  const business = await prisma.business.upsert({
    where: { clerkUserId: userId },
    update: { name, description, category, targetAudience, tone, brandColors, onboarded: true },
    create: { clerkUserId: userId, name, description, category, targetAudience, tone, brandColors, onboarded: true },
  })

  return NextResponse.json(business)
}

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const business = await prisma.business.findUnique({ where: { clerkUserId: userId } })
  return NextResponse.json(business)
}
