'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { createAttribute, deleteAttribute } from '@/app/actions/attributes'
import { Trash2, Plus } from 'lucide-react'
import type { CharacterAttribute } from '@/lib/types'
import { cn } from '@/lib/utils'

interface AttributesSectionProps {
  attributes: CharacterAttribute[]
  characterId: string
  projectId: string
}

export function AttributesSection({ attributes, characterId, projectId }: AttributesSectionProps) {
  const [isPending, startTransition] = useTransition()
  const [key, setKey] = useState('')
  const [value, setValue] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!key.trim() || !value.trim()) return
    setError(null)
    startTransition(async () => {
      const result = await createAttribute({
        character_id: characterId,
        project_id: projectId,
        attribute_key: key.trim(),
        attribute_value: value.trim(),
        notes: notes.trim() || undefined,
      })
      if (result.error) { setError(result.error); return }
      setKey('')
      setValue('')
      setNotes('')
    })
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteAttribute(id, characterId, projectId)
    })
  }

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Attributes</h3>

      {attributes.length > 0 && (
        <div className="rounded border border-border/40 divide-y divide-border/30">
          {attributes.map(attr => (
            <div key={attr.id} className="flex items-start gap-2 px-3 py-2 group hover:bg-muted/20 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {attr.attribute_key}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-[10px] px-1.5 py-0 leading-4 border-0',
                      attr.source === 'manual'
                        ? 'bg-stone-500/10 text-stone-400'
                        : 'bg-amber-600/10 text-amber-400'
                    )}
                  >
                    {attr.source === 'manual' ? 'manual' : 'brain dump'}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground/50">
                    {new Date(attr.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm mt-0.5">{attr.attribute_value}</p>
                {attr.notes && <p className="text-xs text-muted-foreground mt-0.5">{attr.notes}</p>}
              </div>
              <button
                onClick={() => handleDelete(attr.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-0.5 mt-0.5"
              >
                <Trash2 className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAdd} className="flex items-end gap-2 flex-wrap">
        <div className="flex-1 min-w-32">
          <Input
            value={key}
            onChange={e => setKey(e.target.value)}
            placeholder="Key (e.g. occupation)"
            className="h-8 text-xs"
          />
        </div>
        <div className="flex-[2] min-w-40">
          <Input
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="Value"
            className="h-8 text-xs"
          />
        </div>
        <div className="flex-1 min-w-28">
          <Input
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Notes (optional)"
            className="h-8 text-xs"
          />
        </div>
        <Button
          type="submit"
          size="sm"
          variant="outline"
          disabled={isPending || !key.trim() || !value.trim()}
          className="h-8 shrink-0"
        >
          <Plus className="size-3" />
          Add
        </Button>
      </form>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
