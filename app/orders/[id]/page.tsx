'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { formatCurrency, getCategoryInfo, timeAgo } from '@/lib/utils'
import toast from 'react-hot-toast'
import { ArrowLeft, Check, MessageSquare } from 'lucide-react'
import { Database } from '@/types/supabase'

type Order = Database['public']['Tables']['orders']['Row'] & {
  client: Database['public']['Tables']['users']['Row']
  freelancer?: Database['public']['Tables']['users']['Row'] | null
}

type ResponseRow = Database['public']['Tables']['responses']['Row'] & {
  freelancer: Database['public']['Tables']['users']['Row']
}

export default function OrderDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const { user, profile, updateProfile } = useAuth()

  const orderId = useMemo(() => (Array.isArray(params?.id) ? params?.id[0] : (params?.id as string)), [params])

  const [order, setOrder] = useState<Order | null>(null)
  const [responses, setResponses] = useState<ResponseRow[]>([])
  const [loading, setLoading] = useState(true)
  const [creatingDeal, setCreatingDeal] = useState<string | null>(null)
  const [responseMessage, setResponseMessage] = useState('')
  const [bidAmount, setBidAmount] = useState('')
  const [estimatedDays, setEstimatedDays] = useState('')
  const [submittingResponse, setSubmittingResponse] = useState(false)

  useEffect(() => {
    if (!orderId) return
    fetchOrder()
    fetchResponses()
  }, [orderId])

  // Realtime: новые отклики по заказу
  useEffect(() => {
    if (!orderId) return
    const channel = supabase
      .channel(`responses:${orderId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'responses', filter: `order_id=eq.${orderId}` },
        (payload) => {
          const newResp = payload.new as any
          setResponses((prev) => [newResp as ResponseRow, ...prev])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [orderId])

  const fetchOrder = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('orders')
        .select(`*, client:users!orders_client_id_fkey(*), freelancer:users!orders_freelancer_id_fkey(*)`)
        .eq('id', orderId)
        .single()

      if (error) throw error
      setOrder(data as unknown as Order)
    } catch (e) {
      toast.error('Не удалось загрузить заказ')
    } finally {
      setLoading(false)
    }
  }

  const fetchResponses = async () => {
    try {
      const { data, error } = await supabase
        .from('responses')
        .select(`*, freelancer:users!responses_freelancer_id_fkey(*)`)
        .eq('order_id', orderId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setResponses((data || []) as unknown as ResponseRow[])
    } catch (e) {
      // noop
    }
  }

  const canRespond = useMemo(() => {
    return !!user && profile?.role === 'freelancer' && order?.status === 'open'
  }, [user, profile, order])

  const isClientOwner = useMemo(() => {
    return !!user && !!order && order.client_id === user.id
  }, [user, order])

  const handleSubmitResponse = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !order || !responseMessage.trim()) return
    setSubmittingResponse(true)
    try {
      // Лимит 10 откликов в день
      if (!profile) throw new Error('Нет профиля пользователя')
      const today = new Date()
      const lastReset = profile.last_response_reset ? new Date(profile.last_response_reset) : null
      let responsesToday = profile.response_count_today || 0
      const isSameDay = lastReset && today.toDateString() === lastReset.toDateString()
      if (!isSameDay) {
        // Сбрасываем счётчик
        await updateProfile({ response_count_today: 0, last_response_reset: today.toISOString() })
        responsesToday = 0
      }
      if (responsesToday >= 10) {
        toast.error('Лимит 10 откликов в день исчерпан')
        return
      }

      const { error } = await supabase
        .from('responses')
        .insert({
          order_id: order.id,
          freelancer_id: user.id,
          message: responseMessage.trim(),
          bid_amount: bidAmount ? parseFloat(bidAmount) : null,
          estimated_days: estimatedDays ? parseInt(estimatedDays) : null,
        })

      if (error) {
        if ((error as any).message?.includes('duplicate')) {
          toast.error('Вы уже отправили отклик на этот заказ')
        } else {
          toast.error('Не удалось отправить отклик')
        }
        return
      }
      // Увеличиваем счетчик откликов
      await updateProfile({ 
        response_count_today: responsesToday + 1, 
        last_response_reset: today.toISOString() 
      })
      setResponseMessage('')
      setBidAmount('')
      setEstimatedDays('')
      toast.success('Отклик отправлен')
      fetchResponses()
    } finally {
      setSubmittingResponse(false)
    }
  }

  const handleCreateDeal = async (freelancerId: string) => {
    if (!order || !user) return
    setCreatingDeal(freelancerId)
    try {
      // Создаем сделку
      const { data: deal, error: dealError } = await supabase
        .from('deals')
        .insert({
          order_id: order.id,
          client_id: order.client_id,
          freelancer_id: freelancerId,
          amount: order.budget,
          status: 'pending',
        })
        .select()
        .single()

      if (dealError) throw dealError

      // Обновляем заказ
      const { error: updError } = await supabase
        .from('orders')
        .update({ status: 'in_progress', freelancer_id: freelancerId })
        .eq('id', order.id)

      if (updError) throw updError

      toast.success('Сделка создана')
      router.push(`/deals/${deal.id}`)
    } catch (e: any) {
      toast.error('Ошибка при создании сделки: ' + (e?.message || ''))
    } finally {
      setCreatingDeal(null)
      fetchOrder()
    }
  }

  if (loading) {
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

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container py-8">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Назад
          </Button>
          <div className="mt-6 card p-8 text-center">
            Заказ не найден
          </div>
        </div>
      </div>
    )
  }

  const category = getCategoryInfo(order.category)

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container py-8">
        <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Назад к списку
        </button>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{category.icon}</span>
                  <span className="inline-block bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                    {category.name}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">{formatCurrency(order.budget)}</div>
                  <div className="text-sm text-gray-500">{timeAgo(order.created_at)}</div>
                </div>
              </div>

              <h1 className="text-2xl font-bold mb-2">{order.title}</h1>
              <p className="text-gray-700 whitespace-pre-wrap">{order.description}</p>

              <div className="mt-6 text-sm text-gray-500">
                Срок: {new Date(order.deadline).toLocaleDateString('ru-RU')} • Статус: {order.status === 'open' ? 'Открыт' : order.status === 'in_progress' ? 'В работе' : order.status === 'completed' ? 'Завершен' : 'Отменен'}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-4">Отклики</h2>
              {responses.length === 0 ? (
                <div className="text-gray-500">Пока нет откликов</div>
              ) : (
                <div className="space-y-4">
                  {responses.map((resp) => (
                    <div key={resp.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium">{resp.freelancer.name}</div>
                        <div className="text-xs text-gray-500">{timeAgo(resp.created_at)}</div>
                      </div>
                      <div className="text-gray-700 mb-3 whitespace-pre-wrap">{resp.message}</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-700 mb-3">
                        <div className="bg-gray-50 border rounded p-2">
                          <div className="text-gray-500">Предложение</div>
                          <div className="font-semibold">{resp.bid_amount ? `${resp.bid_amount} ₽` : '—'}</div>
                        </div>
                        <div className="bg-gray-50 border rounded p-2">
                          <div className="text-gray-500">Срок</div>
                          <div className="font-semibold">{resp.estimated_days ? `${resp.estimated_days} дн.` : '—'}</div>
                        </div>
                      </div>
                      {isClientOwner && order.status === 'open' && (
                        <div className="flex items-center gap-3">
                          <Button 
                            size="sm"
                            onClick={() => handleCreateDeal(resp.freelancer_id)}
                            loading={creatingDeal === resp.freelancer_id}
                            disabled={!!creatingDeal}
                          >
                            <Check className="w-4 h-4 mr-2" /> Выбрать исполнителя
                          </Button>
                          <Link href={`/deals`}>
                            <Button variant="outline" size="sm">
                              <MessageSquare className="w-4 h-4 mr-2" /> Обсудить
                            </Button>
                          </Link>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-3">Заказчик</h3>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-primary-700">{order.client.name.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <div className="font-medium">{order.client.name}</div>
                  <div className="text-xs text-gray-500">{order.client.email}</div>
                </div>
              </div>
            </div>

            {canRespond && (
              <div className="card p-6">
                <h3 className="text-lg font-semibold mb-3">Отправить отклик</h3>
                <form onSubmit={handleSubmitResponse} className="space-y-3">
                  <div className="grid md:grid-cols-2 gap-3">
                    <Input
                      type="number"
                      placeholder="Ваша цена, ₽"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      min="0"
                    />
                    <Input
                      type="number"
                      placeholder="Срок, дней"
                      value={estimatedDays}
                      onChange={(e) => setEstimatedDays(e.target.value)}
                      min="1"
                    />
                  </div>
                  <Textarea
                    placeholder="Расскажите коротко о вашем опыте и видении задачи"
                    value={responseMessage}
                    onChange={(e) => setResponseMessage(e.target.value)}
                    rows={6}
                    required
                  />
                  <Button type="submit" loading={submittingResponse} disabled={submittingResponse}>
                    Отправить
                  </Button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}


