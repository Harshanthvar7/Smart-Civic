'use client'

import { useState } from 'react'
import { supportComplaint } from '@/lib/actions/complaints'
import { Button } from '@/components/ui/button'

export function SupportButton({ complaintId, initialCount, hasSupported }: { complaintId: string, initialCount: number, hasSupported: boolean }) {
  const [loading, setLoading] = useState(false)
  const [supported, setSupported] = useState(hasSupported)
  const [count, setCount] = useState(initialCount)

  async function handleSupport() {
    if (supported) return // Prevent multiple clicks if already supported
    
    setLoading(true)
    const res = await supportComplaint(complaintId)
    if (!res?.error) {
      setSupported(true)
      setCount(prev => prev + 1)
    }
    setLoading(false)
  }

  return (
    <Button 
      variant={supported ? "secondary" : "default"} 
      size="sm" 
      onClick={handleSupport}
      disabled={supported || loading}
      className={supported ? "bg-green-100 text-green-800 hover:bg-green-200" : ""}
    >
      {supported ? `Supported (${count})` : `Upvote Issue (${count})`}
    </Button>
  )
}
