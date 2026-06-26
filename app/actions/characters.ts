'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { CharacterRole, CharacterStatus } from '@/lib/types'

export async function createCharacter(data: {
  project_id: string
  name: string
  role: CharacterRole
  description?: string
  status?: CharacterStatus
}) {
  const supabase = await createClient()
  const { data: character, error } = await supabase
    .from('characters')
    .insert({ status: 'draft', ...data })
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath(`/projects/${data.project_id}/characters`)
  return { data: character }
}

export async function updateCharacter(
  id: string,
  projectId: string,
  updates: {
    name?: string
    role?: CharacterRole
    description?: string | null
    status?: CharacterStatus
  }
) {
  const supabase = await createClient()
  const { error } = await supabase.from('characters').update(updates).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/characters/${id}`)
  revalidatePath(`/projects/${projectId}/characters`)
  return { success: true }
}

export async function deleteCharacter(id: string, projectId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('characters').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/characters`)
  return { success: true }
}
