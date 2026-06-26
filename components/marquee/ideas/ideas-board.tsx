'use client'

import { useState } from 'react'
import { IdeaCard } from './idea-card'
import { IDEA_CATEGORY_LABELS, IDEA_CATEGORY_CONFIG } from '@/lib/constants'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import type { Idea, Character, IdeaCategory, IdeaStatus } from '@/lib/types'

interface IdeasBoardProps {
  ideas: Idea[]
  projectId: string
  characters: Pick<Character, 'id' | 'name'>[]
}

const CATEGORIES: IdeaCategory[] = ['scene', 'character', 'world', 'dialogue', 'other']

export function IdeasBoard({ ideas, projectId, characters }: IdeasBoardProps) {
  const [statusFilter, setStatusFilter] = useState<IdeaStatus | 'all'>('open')

  const filtered = ideas.filter(idea =>
    statusFilter === 'all' ? true : idea.status === statusFilter
  )

  const byCategory = CATEGORIES.reduce<Record<IdeaCategory, Idea[]>>(
    (acc, cat) => {
      acc[cat] = filtered.filter(i => i.category === cat)
      return acc
    },
    {} as Record<IdeaCategory, Idea[]>
  )

  const nonEmpty = CATEGORIES.filter(cat => byCategory[cat].length > 0)

  return (
    <div className="space-y-6">
      <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as IdeaStatus | 'all')}>
        <TabsList className="h-8">
          <TabsTrigger value="open" className="h-7 text-xs">Open</TabsTrigger>
          <TabsTrigger value="moved" className="h-7 text-xs">Moved</TabsTrigger>
          <TabsTrigger value="archived" className="h-7 text-xs">Archived</TabsTrigger>
          <TabsTrigger value="all" className="h-7 text-xs">All</TabsTrigger>
        </TabsList>
      </Tabs>

      {nonEmpty.length === 0 && (
        <div className="text-center py-12 text-sm text-muted-foreground">
          No ideas {statusFilter !== 'all' ? `with status "${statusFilter}"` : ''} yet.
        </div>
      )}

      {nonEmpty.map(category => {
        const cfg = IDEA_CATEGORY_CONFIG[category]
        return (
          <div key={category}>
            <h3 className={cn('text-xs font-semibold uppercase tracking-widest mb-3', cfg.text)}>
              {IDEA_CATEGORY_LABELS[category]}
              <span className="ml-2 text-muted-foreground font-normal normal-case tracking-normal">
                ({byCategory[category].length})
              </span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {byCategory[category].map(idea => (
                <IdeaCard key={idea.id} idea={idea} projectId={projectId} characters={characters} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
