'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { KanbanCard } from './kanban-card'
import { SCENE_STATUS_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { SceneStatus, SceneWithCharacters } from '@/lib/types'

interface KanbanColumnProps {
  status: SceneStatus
  scenes: SceneWithCharacters[]
  projectId: string
}

export function KanbanColumn({ status, scenes, projectId }: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id: status })
  const cfg = SCENE_STATUS_CONFIG[status]

  return (
    <div className="flex flex-col min-w-[220px] max-w-[260px]">
      <div className="flex items-center gap-2 mb-3 px-1">
        <span className={cn('text-xs font-semibold uppercase tracking-wider', cfg.text)}>
          {cfg.label}
        </span>
        <span className="text-xs text-muted-foreground ml-auto">{scenes.length}</span>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 rounded border border-border/30 p-2 space-y-2 min-h-[120px] transition-colors',
          isOver ? 'bg-muted/30 border-marquee-gold/30' : 'bg-background/40'
        )}
      >
        <SortableContext items={scenes.map(s => s.id)} strategy={verticalListSortingStrategy}>
          {scenes.map(scene => (
            <KanbanCard key={scene.id} scene={scene} projectId={projectId} />
          ))}
        </SortableContext>
      </div>
    </div>
  )
}
