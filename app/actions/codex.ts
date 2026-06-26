'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function saveCodex(projectId: string, content: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('projects')
    .update({ codex_content: content, codex_updated_at: new Date().toISOString() })
    .eq('id', projectId)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/codex`)
  return { success: true }
}
