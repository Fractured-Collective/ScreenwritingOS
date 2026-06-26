'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createIdea } from '@/app/actions/ideas'
import { IDEA_CATEGORY_LABELS } from '@/lib/constants'
import type { IdeaCategory } from '@/lib/types'
import { Plus } from 'lucide-react'

interface NewIdeaFormProps {
  projectId: string
}

export function NewIdeaForm({ projectId }: NewIdeaFormProps) {
  const [isPending, startTransition] = useTransition()
  const [content, setContent] = useState('')
  const [category, setCategory] = useState<IdeaCategory>('other')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return

    startTransition(async () => {
      await createIdea({ project_id: projectId, content: content.trim(), category })
      setContent('')
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 items-end">
      <div className="flex-1 space-y-1.5">
        <Textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Capture an idea…"
          rows={2}
          className="resize-none text-sm"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              e.currentTarget.form?.requestSubmit()
            }
          }}
        />
      </div>
      <div className="flex flex-col gap-1.5 shrink-0">
        <Select value={category} onValueChange={(v) => setCategory(v as IdeaCategory)}>
          <SelectTrigger className="h-8 text-xs w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(IDEA_CATEGORY_LABELS) as [IdeaCategory, string][]).map(([val, label]) => (
              <SelectItem key={val} value={val}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="submit"
          size="sm"
          disabled={isPending || !content.trim()}
          className="h-8 bg-marquee-crimson hover:bg-marquee-oxblood text-marquee-cream"
        >
          <Plus className="size-3.5" />
          Add
        </Button>
      </div>
    </form>
  )
}
