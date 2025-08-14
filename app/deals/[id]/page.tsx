'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { formatCurrency, timeAgo } from '@/lib/utils'
import { Database } from '@/types/supabase'
import { ArrowLeft, Send } from 'lucide-react'
import toast from 'react-hot-toast'

type Deal = Database['public']['Tables']['deals']['Row'] & {
  order: Database['public']['Tables']['orders']['Row']
}

type Message = Database['public']['Tables']['messages']['Row']

type Review = Database['public']['Tables']['reviews']['Row']

export default function DealChatPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const dealId = useMemo(() => (Array.isArray(params?.id) ? params?.id[0] : (params?.id as string)), [params])

  const [deal, setDeal] = useState<Deal | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [messageText, setMessageText] = useState('')
  const [files, setFiles] = useState<FileList | null>(null)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [canReview, setCanReview] = useState(false)
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [submittingReview, setSubmittingReview] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    if (!dealId) return
    fetchDeal()
    fetchMessages()
  }, [dealId])

  // Realtime: новые сообщения в сделке
  useEffect(() => {
    if (!dealId) return
    const channel = supabase
      .channel(`messages:${dealId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `deal_id=eq.${dealId}` },
        (payload) => {
          const newMsg = payload.new as Message
          setMessages((prev) => [...prev, newMsg])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [dealId])

  const fetchDeal = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('deals')
        .select('*, order:orders(*)')
        .eq('id', dealId)
        .single()

      if (error) throw error
      setDeal((data || null) as Deal)
      // Разрешаем отзыв после завершения
      if (data && (data as any).status === 'completed') {
        setCanReview(true)
      } else {
        setCanReview(false)
      }
    } catch (e) {
      toast.error('Не удалось загрузить сделку')
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('deal_id', dealId)
        .order('created_at', { ascending: true })

      if (error) throw error
      setMessages((data || []) as Message[])
    } catch (e) {
      // noop
    }
  }

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !deal) return
    setSubmittingReview(true)
    try {
      // Определяем получателя отзыва: если я клиент — оцениваю фрилансера; если фрилансер — клиента
      const toUserId = user.id === deal.client_id ? deal.freelancer_id : deal.client_id
      const { error } = await supabase
        .from('reviews')
        .insert({
          deal_id: deal.id,
          reviewer_id: user.id,
          reviewed_id: toUserId,
          rating: reviewRating,
          comment: reviewText.trim() || 'Без комментария'
        })
      if (error) throw error
      toast.success('Отзыв отправлен')
      setReviewText('')
      setReviewRating(5)
    } catch (e: any) {
      toast.error('Не удалось отправить отзыв: ' + (e?.message || ''))
    } finally {
      setSubmittingReview(false)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !deal || !messageText.trim()) return
    setSending(true)
    try {
      let uploadedUrls: string[] | null = null
      // Ограничение на скорость отправки и размер
      if (messageText.length > 1000) {
        throw new Error('Сообщение слишком длинное (макс 1000 символов)')
      }

      if (files && files.length > 0) {
        uploadedUrls = []
        for (let i = 0; i < files.length; i++) {
          const f = files[i]
          const ext = f.name.split('.').pop() || 'bin'
          const path = `messages/${deal.id}/${Date.now()}_${i}.${ext}`
          const { data: up, error: upErr } = await supabase.storage.from('uploads').upload(path, f)
          if (upErr) {
            throw new Error('Не удалось загрузить файл: ' + upErr.message)
          }
          const { data: pub } = supabase.storage.from('uploads').getPublicUrl(up.path)
          uploadedUrls.push(pub.publicUrl)
        }
      }

      const { error } = await supabase
        .from('messages')
        .insert({
          deal_id: deal.id,
          sender_id: user.id,
          content: messageText.trim(),
          message_type: files && files.length > 0 ? 'file' : 'text',
          attachments: uploadedUrls,
        })

      if (error) throw error
      setMessageText('')
      setFiles(null)
      fetchMessages()
    } catch (e: any) {
      toast.error('Не удалось отправить сообщение: ' + (e?.message || ''))
    } finally {
      setSending(false)
    }
  }

  const isClient = user && deal && user.id === deal.client_id
  const isFreelancer = user && deal && user.id === deal.freelancer_id

  const updateDeal = async (updates: Partial<Database['public']['Tables']['deals']['Row']>) => {
    if (!deal) return
    setUpdatingStatus(true)
    try {
      const { error } = await supabase
        .from('deals')
        .update(updates)
        .eq('id', deal.id)
      if (error) throw error
      await fetchDeal()
      toast.success('Статус обновлён')
    } catch (e: any) {
      toast.error('Не удалось обновить статус: ' + (e?.message || ''))
    } finally {
      setUpdatingStatus(false)
    }
  }

  const escrowFunds = async () => {
    await updateDeal({ status: 'escrowed' })
  }

  const confirmCompletion = async () => {
    await updateDeal({ status: 'completed', escrow_released: true })
  }

  const openDispute = async () => {
    await updateDeal({ status: 'disputed' })
  }

  const cancelDeal = async () => {
    await updateDeal({ status: 'cancelled' })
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

  if (!deal) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container py-8">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Назад
          </Button>
          <div className="mt-6 card p-8 text-center">Сделка не найдена</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container py-8">
        <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Назад к сделкам
        </button>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm text-gray-500">Сделка • {deal.status}</div>
                <div className="font-semibold">{deal.order.title}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Сумма</div>
                <div className="text-xl font-bold">{formatCurrency(deal.amount)}</div>
              </div>
            </div>

            {/* Кнопки управления сделкой */}
            <div className="flex flex-wrap gap-2 mb-4">
              {isClient && deal.status === 'pending' && (
                <Button onClick={escrowFunds} loading={updatingStatus} disabled={updatingStatus}>
                  Заморозить средства
                </Button>
              )}

              {isClient && deal.status === 'escrowed' && (
                <Button onClick={confirmCompletion} loading={updatingStatus} disabled={updatingStatus}>
                  Подтвердить выполнение
                </Button>
              )}

              {(isClient || isFreelancer) && (deal.status === 'pending' || deal.status === 'escrowed') && (
                <Button variant="outline" onClick={openDispute} disabled={updatingStatus}>
                  Открыть спор
                </Button>
              )}

              {isClient && deal.status === 'pending' && (
                <Button variant="ghost" onClick={cancelDeal} disabled={updatingStatus}>
                  Отменить сделку
                </Button>
              )}
            </div>

            <div className="h-[50vh] overflow-y-auto border rounded-lg p-4 bg-white">
              {messages.length === 0 ? (
                <div className="text-gray-500 text-center mt-12">Сообщений пока нет</div>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div key={m.id} className={`max-w-[80%] p-3 rounded-lg border ${m.sender_id === user?.id ? 'ml-auto bg-primary-50 border-primary-200' : 'bg-gray-50 border-gray-200'}`}>
                      <div className="text-xs text-gray-500 mb-1">{timeAgo(m.created_at)}</div>
                      <div className="text-gray-800 whitespace-pre-wrap">{m.content}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleSendMessage} className="mt-4 flex items-end gap-2">
              <div className="flex-1 space-y-2">
                <Textarea
                  placeholder="Напишите сообщение..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  rows={3}
                  className="w-full"
                />
                <input
                  type="file"
                  multiple
                  onChange={(e) => setFiles(e.target.files)}
                  className="block text-sm text-gray-600"
                />
              </div>
              <Button type="submit" loading={sending} disabled={sending}>
                <Send className="w-4 h-4 mr-2" /> Отправить
              </Button>
            </form>
          </div>

          <div className="card p-6 space-y-6">
            <div>
              <div className="text-sm text-gray-600 mb-2">Детали заказа</div>
              <div className="font-medium mb-1">{deal.order.title}</div>
              <div className="text-sm text-gray-600 mb-3">Создана {timeAgo(deal.order.created_at)}</div>
              <div className="text-sm text-gray-700 whitespace-pre-wrap">{deal.order.description}</div>
            </div>

            {canReview && (
              <div className="pt-4 border-t">
                <div className="text-sm text-gray-600 mb-2">Оставить отзыв</div>
                <form onSubmit={submitReview} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Оценка</label>
                    <select 
                      className="border rounded-md px-3 py-2 text-sm"
                      value={reviewRating}
                      onChange={(e) => setReviewRating(parseInt(e.target.value))}
                    >
                      {[5,4,3,2,1].map(v => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  </div>
                  <Textarea
                    placeholder="Ваш комментарий"
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    rows={4}
                  />
                  <Button type="submit" loading={submittingReview} disabled={submittingReview}>
                    Отправить отзыв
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


