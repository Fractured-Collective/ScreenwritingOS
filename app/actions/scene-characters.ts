'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addCharacterToScene(sceneId: string, characterId: string, projectId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('scene_characters')
    .insert({ scene_id: sceneId, character_id: characterId })

  if (error && error.code !== '23505') return { error: error.message } // ignore dup
  revalidatePath(`/projects/${projectId}/scenes/${sceneId}`)
  revalidatePath(`/projects/${projectId}/scenes`)
  return { success: true }
}

export async function removeCharacterFromScene(sceneId: string, characterId: string, projectId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('scene_characters')
    .delete()
    .eq('scene_id', sceneId)
    .eq('character_id', characterId)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/scenes/${sceneId}`)
  revalidatePath(`/projects/${projectId}/scenes`)
  return { success: true }
}

export async function syncSceneCharacters(
  sceneId: string,
  characterIds: string[],
  projectId: string
) {
  const supabase = await createClient()

  // Delete all existing then insert the new set
  const { error: delError } = await supabase
    .from('scene_characters')
    .delete()
    .eq('scene_id', sceneId)
  if (delError) return { error: delError.message }

  if (characterIds.length > 0) {
    const { error: insError } = await supabase
      .from('scene_characters')
      .insert(characterIds.map(cid => ({ scene_id: sceneId, character_id: cid })))
    if (insError) return { error: insError.message }
  }

  revalidatePath(`/projects/${projectId}/scenes/${sceneId}`)
  revalidatePath(`/projects/${projectId}/scenes`)
  return { success: true }
}
