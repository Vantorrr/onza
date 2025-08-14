'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function DisputesPage() {
  const [deals, setDeals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDisputes()
  }, [])

  const fetchDisputes = async () => {
    try {
      setLoading(true)
      const { data } = await supabase
        .from('deals')
        .select('*, order:orders(*)')
        .eq('status', 'disputed')
        .order('created_at', { ascending: false })
      setDeals(data || [])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Споры</h1>
          <p className="text-gray-600">Открытые споры по сделкам</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
          </div>
        ) : deals.length === 0 ? (
          <div className="card p-8 text-center text-gray-600">Споров нет</div>
        ) : (
          <div className="grid gap-4">
            {deals.map((d) => (
              <div key={d.id} className="card p-6 flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-500">Сделка: {d.id}</div>
                  <div className="font-semibold">{d.order?.title}</div>
                  <div className="text-sm text-gray-600">Статус: {d.status}</div>
                </div>
                <Link href={`/deals/${d.id}`}>
                  <Button>Открыть</Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


