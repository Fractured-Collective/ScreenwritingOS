import { PROJECT_TYPE_LABELS } from '@/lib/constants'
import type { ProjectType } from '@/lib/types'
import { Badge } from '@/components/ui/badge'

interface ProjectHeaderProps {
  name: string
  type: ProjectType
}

export function ProjectHeader({ name, type }: ProjectHeaderProps) {
  return (
    <header className="h-12 border-b border-border flex items-center gap-3 px-6 bg-background/80 backdrop-blur-sm">
      <h1 className="font-heading font-semibold text-base text-foreground truncate">{name}</h1>
      <Badge variant="outline" className="text-[10px] uppercase tracking-wider shrink-0 border-border/60">
        {PROJECT_TYPE_LABELS[type]}
      </Badge>
    </header>
  )
}
