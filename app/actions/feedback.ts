'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createFeedback(data: {
  project_id: string
  page_path: string
  category: 'bug' | 'design' | 'feature_idea' | 'other'
  content: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { error } = await supabase
    .from('feedback')
    .insert({ ...data, user_id: user.id })

  if (error) return { error: error.message }
  return { success: true }
}

export async function resolveFeedback(id: string, resolved: boolean) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('feedback')
    .update({ resolved })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/feedback')
  return { success: true }
}
