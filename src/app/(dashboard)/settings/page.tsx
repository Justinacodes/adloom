import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import SettingsForm from './SettingsForm'

export default async function SettingsPage() {
  const { userId } = await auth()
  const business = userId
    ? await prisma.business.findUnique({ where: { clerkUserId: userId } })
    : null

  const colors = business?.brandColors as { primary?: string; secondary?: string } | null

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Business settings</h1>
        <p className="text-(--color-muted-foreground) mt-1">
          This is your knowledge base — Adloom uses this to generate on-brand content.
        </p>
      </div>
      <SettingsForm
        defaultValues={{
          name: business?.name ?? '',
          description: business?.description ?? '',
          category: business?.category ?? '',
          targetAudience: business?.targetAudience ?? '',
          tone: business?.tone ?? 'professional',
          primaryColor: colors?.primary ?? '#e64a19',
          secondaryColor: colors?.secondary ?? '#1b5e3b',
        }}
      />
    </div>
  )
}
