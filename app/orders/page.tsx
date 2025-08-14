'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { formatCurrency, categories, timeAgo, getCategoryInfo } from '@/lib/utils'
import { Search, Filter, Plus, Clock, DollarSign } from 'lucide-react'
import { Database } from '@/types/supabase'

type Order = Database['public']['Tables']['orders']['Row'] & {
  client: Database['public']['Tables']['users']['Row']
  _count?: {
    responses: number
  }
}

export default function OrdersPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [sortBy, setSortBy] = useState('created_at')
  const [minBudget, setMinBudget] = useState('')
  const [maxBudget, setMaxBudget] = useState('')

  useEffect(() => {
    fetchOrders()
  }, [selectedCategory, sortBy])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      
      let query = supabase
        .from('orders')
        .select(`
          *,
          client:users!orders_client_id_fkey(*)
        `)
        .eq('status', 'open')

      if (selectedCategory) {
        query = query.eq('category', selectedCategory)
      }

      // Сортировка
      if (sortBy === 'created_at') {
        query = query.order('created_at', { ascending: false })
      } else if (sortBy === 'budget_asc') {
        query = query.order('budget', { ascending: true })
      } else if (sortBy === 'budget_desc') {
        query = query.order('budget', { ascending: false })
      }

      const { data, error } = await query

      if (error) throw error

      setOrders(data as Order[])
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = searchQuery === '' || 
      order.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.description.toLowerCase().includes(searchQuery.toLowerCase())
    
    const min = minBudget ? parseInt(minBudget) : -Infinity
    const max = maxBudget ? parseInt(maxBudget) : Infinity
    const matchesBudget = order.budget >= min && order.budget <= max
    
    return matchesSearch && matchesBudget
  })

  const categoryOptions = [
    { value: '', label: 'Все категории' },
    ...categories.map(cat => ({ value: cat.id, label: cat.name }))
  ]

  const sortOptions = [
    { value: 'created_at', label: 'Новые сначала' },
    { value: 'budget_desc', label: 'Бюджет по убыванию' },
    { value: 'budget_asc', label: 'Бюджет по возрастанию' }
  ]

  if (authLoading || loading) {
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container py-8">
        {/* Заголовок */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Заказы
            </h1>
            <p className="text-gray-600">
              Найдите идеальный IT-проект для себя
            </p>
          </div>
          
          {profile?.role === 'client' && (
            <Link href="/orders/create">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Создать заказ
              </Button>
            </Link>
          )}
        </div>

        {/* Фильтры */}
        <div className="card p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Поиск заказов..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select
              options={categoryOptions}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              placeholder="Категория"
            />
            
            <Select
              options={sortOptions}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            />
            
            <div className="flex space-x-2">
              <Input
                type="number"
                placeholder="От"
                value={minBudget}
                onChange={(e) => setMinBudget(e.target.value)}
                className="w-full"
              />
              <Input
                type="number"
                placeholder="До"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="w-full"
              />
            </div>
          </div>
          
          <div className="text-sm text-gray-500">
            Найдено заказов: {filteredOrders.length}
          </div>
        </div>

        {/* Список заказов */}
        {filteredOrders.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Заказы не найдены
            </h3>
            <p className="text-gray-500 mb-6">
              Попробуйте изменить фильтры поиска
            </p>
            {profile?.role === 'client' && (
              <Link href="/orders/create">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Создать первый заказ
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredOrders.map((order) => {
              const category = getCategoryInfo(order.category)
              
              return (
                <div key={order.id} className="card p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{category.icon}</span>
                      <div>
                        <span className="inline-block bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                          {category.name}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">
                        {formatCurrency(order.budget)}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {timeAgo(order.created_at)}
                      </div>
                    </div>
                  </div>

                  <Link href={`/orders/${order.id}`}>
                    <h3 className="text-xl font-semibold mb-3 hover:text-primary-600 transition-colors cursor-pointer">
                      {order.title}
                    </h3>
                  </Link>
                  
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {order.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center">
                        <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center mr-2">
                          <span className="text-xs font-medium">
                            {order.client.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        {order.client.name}
                      </div>
                      
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        Срок: {new Date(order.deadline).toLocaleDateString('ru-RU')}
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      {profile?.role === 'freelancer' && user && (
                        <Link href={`/orders/${order.id}`}>
                          <Button size="sm">
                            Откликнуться
                          </Button>
                        </Link>
                      )}
                      
                      <Link href={`/orders/${order.id}`}>
                        <Button variant="outline" size="sm">
                          Подробнее
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
} 