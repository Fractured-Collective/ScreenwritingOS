import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/marquee/nav/sidebar'
import { ProjectHeader } from '@/components/marquee/nav/project-header'

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: project } = await supabase
    .from('projects')
    .select('id, name, type')
    .eq('id', id)
    .single()

  if (!project) notFound()

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar projectId={project.id} projectName={project.name} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ProjectHeader name={project.name} type={project.type} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
