'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createProject } from '@/app/actions/projects'
import type { ProjectType } from '@/lib/types'
import { Plus } from 'lucide-react'

interface NewProjectModalProps {
  trigger?: React.ReactNode
  onSuccess?: (projectId: string) => void
}

export function NewProjectModal({ trigger, onSuccess }: NewProjectModalProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const [name, setName] = useState('')
  const [type, setType] = useState<ProjectType>('film')
  const [numEpisodes, setNumEpisodes] = useState('')
  const [episodeLength, setEpisodeLength] = useState('')
  const [logline, setLogline] = useState('')

  const isSeries = type === 'series' || type === 'limited_series'

  function reset() {
    setName('')
    setType('film')
    setNumEpisodes('')
    setEpisodeLength('')
    setLogline('')
    setError(null)
  }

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

      setOpen(false)
      reset()
      if (onSuccess && result.data) {
        onSuccess(result.data.id)
      } else if (result.data) {
        router.push(`/projects/${result.data.id}`)
      }
    })
  }

  return (
    <>
      <div onClick={() => setOpen(true)}>
        {trigger ?? (
          <Button size="sm" className="bg-marquee-crimson hover:bg-marquee-oxblood text-marquee-cream">
            <Plus className="size-3.5" />
            New Project
          </Button>
        )}
      </div>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset() }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">New Project</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="proj-name">Title</Label>
              <Input
                id="proj-name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Untitled Project"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-type">Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as ProjectType)}>
                <SelectTrigger id="proj-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="film">Film</SelectItem>
                  <SelectItem value="limited_series">Limited Series</SelectItem>
                  <SelectItem value="series">Series</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isSeries && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="proj-eps">Episodes</Label>
                  <Input
                    id="proj-eps"
                    type="number"
                    min="1"
                    value={numEpisodes}
                    onChange={e => setNumEpisodes(e.target.value)}
                    placeholder="e.g. 8"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="proj-len">Ep. length (min)</Label>
                  <Input
                    id="proj-len"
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
              <Label htmlFor="proj-logline">Logline</Label>
              <Textarea
                id="proj-logline"
                value={logline}
                onChange={e => setLogline(e.target.value)}
                placeholder="One sentence: who wants what and why it's hard."
                rows={3}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending || !name.trim()}
                className="bg-marquee-crimson hover:bg-marquee-oxblood text-marquee-cream"
              >
                {isPending ? 'Creating…' : 'Create Project'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
