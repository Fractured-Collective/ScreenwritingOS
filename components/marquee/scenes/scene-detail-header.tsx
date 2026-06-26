'use client'

import { useState, useTransition } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { updateScene } from '@/app/actions/scenes'
import { SCENE_TYPE_CONFIG, SCENE_STATUS_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Scene, SceneStatus, SceneType } from '@/lib/types'

interface SceneDetailHeaderProps {
  scene: Scene
  projectId: string
}

export function SceneDetailHeader({ scene, projectId }: SceneDetailHeaderProps) {
  const [, startTransition] = useTransition()
  const [title, setTitle] = useState(scene.title)
  const [sceneNumber, setSceneNumber] = useState(scene.scene_number ?? '')
  const [episodeNumber, setEpisodeNumber] = useState(scene.episode_number?.toString() ?? '')
  const [estimatedMinutes, setEstimatedMinutes] = useState(scene.estimated_minutes?.toString() ?? '')

  function save(updates: Parameters<typeof updateScene>[2]) {
    startTransition(async () => {
      await updateScene(scene.id, projectId, updates)
    })
  }

  const typeCfg = SCENE_TYPE_CONFIG[scene.scene_type]
  const statusCfg = SCENE_STATUS_CONFIG[scene.status]

  return (
    <div className="space-y-3 pb-4 border-b border-border">
      <div className="flex items-center gap-2 flex-wrap">
        {/* Scene number */}
        <input
          className="font-mono text-sm bg-muted/30 border border-border/40 rounded px-2 py-1 w-20 outline-none focus:border-marquee-gold/50"
          value={sceneNumber}
          onChange={e => setSceneNumber(e.target.value)}
          onBlur={() => save({ scene_number: sceneNumber.trim() || null })}
          placeholder="Sc #"
        />

        {/* Title */}
        <input
          className="font-heading text-xl font-semibold bg-transparent border-none outline-none focus:underline underline-offset-4 decoration-border flex-1 min-w-48"
          value={title}
          onChange={e => setTitle(e.target.value)}
          onBlur={() => { if (title.trim() && title !== scene.title) save({ title: title.trim() }) }}
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {/* Status */}
        <Select value={scene.status} onValueChange={(v) => save({ status: v as SceneStatus })}>
          <SelectTrigger className={cn('h-7 text-xs w-32 border-0', statusCfg.bg, statusCfg.text)}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(['idea', 'outlined', 'drafting', 'written', 'final'] as SceneStatus[]).map(s => (
              <SelectItem key={s} value={s}>
                <span className={SCENE_STATUS_CONFIG[s].text}>{SCENE_STATUS_CONFIG[s].label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Scene type */}
        <Select value={scene.scene_type} onValueChange={(v) => save({ scene_type: v as SceneType })}>
          <SelectTrigger className={cn('h-7 text-xs w-36 border-0', typeCfg.bg, typeCfg.text)}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(['present', 'flashback', 'flashforward', 'dream'] as SceneType[]).map(t => (
              <SelectItem key={t} value={t}>
                <span className={SCENE_TYPE_CONFIG[t].text}>{SCENE_TYPE_CONFIG[t].label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Episode # */}
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground">Ep.</span>
          <input
            className="font-mono text-xs bg-muted/30 border border-border/40 rounded px-2 py-1 w-12 outline-none focus:border-marquee-gold/50"
            value={episodeNumber}
            onChange={e => setEpisodeNumber(e.target.value)}
            onBlur={() => save({ episode_number: episodeNumber ? parseInt(episodeNumber) : null })}
            placeholder="—"
            type="number"
            min="1"
          />
        </div>

        {/* Minutes */}
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground">Min.</span>
          <input
            className="font-mono text-xs bg-muted/30 border border-border/40 rounded px-2 py-1 w-14 outline-none focus:border-marquee-gold/50"
            value={estimatedMinutes}
            onChange={e => setEstimatedMinutes(e.target.value)}
            onBlur={() => save({ estimated_minutes: estimatedMinutes ? parseFloat(estimatedMinutes) : null })}
            placeholder="—"
            type="number"
            min="0"
            step="0.5"
          />
        </div>
      </div>
    </div>
  )
}
