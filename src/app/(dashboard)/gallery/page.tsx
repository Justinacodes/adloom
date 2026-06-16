import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import GalleryClient from './GalleryClient'

export default async function GalleryPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const business = await prisma.business.findUnique({
    where: { clerkUserId: userId },
    select: { id: true, onboarded: true },
  })

  if (!business || !business.onboarded) {
    redirect('/settings')
  }

  const generations = await prisma.generation.findMany({
    where: { businessId: business.id },
    orderBy: { createdAt: 'desc' },
  })

  // We need to parse metadata to pass a clean object to the client
  // since Prisma Json type can be tricky over RSC boundaries
  const safeGenerations = generations.map((g) => ({
    id: g.id,
    prompt: g.prompt,
    imageUrl: g.imageUrl || '',
    type: g.type,
    status: g.status,
    createdAt: g.createdAt.toISOString(),
    metadata: g.metadata as any,
  }))

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="flex flex-col mb-8 gap-1">
        <h1 className="text-3xl font-bold">Gallery</h1>
        <p className="text-(--color-muted-foreground) text-sm">
          Browse, download, and manage all your generated marketing assets.
        </p>
      </div>

      <GalleryClient initialGenerations={safeGenerations} />
    </div>
  )
}
