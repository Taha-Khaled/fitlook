import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

/** A spinning loader. Decorative: whatever is loading says so in text (or `aria-busy`). */
export function Spinner({ className }: Readonly<{ className?: string }>) {
  return <Loader2 aria-hidden="true" data-slot="spinner" className={cn('size-4 animate-spin', className)} />
}

/** A page-sized loader, shown while a page loads (route `loading.tsx`). */
export function PageSpinner({ label }: Readonly<{ label: string }>) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[40vh] items-center justify-center gap-3 text-muted-foreground">
      <Spinner className="size-6" />
      <span>{label}</span>
    </div>
  )
}
