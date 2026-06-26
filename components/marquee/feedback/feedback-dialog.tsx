'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import Link from 'next/link'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { createFeedback } from '@/app/actions/feedback'

interface FeedbackDialogProps {
  projectId: string
}

export function FeedbackDialog({ projectId }: FeedbackDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [category, setCategory] = useState<'bug' | 'design' | 'feature_idea' | 'other'>('bug')
  const [content, setContent] = useState('')

  function reset() {
    setCategory('bug')
    setContent('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return

    startTransition(async () => {
      await createFeedback({
        project_id: projectId,
        page_path: window.location.pathname,
        category,
        content: content.trim(),
      })
      setOpen(false)
      reset()
      toast.success('Logged. Thanks.')
    })
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs text-marquee-gold hover:underline decoration-marquee-crimson underline-offset-2 transition-colors text-left"
      >
        Feedback
      </button>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset() }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading">Send Feedback</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="fb-category">Category</Label>
              <Select value={category} onValueChange={(v) => { if (v) setCategory(v as typeof category) }}>
                <SelectTrigger id="fb-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bug">Bug</SelectItem>
                  <SelectItem value="design">Design issue</SelectItem>
                  <SelectItem value="feature_idea">Feature idea</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fb-content">What&apos;s bugging you…</Label>
              <Textarea
                id="fb-content"
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="What's bugging you…"
                rows={4}
                required
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <Link
                href="/feedback"
                className="text-xs text-muted-foreground hover:text-marquee-gold transition-colors"
                onClick={() => setOpen(false)}
              >
                View all feedback →
              </Link>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isPending || !content.trim()}
                  className="bg-marquee-crimson hover:bg-marquee-oxblood text-marquee-cream"
                >
                  {isPending ? 'Sending…' : 'Send'}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
