'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateComplaintStatus(complaintId: string, formData: FormData) {
  const status = formData.get('status') as string

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // Verify they are an authority
  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single()
  
  if (profile?.role !== 'authority') {
    return { error: 'Unauthorized' }
  }

  const { error } = await supabase
    .from('complaints')
    .update({ 
      status, 
      assigned_authority_id: user.id,
      updated_at: new Date().toISOString()
    })
    .eq('id', complaintId)

  if (error) {
    console.error("Error updating status:", error)
    return { error: error.message }
  }

  revalidatePath('/authority')
  revalidatePath('/citizen')
  return { success: true }
}
