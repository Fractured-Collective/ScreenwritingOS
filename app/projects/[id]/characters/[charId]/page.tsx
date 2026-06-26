import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { CharacterDetailHeader } from '@/components/marquee/characters/character-detail-header'
import { AttributesSection } from '@/components/marquee/characters/attributes-section'
import { RelationshipsSection } from '@/components/marquee/characters/relationships-section'
import { CharacterScenesSection } from '@/components/marquee/characters/character-scenes-section'
import { Separator } from '@/components/ui/separator'

export default async function CharacterDetailPage({
  params,
}: {
  params: Promise<{ id: string; charId: string }>
}) {
  const { id: projectId, charId } = await params
  const supabase = await createClient()

  const [
    { data: character },
    { data: attributes },
    { data: relationships },
    { data: arcs },
    { data: allChars },
  ] = await Promise.all([
    supabase.from('characters').select('*').eq('id', charId).single(),
    supabase.from('character_attributes').select('*').eq('character_id', charId).order('created_at', { ascending: false }),
    supabase.from('character_relationships').select('*, related_character:characters!related_character_id(id, name, role)').eq('character_id', charId),
    supabase.from('relationship_history').select('*, related_character:characters!related_character_id(id, name)').eq('character_id', charId).order('created_at', { ascending: false }),
    supabase.from('characters').select('id, name').eq('project_id', projectId).neq('id', charId).order('name'),
  ])

  if (!character) notFound()

  // Fetch scenes this character appears in
  const { data: sceneJoins } = await supabase
    .from('scene_characters')
    .select('scene:scenes(id, title, scene_number, status, scene_type)')
    .eq('character_id', charId)

  type SceneRow = { id: string; title: string; scene_number: string | null; status: string; scene_type: string }
  const scenes = (sceneJoins ?? [])
    .flatMap(j => (Array.isArray(j.scene) ? j.scene : j.scene ? [j.scene] : []))
    .filter(Boolean) as SceneRow[] as Parameters<typeof CharacterScenesSection>[0]['scenes']

  return (
    <div className="p-6 max-w-3xl space-y-8">
      <Link
        href={`/projects/${projectId}/characters`}
        className="inline-flex items-center gap-1 text-xs text-marquee-gold hover:text-marquee-crimson transition-colors -mt-2 mb-0"
      >
        <ChevronLeft className="size-3" />
        Characters
      </Link>
      <CharacterDetailHeader character={character} projectId={projectId} />

      <AttributesSection
        attributes={attributes ?? []}
        characterId={charId}
        projectId={projectId}
      />

      <Separator />

      <RelationshipsSection
        character={character}
        relationships={(relationships ?? []) as Parameters<typeof RelationshipsSection>[0]['relationships']}
        arcs={(arcs ?? []) as Parameters<typeof RelationshipsSection>[0]['arcs']}
        allCharacters={allChars ?? []}
        projectId={projectId}
      />

      <Separator />

      <CharacterScenesSection scenes={scenes} projectId={projectId} />
    </div>
  )
}
