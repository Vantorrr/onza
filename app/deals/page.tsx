'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { formatCurrency, timeAgo } from '@/lib/utils'
import { Database } from '@/types/supabase'
import { MessageCircle, ArrowRight } from 'lucide-react'

type Deal = Database['public']['Tables']['deals']['Row'] & {
  order: Database['public']['Tables']['orders']['Row']
}

export default function DealsPage() {
  const { user, loading } = useAuth()
  const [deals, setDeals] = useState<Deal[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    fetchDeals()
  }, [user])

  const fetchDeals = async () => {
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from('deals')
        .select('*, order:orders(*)')
        .or(`client_id.eq.${user?.id},freelancer_id.eq.${user?.id}`)
        .order('created_at', { ascending: false })

      if (error) throw error
      setDeals((data || []) as Deal[])
    } catch (e) {
      // noop
    } finally {
      setIsLoading(false)
    }
  }

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container py-8">
          <div className="card p-8 text-center">
            <div className="text-gray-600 mb-4">Войдите, чтобы видеть ваши сделки</div>
            <Link href="/auth/signin?redirect=/deals">
              <Button>Войти</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">Мои сделки</h1>
            <p className="text-gray-600">Активные и завершенные сделки</p>
          </div>
        </div>

        {deals.length === 0 ? (
          <div className="card p-12 text-center">
            <MessageCircle className="w-10 h-10 text-gray-400 mx-auto mb-3" />
            <div className="text-gray-600 mb-2">Сделок пока нет</div>
            <Link href="/orders">
              <Button variant="outline">Перейти к заказам</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {deals.map((deal) => (
              <div key={deal.id} className="card p-6 flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-500 mb-1">{timeAgo(deal.created_at)}</div>
                  <div className="font-semibold mb-1">{deal.order.title}</div>
                  <div className="text-sm text-gray-600">Сумма: {formatCurrency(deal.amount)} • Статус: {deal.status}</div>
                </div>
                <Link href={`/deals/${deal.id}`}>
                  <Button className="btn-gradient">
                    Открыть <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


