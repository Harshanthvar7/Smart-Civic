'use client'

import { useState } from 'react'
import { updateComplaintStatus } from '@/lib/actions/authority'
import { Button } from '@/components/ui/button'

export function StatusUpdater({ complaintId, currentStatus }: { complaintId: string, currentStatus: string }) {
  const [loading, setLoading] = useState(false)

  async function handleStatusChange(status: string) {
    setLoading(true)
    const formData = new FormData()
    formData.append('status', status)
    await updateComplaintStatus(complaintId, formData)
    setLoading(false)
  }

  return (
    <div className="flex flex-wrap gap-2 w-full">
      <Button 
        size="sm" 
        variant={currentStatus === 'pending' ? 'default' : 'outline'}
        onClick={() => handleStatusChange('pending')}
        disabled={loading}
        className={currentStatus === 'pending' ? 'bg-yellow-500 hover:bg-yellow-600 text-white border-yellow-500' : 'bg-white/10 text-slate-300 border-white/20 hover:bg-white/20 hover:text-white transition-colors'}
      >
        Pending
      </Button>
      <Button 
        size="sm" 
        variant={currentStatus === 'in_progress' ? 'default' : 'outline'}
        onClick={() => handleStatusChange('in_progress')}
        disabled={loading}
        className={currentStatus === 'in_progress' ? 'bg-teal-500 hover:bg-teal-600 text-white border-teal-500' : 'bg-white/10 text-slate-300 border-white/20 hover:bg-white/20 hover:text-white transition-colors'}
      >
        In Progress
      </Button>
      <Button 
        size="sm" 
        variant={currentStatus === 'resolved' ? 'default' : 'outline'}
        onClick={() => handleStatusChange('resolved')}
        disabled={loading}
        className={currentStatus === 'resolved' ? 'bg-green-500 hover:bg-green-600 text-white border-green-500' : 'bg-white/10 text-slate-300 border-white/20 hover:bg-white/20 hover:text-white transition-colors'}
      >
        Resolved
      </Button>
    </div>
  )
}
