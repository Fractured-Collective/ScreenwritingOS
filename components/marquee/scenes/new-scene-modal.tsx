'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createScene } from '@/app/actions/scenes'
import type { SceneStatus, SceneType } from '@/lib/types'
import { Plus } from 'lucide-react'

interface NewSceneModalProps {
  projectId: string
  defaultStatus?: SceneStatus
  onCreated?: () => void
}

export function NewSceneModal({ projectId, defaultStatus = 'idea', onCreated }: NewSceneModalProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const [title, setTitle] = useState('')
  const [sceneNumber, setSceneNumber] = useState('')
  const [status, setStatus] = useState<SceneStatus>(defaultStatus)
  const [sceneType, setSceneType] = useState<SceneType>('present')

  function reset() {
    setTitle('')
    setSceneNumber('')
    setStatus(defaultStatus)
    setSceneType('present')
    setError(null)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setError(null)

    startTransition(async () => {
      const result = await createScene({
        project_id: projectId,
        title: title.trim(),
        scene_number: sceneNumber.trim() || undefined,
        status,
        scene_type: sceneType,
      })

      if (result.error) { setError(result.error); return }

      const savedTitle = title.trim()
      const savedId = result.data?.id

      setOpen(false)
      reset()
      onCreated?.()

      if (savedId) {
        toast.custom((t) => (
          <div className="flex items-center gap-3 bg-card border border-border rounded-md px-3 py-2.5 shadow-lg text-foreground">
            <span className="text-sm flex-1">Created {savedTitle}.</span>
            <button
              onClick={() => { toast.dismiss(t); router.push(`/projects/${projectId}/scenes/${savedId}`) }}
              className="text-xs text-marquee-gold hover:text-marquee-crimson transition-colors whitespace-nowrap font-medium"
            >
              Open →
            </button>
            <button
              onClick={() => { toast.dismiss(t); setOpen(true) }}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
            >
              Add another
            </button>
          </div>
        ), { duration: 6000 })
      }
    })
  }

  return (
    <>
      <Button
        size="sm"
        onClick={() => setOpen(true)}
        className="bg-marquee-crimson hover:bg-marquee-oxblood text-marquee-cream"
      >
        <Plus className="size-3.5" />
        New Scene
      </Button>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset() }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading">New Scene</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="scene-title">Title</Label>
              <Input
                id="scene-title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Scene title"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="scene-num">Scene #</Label>
                <Input
                  id="scene-num"
                  value={sceneNumber}
                  onChange={e => setSceneNumber(e.target.value)}
                  placeholder="e.g. 12A"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="scene-type">Type</Label>
                <Select value={sceneType} onValueChange={(v) => setSceneType(v as SceneType)}>
                  <SelectTrigger id="scene-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="flashback">Flashback</SelectItem>
                    <SelectItem value="flashforward">Flash-Forward</SelectItem>
                    <SelectItem value="dream">Dream</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="scene-status">Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as SceneStatus)}>
                <SelectTrigger id="scene-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="idea">Idea</SelectItem>
                  <SelectItem value="outlined">Outlined</SelectItem>
                  <SelectItem value="drafting">Drafting</SelectItem>
                  <SelectItem value="written">Written</SelectItem>
                  <SelectItem value="final">Final</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button
                type="submit"
                disabled={isPending || !title.trim()}
                className="bg-marquee-crimson hover:bg-marquee-oxblood text-marquee-cream"
              >
                {isPending ? 'Creating…' : 'Create Scene'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
