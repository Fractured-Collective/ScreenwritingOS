import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { CharactersTable } from '@/components/marquee/characters/characters-table'
import { NewCharacterModal } from '@/components/marquee/characters/new-character-modal'
import type { CharacterWithSceneCount } from '@/lib/types'

export default async function CharactersPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: characters } = await supabase
    .from('characters')
    .select(`
      *,
      scene_count:scene_characters(count)
    `)
    .eq('project_id', id)
    .order('name')

  if (!characters) notFound()

  const withCounts: CharacterWithSceneCount[] = characters.map(c => ({
    ...c,
    scene_count: (c.scene_count as unknown as { count: number }[])[0]?.count ?? 0,
  }))

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-heading text-xl font-semibold">Characters</h2>
        <NewCharacterModal projectId={id} />
      </div>
      <CharactersTable characters={withCounts} projectId={id} />
    </div>
  )
}
