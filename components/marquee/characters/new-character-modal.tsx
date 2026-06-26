'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createCharacter } from '@/app/actions/characters'
import type { CharacterRole } from '@/lib/types'
import { Plus } from 'lucide-react'

interface NewCharacterModalProps {
  projectId: string
}

export function NewCharacterModal({ projectId }: NewCharacterModalProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const [name, setName] = useState('')
  const [role, setRole] = useState<CharacterRole>('supporting')
  const [description, setDescription] = useState('')

  function reset() {
    setName('')
    setRole('supporting')
    setDescription('')
    setError(null)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setError(null)

    startTransition(async () => {
      const result = await createCharacter({
        project_id: projectId,
        name: name.trim(),
        role,
        description: description.trim() || undefined,
      })

      if (result.error) {
        setError(result.error)
        return
      }

      const savedName = name.trim()
      const savedId = result.data?.id

      setOpen(false)
      reset()
      router.refresh()

      if (savedId) {
        toast.custom((t) => (
          <div className="flex items-center gap-3 bg-card border border-border rounded-md px-3 py-2.5 shadow-lg text-foreground">
            <span className="text-sm flex-1">Created {savedName}.</span>
            <button
              onClick={() => { toast.dismiss(t); router.push(`/projects/${projectId}/characters/${savedId}`) }}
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
        New Character
      </Button>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset() }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">New Character</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="char-name">Name</Label>
              <Input
                id="char-name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Character name"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="char-role">Role</Label>
              <Select value={role} onValueChange={(v) => setRole(v as CharacterRole)}>
                <SelectTrigger id="char-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="protagonist">Protagonist</SelectItem>
                  <SelectItem value="antagonist">Antagonist</SelectItem>
                  <SelectItem value="supporting">Supporting</SelectItem>
                  <SelectItem value="minor">Minor</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="char-desc">Description</Label>
              <Textarea
                id="char-desc"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Brief description of this character…"
                rows={3}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button
                type="submit"
                disabled={isPending || !name.trim()}
                className="bg-marquee-crimson hover:bg-marquee-oxblood text-marquee-cream"
              >
                {isPending ? 'Creating…' : 'Create Character'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
