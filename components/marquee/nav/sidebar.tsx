'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Users, Film, Lightbulb, LayoutDashboard, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { FeedbackDialog } from '@/components/marquee/feedback/feedback-dialog'

interface SidebarProps {
  projectId: string
  projectName: string
}

const navItems = [
  { label: 'Overview', href: '', icon: LayoutDashboard },
  { label: 'Codex', href: '/codex', icon: BookOpen },
  { label: 'Characters', href: '/characters', icon: Users },
  { label: 'Scenes', href: '/scenes', icon: Film },
  { label: 'Ideas', href: '/ideas', icon: Lightbulb },
]

export function Sidebar({ projectId, projectName }: SidebarProps) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const base = `/projects/${projectId}`

  return (
    <aside className="w-56 shrink-0 flex flex-col h-screen bg-sidebar border-r border-sidebar-border">
      {/* Wordmark */}
      <div className="px-4 pt-5 pb-4">
        <Link href="/" className="block group">
          <span className="font-heading text-xl font-bold text-marquee-oxblood group-hover:text-marquee-crimson transition-colors block leading-none"
            style={{ textDecoration: 'underline', textDecorationColor: 'oklch(0.73 0.11 78)', textUnderlineOffset: '4px' }}>
            Marquee
          </span>
          <span className="text-[10px] tracking-[0.2em] uppercase text-marquee-gold font-sans font-medium mt-0.5 block">
            Stories, Staged.
          </span>
        </Link>
      </div>

      <Separator className="bg-sidebar-border" />

      {/* Project name */}
      <div className="px-4 py-3">
        <p className="text-[11px] uppercase tracking-widest text-sidebar-foreground/40 font-medium mb-1">Project</p>
        <p className="text-sm text-sidebar-foreground font-medium truncate">{projectName}</p>
      </div>

      <Separator className="bg-sidebar-border" />

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {navItems.map(({ label, href, icon: Icon }) => {
          const to = `${base}${href}`
          const active = href === ''
            ? pathname === base || pathname === `${base}/`
            : pathname.startsWith(to)

          return (
            <Link
              key={label}
              href={to}
              className={cn(
                'flex items-center gap-2.5 px-2.5 py-1.5 rounded text-sm transition-colors',
                active
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4 space-y-2">
        <Separator className="bg-sidebar-border" />
        <FeedbackDialog projectId={projectId} />
        <Separator className="bg-sidebar-border" />
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors"
          >
            <BookOpen className="size-3" />
            All Projects
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="size-6 text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <Sun className="size-3 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute size-3 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </div>
    </aside>
  )
}
