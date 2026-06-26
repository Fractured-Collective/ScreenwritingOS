import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { IdeasBoard } from '@/components/marquee/ideas/ideas-board'
import { NewIdeaForm } from '@/components/marquee/ideas/new-idea-form'

export default async function IdeasPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: ideas }, { data: characters }] = await Promise.all([
    supabase.from('ideas').select('*').eq('project_id', id).order('created_at', { ascending: false }),
    supabase.from('characters').select('id, name').eq('project_id', id).order('name'),
  ])

  if (!ideas) notFound()

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-heading text-xl font-semibold">Ideas</h2>
      </div>

      <div className="mb-6">
        <NewIdeaForm projectId={id} />
      </div>

      <IdeasBoard ideas={ideas} projectId={id} characters={characters ?? []} />
    </div>
  )
}
