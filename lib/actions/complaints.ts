'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

function calculatePriority(title: string, description: string): string {
  const text = `${title} ${description}`.toLowerCase()
  
  const criticalWords = ['fire', 'blood', 'accident', 'emergency', 'riot', 'collapse', 'trapped']
  const highWords = ['water leak', 'power outage', 'spark', 'gas', 'blockade', 'flooding']
  const mediumWords = ['garbage', 'pothole', 'noise', 'street light', 'dead animal']

  if (criticalWords.some(word => text.includes(word))) return 'critical'
  if (highWords.some(word => text.includes(word))) return 'high'
  if (mediumWords.some(word => text.includes(word))) return 'medium'
  return 'low'
}

export async function submitComplaint(formData: FormData) {
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const category = formData.get('category') as string
  const zone = formData.get('zone') as string

  if (!title || !description || !category || !zone) {
    return { error: 'All fields are required.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'You must be logged in.' }
  }

  const priority = calculatePriority(title, description)

  const { error } = await supabase.from('complaints').insert({
    title,
    description,
    category,
    zone,
    priority,
    citizen_id: user.id
  })

  if (error) {
    console.error("Error submitting complaint:", error)
    return { error: error.message }
  }

  revalidatePath('/citizen')
  return { success: true }
}

export async function supportComplaint(complaintId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'You must be logged in.' }
  }

  const { error } = await supabase.from('complaint_supports').insert({
    complaint_id: complaintId,
    citizen_id: user.id
  })

  if (error) {
    if (error.code === '23505') {
      return { error: 'You have already supported this issue.' }
    }
    console.error("Error supporting complaint:", error)
    return { error: error.message }
  }

  revalidatePath('/citizen')
  revalidatePath('/authority')
  return { success: true }
}
