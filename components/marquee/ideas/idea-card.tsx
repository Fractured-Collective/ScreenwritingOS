'use client'

import { useTransition, useState } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { moveIdeaToScene, archiveIdea, restoreIdea, deleteIdea, linkIdeaToCharacter } from '@/app/actions/ideas'
import { IDEA_CATEGORY_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Idea, Character } from '@/lib/types'
import { MoreHorizontal, ArrowRight, User, Archive, RotateCcw, Trash2 } from 'lucide-react'

interface IdeaCardProps {
  idea: Idea
  projectId: string
  characters: Pick<Character, 'id' | 'name'>[]
}

export function IdeaCard({ idea, projectId, characters }: IdeaCardProps) {
  const [isPending, startTransition] = useTransition()
  const [linkOpen, setLinkOpen] = useState(false)
  const categoryCfg = IDEA_CATEGORY_CONFIG[idea.category]

  function handleMoveToScene() {
    startTransition(async () => {
      await moveIdeaToScene(idea.id, projectId, idea.content)
    })
  }

  function handleArchive() {
    startTransition(async () => {
      await archiveIdea(idea.id, projectId)
    })
  }

  function handleRestore() {
    startTransition(async () => {
      await restoreIdea(idea.id, projectId)
    })
  }

  function handleDelete() {
    startTransition(async () => {
      await deleteIdea(idea.id, projectId)
    })
  }

  function handleLinkCharacter(charId: string) {
    setLinkOpen(false)
    startTransition(async () => {
      await linkIdeaToCharacter(idea.id, charId, projectId)
    })
  }

  return (
    <div className={cn(
      'bg-card border border-border/50 rounded p-3 space-y-2 group relative',
      idea.status === 'archived' && 'opacity-50',
      isPending && 'opacity-60',
    )}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm leading-relaxed flex-1">{idea.content}</p>
        <DropdownMenu>
          <DropdownMenuTrigger className="size-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 -mt-0.5 inline-flex items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground">
            <MoreHorizontal className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {idea.status !== 'archived' && (
              <>
                <DropdownMenuItem onClick={handleMoveToScene} className="text-xs">
                  <ArrowRight className="size-3 mr-2" />
                  Move to Scene
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLinkOpen(true)} className="text-xs">
                  <User className="size-3 mr-2" />
                  Link to Character
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleArchive} className="text-xs text-muted-foreground">
                  <Archive className="size-3 mr-2" />
                  Archive
                </DropdownMenuItem>
              </>
            )}
            {idea.status === 'archived' && (
              <DropdownMenuItem onClick={handleRestore} className="text-xs">
                <RotateCcw className="size-3 mr-2" />
                Restore
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleDelete} className="text-xs text-destructive focus:text-destructive">
              <Trash2 className="size-3 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className={cn('text-[10px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wide', categoryCfg.bg, categoryCfg.text)}>
          {idea.category}
        </span>
        {idea.status === 'moved' && (
          <span className="text-[10px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wide bg-emerald-600/10 text-emerald-500">
            moved
          </span>
        )}
      </div>

      {/* Character link popup */}
      {linkOpen && (
        <div className="absolute inset-x-0 top-full mt-1 z-10 bg-popover border border-border rounded shadow-lg p-2">
          <p className="text-xs text-muted-foreground mb-1.5">Link to character:</p>
          <div className="space-y-0.5">
            {characters.map(c => (
              <button
                key={c.id}
                onClick={() => handleLinkCharacter(c.id)}
                className="w-full text-left text-xs px-2 py-1 rounded hover:bg-muted transition-colors"
              >
                {c.name}
              </button>
            ))}
          </div>
          <button onClick={() => setLinkOpen(false)} className="text-xs text-muted-foreground mt-1.5 w-full text-center hover:text-foreground">
            Cancel
          </button>
        </div>
      )}
    </div>
  )
}
