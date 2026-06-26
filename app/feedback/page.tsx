import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { FeedbackResolveToggle } from '@/components/marquee/feedback/feedback-resolve-toggle'
import type { Feedback } from '@/lib/types'

export default async function FeedbackPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: rows } = await supabase
    .from('feedback')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const items = (rows ?? []) as Feedback[]
  const open = items.filter(i => !i.resolved)
  const resolved = items.filter(i => i.resolved)

  function categoryLabel(cat: string) {
    const map: Record<string, string> = {
      bug: 'Bug',
      design: 'Design issue',
      feature_idea: 'Feature idea',
      other: 'Other',
    }
    return map[cat] ?? cat
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto p-8">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="font-heading text-2xl font-semibold">Feedback Log</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {open.length} open · {resolved.length} resolved
            </p>
          </div>
          <Link
            href="/"
            className="text-xs text-marquee-gold hover:text-marquee-crimson transition-colors mt-1"
          >
            ← Dashboard
          </Link>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">No feedback yet.</p>
        ) : (
          <div className="space-y-2">
            {items.map(item => (
              <div
                key={item.id}
                className={`border border-border/50 rounded-md p-4 bg-card transition-opacity ${item.resolved ? 'opacity-50' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] uppercase tracking-widest font-medium px-1.5 py-0.5 bg-muted rounded text-muted-foreground">
                        {categoryLabel(item.category)}
                      </span>
                      {item.page_path && (
                        <span className="text-[10px] text-muted-foreground/50 font-mono truncate max-w-48">
                          {item.page_path}
                        </span>
                      )}
                      <span className="text-[10px] text-muted-foreground/40">
                        {new Date(item.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <p className="text-sm">{item.content}</p>
                  </div>
                  <FeedbackResolveToggle id={item.id} resolved={item.resolved} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
