'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Link from 'next/link'
import { SCENE_TYPE_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { SceneWithCharacters } from '@/lib/types'

interface KanbanCardProps {
  scene: SceneWithCharacters
  projectId: string
  isDragOverlay?: boolean
}

export function KanbanCard({ scene, projectId, isDragOverlay = false }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: scene.id,
    data: { status: scene.status, kanbanOrder: scene.kanban_order },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const typeCfg = SCENE_TYPE_CONFIG[scene.scene_type]

  const content = (
    <div
      className={cn(
        'bg-card border border-border/50 rounded p-2.5 space-y-1.5 cursor-pointer select-none',
        isDragging && 'opacity-40',
        isDragOverlay && 'shadow-lg rotate-1',
        !isDragOverlay && 'hover:border-marquee-gold/30 transition-colors'
      )}
    >
      <div className="flex items-start gap-1.5">
        <span className={cn('size-1.5 rounded-full mt-1.5 shrink-0', typeCfg.dot)} />
        <p className="text-sm font-medium leading-snug flex-1 min-w-0">{scene.title}</p>
      </div>

      {scene.scene_number && (
        <p className="text-xs text-muted-foreground font-mono pl-3">#{scene.scene_number}</p>
      )}

      {scene.characters.length > 0 && (
        <div className="flex flex-wrap gap-1 pl-3">
          {scene.characters.slice(0, 3).map(c => (
            <span key={c.id} className="text-[10px] bg-muted/50 text-muted-foreground px-1.5 py-0.5 rounded">
              {c.name}
            </span>
          ))}
          {scene.characters.length > 3 && (
            <span className="text-[10px] text-muted-foreground">+{scene.characters.length - 3}</span>
          )}
        </div>
      )}

      {scene.estimated_minutes && (
        <p className="text-[10px] text-muted-foreground pl-3">{scene.estimated_minutes} min</p>
      )}
    </div>
  )

  if (isDragOverlay) return content

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Link href={`/projects/${projectId}/scenes/${scene.id}`} onClick={e => e.stopPropagation()}>
        {content}
      </Link>
    </div>
  )
}
