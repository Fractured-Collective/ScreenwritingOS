'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { AttributeSource } from '@/lib/types'

export async function createAttribute(data: {
  character_id: string
  project_id: string
  attribute_key: string
  attribute_value: string
  source?: AttributeSource
  notes?: string
}) {
  const supabase = await createClient()
  const { project_id, ...insert } = data
  const { data: attr, error } = await supabase
    .from('character_attributes')
    .insert({ source: 'manual', ...insert })
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath(`/projects/${project_id}/characters/${data.character_id}`)
  return { data: attr }
}

export async function updateAttribute(
  id: string,
  characterId: string,
  projectId: string,
  updates: { attribute_key?: string; attribute_value?: string; notes?: string | null }
) {
  const supabase = await createClient()
  const { error } = await supabase.from('character_attributes').update(updates).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/characters/${characterId}`)
  return { success: true }
}

export async function deleteAttribute(id: string, characterId: string, projectId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('character_attributes').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/characters/${characterId}`)
  return { success: true }
}
