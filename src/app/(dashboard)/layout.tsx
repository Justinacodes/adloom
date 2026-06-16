import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import Sidebar from './Sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth()
  
  let primary = ''
  let secondary = ''

  if (userId) {
    const business = await prisma.business.findUnique({
      where: { clerkUserId: userId },
      select: { brandColors: true },
    })

    if (business?.brandColors) {
      const colors = business.brandColors as { primary?: string; secondary?: string }
      primary = colors.primary || ''
      secondary = colors.secondary || ''
    }
  }

  return (
    <div className="flex min-h-screen bg-(--color-muted)">
      {/* Dynamic Brand Theme Injection */}
      {(primary || secondary) && (
        <style dangerouslySetInnerHTML={{
          __html: `
            :root {
              ${primary ? `--color-primary: ${primary};` : ''}
              ${primary ? `--color-primary-hover: color-mix(in srgb, ${primary} 85%, black);` : ''}
              ${secondary ? `--color-secondary: ${secondary};` : ''}
              ${secondary ? `--color-secondary-hover: color-mix(in srgb, ${secondary} 85%, black);` : ''}
            }
          `
        }} />
      )}

      <Sidebar />

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
