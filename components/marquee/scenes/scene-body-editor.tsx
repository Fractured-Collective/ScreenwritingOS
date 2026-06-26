'use client'

import { useState, useTransition, useCallback, useRef } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { updateScene } from '@/app/actions/scenes'
import { syncSceneCharacters } from '@/app/actions/scene-characters'
import { CHARACTER_ROLE_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Scene, Character } from '@/lib/types'

interface SceneBodyEditorProps {
  scene: Scene
  projectId: string
  allCharacters: Pick<Character, 'id' | 'name' | 'role'>[]
  assignedCharacterIds: string[]
}

export function SceneBodyEditor({
  scene, projectId, allCharacters, assignedCharacterIds: initialAssigned,
}: SceneBodyEditorProps) {
  const [, startTransition] = useTransition()
  const [synopsis, setSynopsis] = useState(scene.synopsis ?? '')
  const [screenplayText, setScreenplayText] = useState(scene.screenplay_text ?? '')
  const [assignedIds, setAssignedIds] = useState<Set<string>>(new Set(initialAssigned))

  const synopsisRef = useRef(synopsis)
  const screenplayRef = useRef(screenplayText)
  synopsisRef.current = synopsis
  screenplayRef.current = screenplayText

  const saveSynopsis = useCallback(() => {
    const val = synopsisRef.current.trim() || null
    if (val === (scene.synopsis ?? null)) return
    startTransition(async () => {
      await updateScene(scene.id, projectId, { synopsis: val })
    })
  }, [scene.id, scene.synopsis, projectId])

  const saveScreenplay = useCallback(() => {
    const val = screenplayRef.current.trim() || null
    if (val === (scene.screenplay_text ?? null)) return
    startTransition(async () => {
      await updateScene(scene.id, projectId, { screenplay_text: val })
    })
  }, [scene.id, scene.screenplay_text, projectId])

  function toggleCharacter(charId: string) {
    setAssignedIds(prev => {
      const next = new Set(prev)
      next.has(charId) ? next.delete(charId) : next.add(charId)
      return next
    })
    const next = new Set(assignedIds)
    next.has(charId) ? next.delete(charId) : next.add(charId)
    startTransition(async () => {
      await syncSceneCharacters(scene.id, Array.from(next), projectId)
    })
  }

  return (
    <div className="space-y-6">
      {/* Synopsis */}
      <div className="space-y-2">
        <Label className="text-xs uppercase tracking-widest text-muted-foreground">Synopsis</Label>
        <Textarea
          value={synopsis}
          onChange={e => setSynopsis(e.target.value)}
          onBlur={saveSynopsis}
          placeholder="What happens in this scene…"
          rows={3}
          className="resize-none text-sm"
        />
      </div>

      {/* Characters */}
      <div className="space-y-2">
        <Label className="text-xs uppercase tracking-widest text-muted-foreground">Characters</Label>
        <div className="flex flex-wrap gap-2">
          {allCharacters.map(char => {
            const assigned = assignedIds.has(char.id)
            return (
              <button
                key={char.id}
                onClick={() => toggleCharacter(char.id)}
                className={cn(
                  'text-xs px-2.5 py-1 rounded-full border transition-colors',
                  assigned
                    ? 'bg-marquee-crimson/20 border-marquee-crimson/40 text-marquee-crimson'
                    : 'bg-muted/30 border-border/40 text-muted-foreground hover:border-border'
                )}
              >
                {char.name}
                <span className="ml-1 opacity-60">{CHARACTER_ROLE_LABELS[char.role][0]}</span>
              </button>
            )
          })}
          {allCharacters.length === 0 && (
            <p className="text-xs text-muted-foreground">No characters in this project yet.</p>
          )}
        </div>
      </div>

      {/* Screenplay text */}
      <div className="space-y-2">
        <Label className="text-xs uppercase tracking-widest text-muted-foreground">
          Screenplay Text
          <span className="ml-2 text-muted-foreground/50 normal-case tracking-normal">
            (plain text — formatted editor in Phase 2)
          </span>
        </Label>
        <Textarea
          value={screenplayText}
          onChange={e => setScreenplayText(e.target.value)}
          onBlur={saveScreenplay}
          placeholder={"INT. LOCATION - DAY\n\nAction description...\n\nCHARACTER\nDialogue..."}
          rows={20}
          className="font-mono text-sm resize-y"
        />
      </div>
    </div>
  )
}
