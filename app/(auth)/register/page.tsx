'use client'

import { register } from '@/lib/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { useState, use } from 'react'

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default function RegisterPage({ searchParams }: Props) {
  const [role, setRole] = useState('citizen')
  const params = use(searchParams)
  const error = params?.error as string | undefined

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-transparent p-4 animate-in fade-in duration-700">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center border-b border-white/10 pb-6 mb-4">
          <CardTitle className="text-2xl font-bold text-white drop-shadow-md">Create an Account</CardTitle>
          <CardDescription className="text-slate-300 drop-shadow">Join the Smart Civic platform</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={register} className="space-y-4">
            <div className="space-y-1.5 text-left">
              <Label htmlFor="fullName" className="text-slate-200">Full Name</Label>
              <Input id="fullName" name="fullName" placeholder="John Doe" required className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus-visible:ring-teal-500/50" />
            </div>
            <div className="space-y-1.5 text-left">
              <Label htmlFor="email" className="text-slate-200">Email</Label>
              <Input id="email" name="email" type="email" placeholder="m@example.com" required className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus-visible:ring-teal-500/50" />
            </div>
            <div className="space-y-1.5 text-left">
              <Label htmlFor="password" className="text-slate-200">Password</Label>
              <Input id="password" name="password" type="password" required className="bg-white/10 border-white/20 text-white focus-visible:ring-teal-500/50" />
            </div>
            <div className="space-y-1.5 text-left">
              <Label htmlFor="role" className="text-slate-200">Role</Label>
              <select
                id="role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="flex h-10 w-full rounded-md border border-white/20 bg-white/10 text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="citizen" className="bg-slate-900 text-white">Citizen</option>
                <option value="authority" className="bg-slate-900 text-white">Authority</option>
              </select>
            </div>
            
            {role === 'authority' && (
              <div className="space-y-1.5 text-left animate-in fade-in slide-in-from-top-1">
                <Label htmlFor="zone" className="text-slate-200">Assigned Zone</Label>
                <select
                  id="zone"
                  name="zone"
                  className="flex h-10 w-full rounded-md border border-white/20 bg-white/10 text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                >
                  <option value="" className="bg-slate-900 text-white">Select a zone...</option>
                  <option value="north" className="bg-slate-900 text-white">North</option>
                  <option value="south" className="bg-slate-900 text-white">South</option>
                  <option value="east" className="bg-slate-900 text-white">East</option>
                  <option value="west" className="bg-slate-900 text-white">West</option>
                  <option value="central" className="bg-slate-900 text-white">Central</option>
                </select>
              </div>
            )}
            
            {error && (
              <p className="text-sm text-red-400 font-medium text-center drop-shadow">{error}</p>
            )}

            <Button type="submit" className="w-full font-semibold pt-2 mt-4">
              Sign Up
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center border-t border-white/10 bg-white/5 p-5 mt-2 rounded-b-xl transition-all">
          <p className="text-sm text-slate-300">
            Already have an account?{' '}
            <Link href="/login" className="text-teal-300 hover:text-teal-200 font-semibold hover:underline drop-shadow-sm ml-1">
              Log in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
