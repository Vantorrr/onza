'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'

type ModerationItem = {
  id: string
  type: 'user' | 'order' | 'review'
  created_at: string
  payload: any
}

export default function ModerationPage() {
  const [items, setItems] = useState<ModerationItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Заглушка: читаем последние 5 заказов и 5 отзывов как "кандидаты на модерацию"
    fetchItems()
  }, [])

  const fetchItems = async () => {
    try {
      setLoading(true)
      const [orders, reviews] = await Promise.all([
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('reviews').select('*').order('created_at', { ascending: false }).limit(5),
      ])
      const merged: ModerationItem[] = []
      if (orders.data) {
        merged.push(
          ...orders.data.map((o: any) => ({ id: o.id, type: 'order' as const, created_at: o.created_at, payload: o }))
        )
      }
      if (reviews.data) {
        merged.push(
          ...reviews.data.map((r: any) => ({ id: r.id, type: 'review' as const, created_at: r.created_at, payload: r }))
        )
      }
      setItems(merged.sort((a, b) => (a.created_at < b.created_at ? 1 : -1)))
    } finally {
      setLoading(false)
    }
  }

  const approve = async (item: ModerationItem) => {
    // Заглушка: просто удаляем из очереди
    setItems((prev) => prev.filter((i) => i.id !== item.id))
  }

  const reject = async (item: ModerationItem) => {
    // Заглушка: можно пометить/удалить
    setItems((prev) => prev.filter((i) => i.id !== item.id))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Модерация</h1>
          <p className="text-gray-600">Очередь кандидатов на проверку</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
          </div>
        ) : items.length === 0 ? (
          <div className="card p-8 text-center text-gray-600">Очередь пуста</div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm text-gray-500">{new Date(item.created_at).toLocaleString('ru-RU')}</div>
                    <div className="font-semibold mb-1">Тип: {item.type}</div>
                    <pre className="text-xs bg-gray-50 p-3 rounded border overflow-x-auto max-h-48">{JSON.stringify(item.payload, null, 2)}</pre>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button onClick={() => approve(item)}>Одобрить</Button>
                    <Button variant="outline" onClick={() => reject(item)}>Отклонить</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


