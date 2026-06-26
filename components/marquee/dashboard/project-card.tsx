import Link from 'next/link'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PROJECT_TYPE_LABELS } from '@/lib/constants'
import type { ProjectWithCounts } from '@/lib/types'
import { Users, Film, Lightbulb } from 'lucide-react'

interface ProjectCardProps {
  project: ProjectWithCounts
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link href={`/projects/${project.id}`} className="block group">
      <Card className="hover:border-marquee-gold/40 transition-colors bg-card h-full">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-heading font-semibold text-base leading-tight group-hover:text-marquee-gold transition-colors">
              {project.name}
            </h2>
            <Badge variant="outline" className="text-[10px] uppercase tracking-wider shrink-0 border-border/60">
              {PROJECT_TYPE_LABELS[project.type]}
            </Badge>
          </div>
          {project.logline && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{project.logline}</p>
          )}
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
            <span className="flex items-center gap-1">
              <Users className="size-3" />
              {project.character_count}
            </span>
            <span className="flex items-center gap-1">
              <Film className="size-3" />
              {project.scene_count}
            </span>
            <span className="flex items-center gap-1">
              <Lightbulb className="size-3" />
              {project.idea_count}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
