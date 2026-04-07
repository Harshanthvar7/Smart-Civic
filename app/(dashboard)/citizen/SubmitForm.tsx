'use client'

import { useState } from 'react'
import { submitComplaint } from '@/lib/actions/complaints'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export function SubmitForm() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleAction(formData: FormData) {
    setLoading(true)
    setError(null)
    setSuccess(false)
    
    const res = await submitComplaint(formData)
    
    if (res?.error) {
      setError(res.error)
    } else {
      setSuccess(true)
      const form = document.getElementById('complaint-form') as HTMLFormElement
      if (form) form.reset()
    }
    setLoading(false)
  }

  return (
    <form id="complaint-form" action={handleAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title" className="text-slate-200">Issue Title</Label>
        <Input id="title" name="title" placeholder="E.g., Large pothole on Main St." required className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus-visible:ring-teal-500/50" />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category" className="text-slate-200">Category</Label>
          <select
            id="category"
            name="category"
            className="flex h-10 w-full rounded-md border border-white/20 bg-white/10 text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 disabled:cursor-not-allowed disabled:opacity-50"
            required
          >
            <option value="" className="bg-slate-900 text-white">Select Category...</option>
            <option value="Infrastructure" className="bg-slate-900 text-white">Infrastructure</option>
            <option value="Sanitation" className="bg-slate-900 text-white">Sanitation</option>
            <option value="Traffic" className="bg-slate-900 text-white">Traffic</option>
            <option value="Water" className="bg-slate-900 text-white">Water & Sewage</option>
            <option value="Other" className="bg-slate-900 text-white">Other</option>
          </select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="zone" className="text-slate-200">Zone</Label>
          <select
            id="zone"
            name="zone"
            className="flex h-10 w-full rounded-md border border-white/20 bg-white/10 text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 disabled:cursor-not-allowed disabled:opacity-50"
            required
          >
            <option value="" className="bg-slate-900 text-white">Select Your Zone...</option>
            <option value="north" className="bg-slate-900 text-white">North</option>
            <option value="south" className="bg-slate-900 text-white">South</option>
            <option value="east" className="bg-slate-900 text-white">East</option>
            <option value="west" className="bg-slate-900 text-white">West</option>
            <option value="central" className="bg-slate-900 text-white">Central</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-slate-200">Detailed Description</Label>
        <Textarea 
          id="description" 
          name="description" 
          placeholder="Please describe the issue in detail, including nearest landmarks." 
          rows={5}
          className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus-visible:ring-teal-500/50"
          required 
        />
      </div>

      {error && <p className="text-red-400 text-sm font-medium drop-shadow">{error}</p>}
      {success && <p className="text-emerald-300 text-sm font-medium bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-md backdrop-blur-sm">Your grievance has been successfully submitted and routed to the authority!</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit Grievance'}
      </Button>
    </form>
  )
}
