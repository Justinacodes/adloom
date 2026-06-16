import Link from 'next/link'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

export default async function DashboardPage() {
  const { userId } = await auth()

  const [business, productCount, generationCount] = await Promise.all([
    userId ? prisma.business.findUnique({ where: { clerkUserId: userId } }) : null,
    userId
      ? prisma.product.count({
          where: { business: { clerkUserId: userId }, isActive: true },
        })
      : 0,
    userId
      ? prisma.generation.count({ where: { business: { clerkUserId: userId } } })
      : 0,
  ])

  const steps = [
    {
      href: '/settings',
      label: 'Set up your business profile and brand colors',
      done: !!business?.onboarded,
    },
    {
      href: '/products',
      label: 'Add your first products',
      done: productCount > 0,
    },
    {
      href: '/generate',
      label: 'Generate your first piece of content',
      done: generationCount > 0,
    },
  ]

  const allDone = steps.every((s) => s.done)

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">
          {business?.name ? `Welcome, ${business.name}` : 'Dashboard'}
        </h1>
        <p className="text-(--color-muted-foreground) mt-1">
          {allDone
            ? 'Your account is fully set up. Keep creating great content!'
            : "Here's what's left to get you started."}
        </p>
      </div>

      {/* Stats */}
      {business && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <StatCard label="Products" value={productCount} href="/products" />
          <StatCard label="Generations" value={generationCount} href="/gallery" />
          <StatCard
            label="Brand tone"
            value={business.tone ?? '—'}
            href="/settings"
            capitalize
          />
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <ActionCard href="/products" icon="📦" title="Manage Products" description="Add and edit your product catalog" />
        <ActionCard href="/generate" icon="✨" title="Generate Content" description="Create flyers and social media posts" />
        <ActionCard href="/gallery" icon="🖼️" title="View Gallery" description="Browse your generated content" />
      </div>

      {/* Setup checklist — hide when all done */}
      {!allDone && (
        <div className="p-6 rounded-xl bg-white border border-(--color-border)">
          <h2 className="font-semibold mb-1">Get started</h2>
          <p className="text-sm text-(--color-muted-foreground) mb-4">
            Complete these steps to set up your account
          </p>
          <ol className="space-y-3 text-sm">
            {steps.map((step, i) => (
              <li key={step.href} className="flex items-center gap-3">
                <span
                  className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-semibold shrink-0 ${
                    step.done
                      ? 'bg-(--color-primary) text-(--color-primary-foreground)'
                      : 'bg-(--color-muted) text-(--color-muted-foreground)'
                  }`}
                >
                  {step.done ? '✓' : i + 1}
                </span>
                <Link
                  href={step.href}
                  className={`transition-colors ${
                    step.done
                      ? 'line-through text-(--color-muted-foreground)'
                      : 'hover:text-(--color-primary)'
                  }`}
                >
                  {step.label}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  href,
  capitalize,
}: {
  label: string
  value: string | number
  href: string
  capitalize?: boolean
}) {
  return (
    <Link
      href={href}
      className="p-5 rounded-xl bg-white border border-(--color-border) hover:border-(--color-primary) transition-colors"
    >
      <p className="text-sm text-(--color-muted-foreground)">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${capitalize ? 'capitalize' : ''}`}>{value}</p>
    </Link>
  )
}

function ActionCard({
  href,
  icon,
  title,
  description,
}: {
  href: string
  icon: string
  title: string
  description: string
}) {
  return (
    <Link
      href={href}
      className="p-6 rounded-xl bg-white border border-(--color-border) hover:border-(--color-primary) transition-colors group"
    >
      <div className="text-2xl mb-2">{icon}</div>
      <h3 className="font-semibold group-hover:text-(--color-primary) transition-colors">{title}</h3>
      <p className="text-sm text-(--color-muted-foreground) mt-1">{description}</p>
    </Link>
  )
}
