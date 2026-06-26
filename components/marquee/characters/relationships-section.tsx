'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Trash2, Plus } from 'lucide-react'
import { createRelationship, deleteRelationship, createRelationshipArc, deleteRelationshipArc } from '@/app/actions/relationships'
import { RELATIONSHIP_TYPE_LABELS } from '@/lib/constants'
import type { Character, CharacterRelationship, RelationshipHistory, RelationshipType } from '@/lib/types'

interface RelationshipsSectionProps {
  character: Character
  relationships: (CharacterRelationship & { related_character: Pick<Character, 'id' | 'name' | 'role'> })[]
  arcs: (RelationshipHistory & { related_character: Pick<Character, 'id' | 'name'> })[]
  allCharacters: Pick<Character, 'id' | 'name'>[]
  projectId: string
}

export function RelationshipsSection({
  character, relationships, arcs, allCharacters, projectId,
}: RelationshipsSectionProps) {
  const [isPending, startTransition] = useTransition()
  const [relatedId, setRelatedId] = useState('')
  const [relType, setRelType] = useState<RelationshipType>('friend')

  const [arcRelatedId, setArcRelatedId] = useState('')
  const [arcType, setArcType] = useState<RelationshipType>('friend')
  const [arcLabel, setArcLabel] = useState('')
  const [arcNotes, setArcNotes] = useState('')

  const otherCharacters = allCharacters.filter(c => c.id !== character.id)

  function handleAddRelationship(e: React.FormEvent) {
    e.preventDefault()
    if (!relatedId) return
    startTransition(async () => {
      await createRelationship({
        character_id: character.id,
        related_character_id: relatedId,
        relationship_type: relType,
        project_id: projectId,
      })
      setRelatedId('')
    })
  }

  function handleDeleteRelationship(id: string) {
    startTransition(async () => {
      await deleteRelationship(id, character.id, projectId)
    })
  }

  function handleAddArc(e: React.FormEvent) {
    e.preventDefault()
    if (!arcRelatedId) return
    startTransition(async () => {
      await createRelationshipArc({
        character_id: character.id,
        related_character_id: arcRelatedId,
        relationship_type: arcType,
        arc_label: arcLabel.trim() || undefined,
        notes: arcNotes.trim() || undefined,
        project_id: projectId,
      })
      setArcRelatedId('')
      setArcLabel('')
      setArcNotes('')
    })
  }

  function handleDeleteArc(id: string) {
    startTransition(async () => {
      await deleteRelationshipArc(id, character.id, projectId)
    })
  }

  return (
    <div className="space-y-6">
      {/* Current relationships */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Relationships</h3>

        {relationships.length > 0 && (
          <div className="rounded border border-border/40 divide-y divide-border/30">
            {relationships.map(rel => (
              <div key={rel.id} className="flex items-center gap-2 px-3 py-2 group hover:bg-muted/20">
                <span className="text-xs text-muted-foreground w-24 shrink-0">
                  {RELATIONSHIP_TYPE_LABELS[rel.relationship_type]}
                </span>
                <span className="text-sm font-medium flex-1">{rel.related_character.name}</span>
                <button
                  onClick={() => handleDeleteRelationship(rel.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddRelationship} className="flex gap-2">
          <Select value={relatedId} onValueChange={(v) => { if (v) setRelatedId(v) }}>
            <SelectTrigger className="h-8 text-xs flex-1">
              <SelectValue placeholder="Character…" />
            </SelectTrigger>
            <SelectContent>
              {otherCharacters.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={relType} onValueChange={(v) => setRelType(v as RelationshipType)}>
            <SelectTrigger className="h-8 text-xs w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.entries(RELATIONSHIP_TYPE_LABELS) as [RelationshipType, string][]).map(([val, label]) => (
                <SelectItem key={val} value={val}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="submit" size="sm" variant="outline" disabled={isPending || !relatedId} className="h-8 shrink-0">
            <Plus className="size-3" />
          </Button>
        </form>
      </div>

      {/* Relationship arcs */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Relationship Arcs</h3>
        <p className="text-xs text-muted-foreground">Track how relationships evolve across the story.</p>

        {arcs.length > 0 && (
          <div className="rounded border border-border/40 divide-y divide-border/30">
            {arcs.map(arc => (
              <div key={arc.id} className="flex items-start gap-2 px-3 py-2 group hover:bg-muted/20">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{arc.related_character.name}</span>
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-muted-foreground">{RELATIONSHIP_TYPE_LABELS[arc.relationship_type]}</span>
                  </div>
                  {arc.arc_label && <p className="text-xs text-marquee-gold mt-0.5">{arc.arc_label}</p>}
                  {arc.notes && <p className="text-xs text-muted-foreground mt-0.5">{arc.notes}</p>}
                </div>
                <button
                  onClick={() => handleDeleteArc(arc.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive mt-0.5"
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddArc} className="space-y-2">
          <div className="flex gap-2">
            <Select value={arcRelatedId} onValueChange={(v) => { if (v) setArcRelatedId(v) }}>
              <SelectTrigger className="h-8 text-xs flex-1">
                <SelectValue placeholder="Character…" />
              </SelectTrigger>
              <SelectContent>
                {otherCharacters.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={arcType} onValueChange={(v) => setArcType(v as RelationshipType)}>
              <SelectTrigger className="h-8 text-xs w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(RELATIONSHIP_TYPE_LABELS) as [RelationshipType, string][]).map(([val, label]) => (
                  <SelectItem key={val} value={val}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Input
              value={arcLabel}
              onChange={e => setArcLabel(e.target.value)}
              placeholder="Arc label (e.g. friendship arc)"
              className="h-8 text-xs flex-1"
            />
            <Input
              value={arcNotes}
              onChange={e => setArcNotes(e.target.value)}
              placeholder="Notes"
              className="h-8 text-xs flex-1"
            />
            <Button type="submit" size="sm" variant="outline" disabled={isPending || !arcRelatedId} className="h-8 shrink-0">
              <Plus className="size-3" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
