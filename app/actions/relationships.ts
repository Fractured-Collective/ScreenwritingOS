'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { RelationshipType } from '@/lib/types'

export async function createRelationship(data: {
  character_id: string
  related_character_id: string
  relationship_type: RelationshipType
  project_id: string
  notes?: string
}) {
  const supabase = await createClient()
  const { project_id, ...insert } = data
  const { data: rel, error } = await supabase
    .from('character_relationships')
    .insert(insert)
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath(`/projects/${project_id}/characters/${data.character_id}`)
  return { data: rel }
}

export async function deleteRelationship(id: string, characterId: string, projectId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('character_relationships').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/characters/${characterId}`)
  return { success: true }
}

export async function createRelationshipArc(data: {
  character_id: string
  related_character_id: string
  relationship_type: RelationshipType
  arc_label?: string
  start_scene_id?: string | null
  end_scene_id?: string | null
  notes?: string
  project_id: string
}) {
  const supabase = await createClient()
  const { project_id, ...insert } = data
  const { data: arc, error } = await supabase
    .from('relationship_history')
    .insert(insert)
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath(`/projects/${project_id}/characters/${data.character_id}`)
  return { data: arc }
}

export async function deleteRelationshipArc(id: string, characterId: string, projectId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('relationship_history').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/characters/${characterId}`)
  return { success: true }
}
