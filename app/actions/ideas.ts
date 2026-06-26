'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { IdeaCategory } from '@/lib/types'

export async function createIdea(data: {
  project_id: string
  content: string
  category: IdeaCategory
}) {
  const supabase = await createClient()
  const { data: idea, error } = await supabase
    .from('ideas')
    .insert({ status: 'open', ...data })
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath(`/projects/${data.project_id}/ideas`)
  return { data: idea }
}

export async function archiveIdea(id: string, projectId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('ideas').update({ status: 'archived' }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/ideas`)
  return { success: true }
}

export async function restoreIdea(id: string, projectId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('ideas').update({ status: 'open' }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/ideas`)
  return { success: true }
}

export async function moveIdeaToScene(ideaId: string, projectId: string, ideaContent: string) {
  const supabase = await createClient()

  const { data: scene, error: sceneError } = await supabase
    .from('scenes')
    .insert({
      project_id: projectId,
      title: 'Untitled Scene',
      synopsis: ideaContent,
      status: 'idea',
      scene_type: 'present',
    })
    .select()
    .single()

  if (sceneError) return { error: sceneError.message }

  const { error: updateError } = await supabase
    .from('ideas')
    .update({ status: 'moved', linked_scene_id: scene.id })
    .eq('id', ideaId)

  if (updateError) return { error: updateError.message }
  revalidatePath(`/projects/${projectId}/ideas`)
  revalidatePath(`/projects/${projectId}/scenes`)
  return { data: scene }
}

export async function linkIdeaToCharacter(
  ideaId: string,
  characterId: string,
  projectId: string
) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('ideas')
    .update({ linked_character_id: characterId })
    .eq('id', ideaId)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/ideas`)
  return { success: true }
}

export async function deleteIdea(id: string, projectId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('ideas').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/ideas`)
  return { success: true }
}
