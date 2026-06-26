import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PROJECT_TYPE_LABELS } from '@/lib/constants'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Users, Film, Lightbulb, Clock } from 'lucide-react'

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: project }, { count: charCount }, { count: sceneCount }, { count: ideaCount }] =
    await Promise.all([
      supabase.from('projects').select('*').eq('id', id).single(),
      supabase.from('characters').select('*', { count: 'exact', head: true }).eq('project_id', id),
      supabase.from('scenes').select('*', { count: 'exact', head: true }).eq('project_id', id),
      supabase.from('ideas').select('*', { count: 'exact', head: true }).eq('project_id', id).eq('status', 'open'),
    ])

  if (!project) notFound()

  const stats = [
    { label: 'Characters', value: charCount ?? 0, icon: Users, href: `/projects/${id}/characters` },
    { label: 'Scenes', value: sceneCount ?? 0, icon: Film, href: `/projects/${id}/scenes` },
    { label: 'Open Ideas', value: ideaCount ?? 0, icon: Lightbulb, href: `/projects/${id}/ideas` },
  ]

  const createdDate = new Date(project.created_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <div className="p-6 max-w-3xl space-y-6">
      {/* Project meta */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="font-heading text-2xl font-semibold">{project.name}</h2>
          <Badge variant="outline" className="text-xs uppercase tracking-wider">
            {PROJECT_TYPE_LABELS[project.type as keyof typeof PROJECT_TYPE_LABELS]}
          </Badge>
        </div>

        {project.logline && (
          <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">{project.logline}</p>
        )}

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {project.num_episodes && (
            <span>{project.num_episodes} episodes</span>
          )}
          {project.episode_length_minutes && (
            <span className="flex items-center gap-1">
              <Clock className="size-3" />
              {project.episode_length_minutes} min / ep
            </span>
          )}
          <span>Created {createdDate}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, href }) => (
          <a key={label} href={href}>
            <Card className="hover:border-marquee-gold/40 transition-colors cursor-pointer">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Icon className="size-4 text-muted-foreground" />
                </div>
                <div className="font-heading text-3xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </CardContent>
            </Card>
          </a>
        ))}
      </div>
    </div>
  )
}
