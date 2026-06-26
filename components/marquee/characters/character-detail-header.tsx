'use client'

import { useState, useTransition } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { updateCharacter } from '@/app/actions/characters'
import { CHARACTER_ROLE_LABELS, CHARACTER_STATUS_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Character, CharacterRole, CharacterStatus } from '@/lib/types'

interface CharacterDetailHeaderProps {
  character: Character
  projectId: string
}

export function CharacterDetailHeader({ character, projectId }: CharacterDetailHeaderProps) {
  const [, startTransition] = useTransition()
  const [name, setName] = useState(character.name)
  const [description, setDescription] = useState(character.description ?? '')

  function save(updates: Parameters<typeof updateCharacter>[2]) {
    startTransition(async () => {
      await updateCharacter(character.id, projectId, updates)
    })
  }

  const statusCfg = CHARACTER_STATUS_CONFIG[character.status]

  return (
    <div className="space-y-4 pb-4 border-b border-border">
      <div className="flex items-start gap-3 flex-wrap">
        {/* Editable name */}
        <input
          className="font-heading text-2xl font-semibold bg-transparent border-none outline-none focus:underline underline-offset-4 decoration-border flex-1 min-w-48"
          value={name}
          onChange={e => setName(e.target.value)}
          onBlur={() => { if (name.trim() && name !== character.name) save({ name: name.trim() }) }}
        />

        {/* Role select */}
        <Select
          value={character.role}
          onValueChange={(v) => save({ role: v as CharacterRole })}
        >
          <SelectTrigger className="h-7 text-xs w-36 border-border/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(CHARACTER_ROLE_LABELS) as [CharacterRole, string][]).map(([val, label]) => (
              <SelectItem key={val} value={val}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status select */}
        <Select
          value={character.status}
          onValueChange={(v) => save({ status: v as CharacterStatus })}
        >
          <SelectTrigger className={cn('h-7 text-xs w-32 border-0', statusCfg.bg, statusCfg.text)}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(CHARACTER_STATUS_CONFIG) as [CharacterStatus, typeof CHARACTER_STATUS_CONFIG[CharacterStatus]][]).map(([val, cfg]) => (
              <SelectItem key={val} value={val}>
                <span className={cfg.text}>{cfg.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Textarea
        value={description}
        onChange={e => setDescription(e.target.value)}
        onBlur={() => save({ description: description.trim() || null })}
        placeholder="Character description…"
        className="text-sm text-muted-foreground bg-transparent border-border/40 resize-none"
        rows={2}
      />
    </div>
  )
}
