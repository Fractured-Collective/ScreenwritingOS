'use client'

import { useRouter } from 'next/navigation'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { CHARACTER_ROLE_LABELS, CHARACTER_STATUS_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { CharacterWithSceneCount } from '@/lib/types'

interface CharactersTableProps {
  characters: CharacterWithSceneCount[]
  projectId: string
}

export function CharactersTable({ characters, projectId }: CharactersTableProps) {
  const router = useRouter()

  if (characters.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground text-sm">
        No characters yet. Add your first character.
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent border-border/50">
          <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Name</TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Role</TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Status</TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-muted-foreground text-right">Scenes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {characters.map(char => {
          const statusCfg = CHARACTER_STATUS_CONFIG[char.status]
          return (
            <TableRow
              key={char.id}
              className="cursor-pointer hover:bg-muted/30 border-border/30"
              onClick={() => router.push(`/projects/${projectId}/characters/${char.id}`)}
            >
              <TableCell className="font-medium py-2.5">{char.name}</TableCell>
              <TableCell className="py-2.5 text-sm text-muted-foreground">
                {CHARACTER_ROLE_LABELS[char.role]}
              </TableCell>
              <TableCell className="py-2.5">
                <span className={cn(
                  'inline-flex items-center text-xs px-2 py-0.5 rounded-full font-medium',
                  statusCfg.bg, statusCfg.text
                )}>
                  {statusCfg.label}
                </span>
              </TableCell>
              <TableCell className="py-2.5 text-right text-sm text-muted-foreground">
                {char.scene_count}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
