'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { SceneStatus, SceneType } from '@/lib/types'

export async function createScene(data: {
  project_id: string
  title: string
  status?: SceneStatus
  scene_type?: SceneType
  scene_number?: string
  synopsis?: string
  episode_number?: number | null
  estimated_minutes?: number | null
}) {
  const supabase = await createClient()

  // Assign kanban_order at the end of the target status column
  const { count } = await supabase
    .from('scenes')
    .select('*', { count: 'exact', head: true })
    .eq('project_id', data.project_id)
    .eq('status', data.status ?? 'idea')

  const { data: scene, error } = await supabase
    .from('scenes')
    .insert({
      status: 'idea',
      scene_type: 'present',
      kanban_order: (count ?? 0) + 1,
      ...data,
    })
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath(`/projects/${data.project_id}/scenes`)
  return { data: scene }
}

export async function updateScene(
  id: string,
  projectId: string,
  updates: {
    title?: string
    scene_number?: string | null
    synopsis?: string | null
    screenplay_text?: string | null
    status?: SceneStatus
    scene_type?: SceneType
    episode_number?: number | null
    estimated_minutes?: number | null
  }
) {
  const supabase = await createClient()
  const { error } = await supabase.from('scenes').update(updates).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/scenes/${id}`)
  revalidatePath(`/projects/${projectId}/scenes`)
  return { success: true }
}

export async function updateSceneStatus(
  id: string,
  projectId: string,
  status: SceneStatus,
  kanbanOrder?: number
) {
  const supabase = await createClient()
  const updates: Record<string, unknown> = { status }
  if (kanbanOrder !== undefined) updates.kanban_order = kanbanOrder
  const { error } = await supabase.from('scenes').update(updates).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/scenes`)
  return { success: true }
}

export async function reorderScenesInColumn(
  projectId: string,
  status: SceneStatus,
  orderedIds: string[]
) {
  const supabase = await createClient()
  const updates = orderedIds.map((id, index) =>
    supabase.from('scenes').update({ kanban_order: index + 1 }).eq('id', id)
  )
  const results = await Promise.all(updates)
  const err = results.find(r => r.error)
  if (err?.error) return { error: err.error.message }
  revalidatePath(`/projects/${projectId}/scenes`)
  return { success: true }
}

export async function deleteScene(id: string, projectId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('scenes').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/scenes`)
  return { success: true }
}
