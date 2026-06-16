export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-(--color-muted)">
      <div className="mb-8">
        <span className="text-3xl font-bold text-(--color-primary)">Adloom</span>
      </div>
      {children}
    </div>
  )
}
