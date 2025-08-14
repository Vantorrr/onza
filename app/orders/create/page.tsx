'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { categories } from '@/lib/utils'
import toast from 'react-hot-toast'
import { ArrowLeft, DollarSign, Calendar, FileText } from 'lucide-react'

export default function CreateOrderPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    budget: '',
    deadline: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    // Редирект если не заказчик
    if (!authLoading && (!user || profile?.role !== 'client')) {
      router.push('/auth/signin?redirect=/orders/create')
    }
  }, [user, profile, authLoading, router])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.title.trim()) {
      newErrors.title = 'Заголовок обязателен'
    } else if (formData.title.trim().length < 10) {
      newErrors.title = 'Заголовок должен содержать минимум 10 символов'
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Описание обязательно'
    } else if (formData.description.trim().length < 50) {
      newErrors.description = 'Описание должно содержать минимум 50 символов'
    }
    
    if (!formData.category) {
      newErrors.category = 'Выберите категорию'
    }
    
    if (!formData.budget) {
      newErrors.budget = 'Укажите бюджет'
    } else if (parseInt(formData.budget) < 1000) {
      newErrors.budget = 'Минимальный бюджет 1000 рублей'
    }
    
    if (!formData.deadline) {
      newErrors.deadline = 'Укажите срок выполнения'
    } else {
      const selectedDate = new Date(formData.deadline)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      if (selectedDate <= today) {
        newErrors.deadline = 'Срок должен быть в будущем'
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    if (!user) return
    
    setLoading(true)
    
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert({
          client_id: user.id,
          title: formData.title.trim(),
          description: formData.description.trim(),
          category: formData.category,
          budget: parseInt(formData.budget),
          deadline: formData.deadline,
          status: 'open'
        })
        .select()
        .single()
      
      if (error) throw error
      
      toast.success('Заказ успешно создан!')
      router.push(`/orders/${data.id}`)
    } catch (error) {
      console.error('Error creating order:', error)
      toast.error('Ошибка при создании заказа')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Убираем ошибку при изменении поля
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  // Минимальная дата - завтра
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  const categoryOptions = categories.map(cat => ({
    value: cat.id,
    label: `${cat.icon} ${cat.name}`
  }))

  if (authLoading) {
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

  if (!user || profile?.role !== 'client') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          {/* Заголовок */}
          <div className="mb-8">
            <button
              onClick={() => router.back()}
              className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Назад
            </button>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Создание заказа
            </h1>
            <p className="text-gray-600">
              Опишите ваш проект подробно, чтобы привлечь лучших исполнителей
            </p>
          </div>

          {/* Форма */}
          <div className="card p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Заголовок заказа */}
              <div>
                <Input
                  label="Заголовок заказа"
                  placeholder="Например: Разработка сайта-портфолио на React"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  error={errors.title}
                  helperText="Кратко опишите суть проекта (минимум 10 символов)"
                  required
                />
              </div>

              {/* Категория */}
              <div>
                <Select
                  label="Категория проекта"
                  options={categoryOptions}
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  error={errors.category}
                  placeholder="Выберите категорию"
                  required
                />
              </div>

              {/* Описание */}
              <div>
                <Textarea
                  label="Подробное описание"
                  placeholder="Опишите техническое задание, требования к исполнителю, желаемый результат..."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  error={errors.description}
                  helperText="Детально опишите проект (минимум 50 символов)"
                  rows={8}
                  required
                />
              </div>

              {/* Бюджет и срок */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-8 h-5 w-5 text-gray-400" />
                    <Input
                      type="number"
                      label="Бюджет проекта"
                      placeholder="50000"
                      value={formData.budget}
                      onChange={(e) => handleInputChange('budget', e.target.value)}
                      error={errors.budget}
                      helperText="Укажите бюджет в рублях (от 1000)"
                      className="pl-10"
                      min="1000"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-8 h-5 w-5 text-gray-400" />
                    <Input
                      type="date"
                      label="Срок выполнения"
                      value={formData.deadline}
                      onChange={(e) => handleInputChange('deadline', e.target.value)}
                      error={errors.deadline}
                      helperText="Желаемая дата завершения проекта"
                      className="pl-10"
                      min={minDate}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Информационный блок */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <FileText className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Как работает ONZA:</p>
                    <ul className="space-y-1 text-blue-700">
                      <li>• Исполнители отправляют бесплатные отклики</li>
                      <li>• Вы выбираете лучшего кандидата</li>
                      <li>• Деньги замораживаются как гарант сделки</li>
                      <li>• После выполнения работы средства переводятся исполнителю</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Кнопки */}
              <div className="flex items-center justify-between pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Отменить
                </Button>
                
                <Button
                  type="submit"
                  loading={loading}
                  disabled={loading}
                  className="px-8"
                >
                  Создать заказ
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
} 