'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function login(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`)
  }

  // Auto-heal ghost accounts: Check if they exist in public.users
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    const { data: userData } = await supabase.from('users').select('role').eq('id', user.id).single()
    if (!userData) {
      // Sync their profile manually since we missed it on signup and RLS is happy now
      const metadata = user.user_metadata
      await supabase.from('users').insert({
        id: user.id,
        email: user.email,
        full_name: metadata?.full_name || 'Smart Citizen',
        role: metadata?.role || 'citizen',
        assigned_zone: metadata?.role === 'authority' ? (metadata?.assigned_zone || null) : null,
      })
    }
  }

  redirect('/')
}

export async function register(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('fullName') as string
  const role = formData.get('role') as string // 'citizen' or 'authority'
  const zone = formData.get('zone') as string // null or city_zone

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role: role,
        assigned_zone: role === 'authority' ? zone : null,
      },
    },
  })

  if (error) {
    redirect(`/register?error=${encodeURIComponent(error.message)}`)
  }

  if (data.user) {
    const { error: insertError } = await supabase.from('users').insert({
      id: data.user.id,
      email: email,
      full_name: fullName,
      role: role,
      assigned_zone: role === 'authority' ? zone : null,
    })
    
    if (insertError && insertError.code !== '23505') { // 23505 is unique violation
       console.error("Failed to insert public.users", insertError)
    }
  }

  redirect('/')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
