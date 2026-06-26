import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProjectCard } from '@/components/marquee/dashboard/project-card'
import { NewProjectModal } from '@/components/marquee/dashboard/new-project-modal'
import { Moon, Sun } from 'lucide-react'
import type { ProjectWithCounts } from '@/lib/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: projects } = await supabase
    .from('projects')
    .select(`
      *,
      character_count:characters(count),
      scene_count:scenes(count),
      idea_count:ideas(count)
    `)
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })

  if (!projects || projects.length === 0) redirect('/onboarding')

  const projectsWithCounts: ProjectWithCounts[] = projects.map(p => ({
    ...p,
    character_count: (p.character_count as unknown as { count: number }[])[0]?.count ?? 0,
    scene_count: (p.scene_count as unknown as { count: number }[])[0]?.count ?? 0,
    idea_count: (p.idea_count as unknown as { count: number }[])[0]?.count ?? 0,
  }))

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div>
            <span
              className="font-heading text-lg font-bold text-marquee-oxblood"
              style={{ textDecoration: 'underline', textDecorationColor: 'oklch(0.73 0.11 78)', textUnderlineOffset: '4px' }}
            >
              Marquee
            </span>
          </div>
          <NewProjectModal />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <h2 className="font-heading text-2xl font-semibold mb-6">Your Projects</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectsWithCounts.map(p => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </main>
    </div>
  )
}
