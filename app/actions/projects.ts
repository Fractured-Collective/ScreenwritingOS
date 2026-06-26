'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { ProjectType } from '@/lib/types'

export async function createProject(data: {
  name: string
  type: ProjectType
  num_episodes?: number | null
  episode_length_minutes?: number | null
  logline?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: project, error } = await supabase
    .from('projects')
    .insert({ ...data, user_id: user.id })
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath('/')
  return { data: project }
}

export async function updateProject(
  id: string,
  updates: {
    name?: string
    type?: ProjectType
    num_episodes?: number | null
    episode_length_minutes?: number | null
    logline?: string | null
  }
) {
  const supabase = await createClient()
  const { error } = await supabase.from('projects').update(updates).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath(`/projects/${id}`)
  return { success: true }
}

export async function deleteProject(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/')
  return { success: true }
}
