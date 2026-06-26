import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { CodexEditor } from '@/components/marquee/codex/codex-editor'

export default async function CodexPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: projectId } = await params
  const supabase = await createClient()

  const { data: project } = await supabase
    .from('projects')
    .select('id, codex_content, codex_updated_at')
    .eq('id', projectId)
    .single()

  if (!project) notFound()

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-semibold mb-1">Project Codex</h1>
        <p className="text-xs text-muted-foreground">This will inform the AI parser in Phase 2.</p>
      </div>
      <CodexEditor
        projectId={projectId}
        initialContent={project.codex_content ?? ''}
        updatedAt={project.codex_updated_at ?? null}
      />
    </div>
  )
}
