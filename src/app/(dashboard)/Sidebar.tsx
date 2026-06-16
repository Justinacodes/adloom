'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '▦' },
  { href: '/products', label: 'Products', icon: '📦' },
  { href: '/generate', label: 'Generate', icon: '✨' },
  { href: '/gallery', label: 'Gallery', icon: '🖼️' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-60 flex flex-col bg-white border-r border-(--color-border) shrink-0">
      <div className="px-6 py-5 border-b border-(--color-border)">
        <span className="text-xl font-bold text-(--color-primary)">Adloom</span>
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-(--color-primary) text-(--color-primary-foreground)'
                  : 'text-(--color-muted-foreground) hover:bg-(--color-muted) hover:text-(--color-foreground)'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-(--color-border)">
        <UserButton />
      </div>
    </aside>
  )
}
