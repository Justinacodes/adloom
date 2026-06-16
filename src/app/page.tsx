import Link from 'next/link'
import { Show, UserButton } from '@clerk/nextjs'

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Nav */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-(--color-border)">
        <span className="text-2xl font-bold text-(--color-primary)">Adloom</span>
        <nav className="flex items-center gap-3">
          <Show when="signed-out">
            <Link
              href="/sign-in"
              className="px-4 py-2 text-sm font-medium rounded-lg border border-(--color-border) hover:bg-(--color-muted) transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="px-4 py-2 text-sm font-medium rounded-lg text-(--color-primary-foreground) bg-(--color-primary) hover:bg-(--color-primary-hover) transition-colors"
            >
              Get started
            </Link>
          </Show>
          <Show when="signed-in">
            <Link
              href="/dashboard"
              className="px-4 py-2 text-sm font-medium rounded-lg text-(--color-primary-foreground) bg-(--color-primary) hover:bg-(--color-primary-hover) transition-colors"
            >
              Dashboard
            </Link>
            <UserButton />
          </Show>
        </nav>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 gap-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium bg-(--color-muted) text-(--color-secondary) border border-(--color-border)">
          <span className="w-2 h-2 rounded-full bg-(--color-secondary) inline-block" />
          AI-powered content for ecommerce
        </div>

        <h1 className="text-5xl font-bold max-w-3xl leading-tight tracking-tight">
          Create stunning marketing content{' '}
          <span className="text-(--color-primary)">from your product catalog</span>
        </h1>

        <p className="text-lg text-(--color-muted-foreground) max-w-xl">
          Upload your products, set your brand, and let Adloom generate
          flyers, social posts, and banners — perfectly on-brand, every time.
        </p>

        <div className="flex items-center gap-4">
          <Show when="signed-out">
            <Link
              href="/sign-up"
              className="px-6 py-3 rounded-lg font-semibold text-(--color-primary-foreground) bg-(--color-primary) hover:bg-(--color-primary-hover) transition-colors"
            >
              Start for free
            </Link>
            <Link
              href="/sign-in"
              className="px-6 py-3 rounded-lg font-semibold border border-(--color-border) hover:bg-(--color-muted) transition-colors"
            >
              Sign in
            </Link>
          </Show>
          <Show when="signed-in">
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-lg font-semibold text-(--color-primary-foreground) bg-(--color-primary) hover:bg-(--color-primary-hover) transition-colors"
            >
              Go to dashboard
            </Link>
          </Show>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 w-full max-w-4xl text-left">
          {features.map((f) => (
            <div key={f.title} className="p-6 rounded-xl border border-(--color-border) bg-(--color-surface)">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold mb-1">{f.title}</h3>
              <p className="text-sm text-(--color-muted-foreground)">{f.description}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="text-center py-6 text-sm text-(--color-muted-foreground) border-t border-(--color-border)">
        &copy; {new Date().getFullYear()} Adloom. Built for ecommerce businesses.
      </footer>
    </div>
  )
}

const features = [
  {
    icon: '🗂️',
    title: 'Your knowledge base',
    description:
      'Add your products, brand colors, and tone. Adloom learns your business so every piece of content stays on-brand.',
  },
  {
    icon: '🤖',
    title: 'AI-powered generation',
    description:
      'Claude reads your catalog and crafts precise prompts. DALL-E 3 turns them into professional flyers and posts.',
  },
  {
    icon: '⚡',
    title: 'Ready in seconds',
    description:
      'No design skills needed. Generate a sale flyer, new arrival post, or seasonal banner in under a minute.',
  },
]
