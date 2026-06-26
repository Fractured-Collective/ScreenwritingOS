import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { SceneDetailHeader } from '@/components/marquee/scenes/scene-detail-header'
import { SceneBodyEditor } from '@/components/marquee/scenes/scene-body-editor'

export default async function SceneDetailPage({
  params,
}: {
  params: Promise<{ id: string; sceneId: string }>
}) {
  const { id: projectId, sceneId } = await params
  const supabase = await createClient()

  const [{ data: scene }, { data: allChars }, { data: sceneChars }] = await Promise.all([
    supabase.from('scenes').select('*').eq('id', sceneId).single(),
    supabase.from('characters').select('id, name, role').eq('project_id', projectId).order('name'),
    supabase.from('scene_characters').select('character_id').eq('scene_id', sceneId),
  ])

  if (!scene) notFound()

  const assignedCharacterIds = (sceneChars ?? []).map(sc => sc.character_id)

  return (
    <div className="p-6 max-w-4xl space-y-6">
      <SceneDetailHeader scene={scene} projectId={projectId} />
      <SceneBodyEditor
        scene={scene}
        projectId={projectId}
        allCharacters={allChars ?? []}
        assignedCharacterIds={assignedCharacterIds}
      />
    </div>
  )
}
