'use client'

import { useRouter } from 'next/navigation'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { SCENE_TYPE_CONFIG, SCENE_STATUS_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { SceneWithCharacters } from '@/lib/types'

interface ScenesTableProps {
  scenes: SceneWithCharacters[]
  projectId: string
}

export function ScenesTable({ scenes, projectId }: ScenesTableProps) {
  const router = useRouter()

  if (scenes.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground text-sm">
        No scenes yet. Add your first scene.
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent border-border/50">
          <TableHead className="text-xs uppercase tracking-wider text-muted-foreground w-16">#</TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Title</TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Status</TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Type</TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Characters</TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-muted-foreground text-right w-16">Min</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {scenes.map(scene => {
          const typeCfg = SCENE_TYPE_CONFIG[scene.scene_type]
          const statusCfg = SCENE_STATUS_CONFIG[scene.status]
          return (
            <TableRow
              key={scene.id}
              className="cursor-pointer hover:bg-muted/30 border-border/30"
              onClick={() => router.push(`/projects/${projectId}/scenes/${scene.id}`)}
            >
              <TableCell className="py-2.5 text-sm text-muted-foreground font-mono">
                {scene.scene_number ?? '—'}
              </TableCell>
              <TableCell className="py-2.5 font-medium max-w-xs truncate">{scene.title}</TableCell>
              <TableCell className="py-2.5">
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', statusCfg.bg, statusCfg.text)}>
                  {statusCfg.label}
                </span>
              </TableCell>
              <TableCell className="py-2.5">
                <span className={cn('flex items-center gap-1.5 text-xs', typeCfg.text)}>
                  <span className={cn('size-1.5 rounded-full', typeCfg.dot)} />
                  {typeCfg.label}
                </span>
              </TableCell>
              <TableCell className="py-2.5">
                <div className="flex flex-wrap gap-1">
                  {scene.characters.slice(0, 3).map(c => (
                    <span key={c.id} className="text-xs bg-muted/50 text-muted-foreground px-1.5 py-0.5 rounded">
                      {c.name}
                    </span>
                  ))}
                  {scene.characters.length > 3 && (
                    <span className="text-xs text-muted-foreground">+{scene.characters.length - 3}</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="py-2.5 text-right text-sm text-muted-foreground font-mono">
                {scene.estimated_minutes ?? '—'}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
