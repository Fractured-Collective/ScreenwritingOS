'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createProject } from '@/app/actions/projects'
import type { ProjectType } from '@/lib/types'

export function CreateFirstProjectForm() {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const [name, setName] = useState('')
  const [type, setType] = useState<ProjectType>('film')
  const [numEpisodes, setNumEpisodes] = useState('')
  const [episodeLength, setEpisodeLength] = useState('')
  const [logline, setLogline] = useState('')

  const isSeries = type === 'series' || type === 'limited_series'

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setError(null)

    startTransition(async () => {
      const result = await createProject({
        name: name.trim(),
        type,
        num_episodes: numEpisodes ? parseInt(numEpisodes) : null,
        episode_length_minutes: episodeLength ? parseInt(episodeLength) : null,
        logline: logline.trim() || undefined,
      })

      if (result.error) {
        setError(result.error)
        return
      }
      if (result.data) {
        router.push(`/projects/${result.data.id}`)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-base">Project title</Label>
        <Input
          id="name"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. The Long Road Home"
          className="h-11 text-base"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="type" className="text-base">Format</Label>
        <Select value={type} onValueChange={(v) => setType(v as ProjectType)}>
          <SelectTrigger id="type" className="h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="film">Feature Film</SelectItem>
            <SelectItem value="limited_series">Limited Series</SelectItem>
            <SelectItem value="series">Ongoing Series</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isSeries && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="eps">Number of episodes</Label>
            <Input
              id="eps"
              type="number"
              min="1"
              value={numEpisodes}
              onChange={e => setNumEpisodes(e.target.value)}
              placeholder="e.g. 8"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="len">Episode length (min)</Label>
            <Input
              id="len"
              type="number"
              min="1"
              value={episodeLength}
              onChange={e => setEpisodeLength(e.target.value)}
              placeholder="e.g. 45"
            />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="logline" className="text-base">Logline</Label>
        <Textarea
          id="logline"
          value={logline}
          onChange={e => setLogline(e.target.value)}
          placeholder="One sentence: who wants what, and why it's hard to get it."
          rows={3}
        />
        <p className="text-xs text-muted-foreground">You can always edit this later.</p>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        type="submit"
        disabled={isPending || !name.trim()}
        size="lg"
        className="w-full bg-marquee-crimson hover:bg-marquee-oxblood text-marquee-cream"
      >
        {isPending ? 'Creating your project…' : 'Open Marquee →'}
      </Button>
    </form>
  )
}
