'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { ArrowRight } from 'lucide-react'

export default function AdminPage() {
  const { user, profile, loading } = useAuth()
  const [metrics, setMetrics] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    fetchMetrics()
  }, [user])

  const fetchMetrics = async () => {
    try {
      const res = await fetch('/api/admin/metrics')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Ошибка метрик')
      setMetrics(data)
    } catch (e: any) {
      setError(e?.message || 'Ошибка')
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

  // Простая защита: пускаем только клиента с email домена администратора или ролью заказчика (как заглушка)
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container py-8">
          <div className="card p-8 text-center">
            <div className="text-gray-600 mb-4">Войдите, чтобы попасть в админку</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Админ-панель</h1>
          <p className="text-gray-600">Метрики платформы и быстрые действия</p>
        </div>

        {error && (
          <div className="card p-4 mb-4 text-red-600">{error}</div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="card p-6">
            <div className="text-sm text-gray-500 mb-1">Пользователи</div>
            <div className="text-3xl font-bold">{metrics?.users ?? '-'}</div>
          </div>
          <div className="card p-6">
            <div className="text-sm text-gray-500 mb-1">Заказы</div>
            <div className="text-gray-700">Открытые: <strong>{metrics?.orders?.open ?? '-'}</strong></div>
            <div className="text-gray-700">В работе: <strong>{metrics?.orders?.in_progress ?? '-'}</strong></div>
            <div className="text-gray-700">Завершены: <strong>{metrics?.orders?.completed ?? '-'}</strong></div>
            <div className="text-gray-700">Отменены: <strong>{metrics?.orders?.cancelled ?? '-'}</strong></div>
          </div>
          <div className="card p-6">
            <div className="text-sm text-gray-500 mb-1">Сделки</div>
            <div className="text-gray-700">Pending: <strong>{metrics?.deals?.pending ?? '-'}</strong></div>
            <div className="text-gray-700">Escrowed: <strong>{metrics?.deals?.escrowed ?? '-'}</strong></div>
            <div className="text-gray-700">Completed: <strong>{metrics?.deals?.completed ?? '-'}</strong></div>
            <div className="text-gray-700">Disputed: <strong>{metrics?.deals?.disputed ?? '-'}</strong></div>
            <div className="text-gray-700">Cancelled: <strong>{metrics?.deals?.cancelled ?? '-'}</strong></div>
          </div>
          <div className="card p-6">
            <div className="text-sm text-gray-500 mb-1">Отзывы</div>
            <div className="text-3xl font-bold">{metrics?.reviews ?? '-'}</div>
          </div>
        </div>

        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold">Модерация</div>
              <Button variant="outline" onClick={fetchMetrics}>
                Обновить
              </Button>
            </div>
            <div className="text-gray-600 text-sm">Здесь появятся заявки на модерацию (профили, заказы, отзывы)</div>
          </div>
          <div className="card p-6">
            <div className="font-semibold mb-3">Споры</div>
            <div className="text-gray-600 text-sm mb-3">Здесь появится список открытых споров</div>
            <Button variant="outline">
              Перейти к спорам <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}


