'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { useAuth } from '@/hooks/useAuth'
import { categories } from '@/lib/utils'
import toast from 'react-hot-toast'
import { User, Mail, Briefcase, Star, Tag, Link as LinkIcon, Save, Camera } from 'lucide-react'

export default function ProfilePage() {
  const { user, profile, updateProfile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    tags: [] as string[],
    portfolio_links: [] as string[]
  })
  const [newTag, setNewTag] = useState('')
  const [newLink, setNewLink] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/signin?redirect=/profile')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        description: profile.description || '',
        tags: profile.tags || [],
        portfolio_links: profile.portfolio_links || []
      })
    }
  }, [profile])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'Имя обязательно'
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Имя должно содержать минимум 2 символа'
    }
    
    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'Описание не должно превышать 500 символов'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setLoading(true)
    
    try {
      const { error } = await updateProfile({
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        tags: formData.tags.length > 0 ? formData.tags : null,
        portfolio_links: formData.portfolio_links.length > 0 ? formData.portfolio_links : null
      })
      
      if (error) throw error
      
      toast.success('Профиль успешно обновлен!')
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Ошибка при обновлении профиля')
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

  const addTag = () => {
    const tag = newTag.trim()
    if (tag && !formData.tags.includes(tag) && formData.tags.length < 10) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }))
      setNewTag('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  const addLink = () => {
    const link = newLink.trim()
    if (link && !formData.portfolio_links.includes(link) && formData.portfolio_links.length < 5) {
      // Простая валидация URL
      try {
        new URL(link.startsWith('http') ? link : `https://${link}`)
        setFormData(prev => ({
          ...prev,
          portfolio_links: [...prev.portfolio_links, link]
        }))
        setNewLink('')
      } catch {
        toast.error('Введите корректную ссылку')
      }
    }
  }

  const removeLink = (linkToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      portfolio_links: prev.portfolio_links.filter(link => link !== linkToRemove)
    }))
  }

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      action()
    }
  }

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

  if (!user || !profile) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          {/* Заголовок */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Мой профиль
            </h1>
            <p className="text-gray-600">
              Обновите информацию о себе для лучшего взаимодействия
            </p>
          </div>

          <div className="space-y-6">
            {/* Основная информация */}
            <div className="card p-6">
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                  <User className="w-8 h-8 text-primary-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {profile.name}
                  </h2>
                  <div className="flex items-center text-gray-500">
                    <Mail className="w-4 h-4 mr-1" />
                    {profile.email}
                  </div>
                  <div className="flex items-center text-gray-500 mt-1">
                    <Briefcase className="w-4 h-4 mr-1" />
                    {profile.role === 'client' ? 'Заказчик' : 'Исполнитель'}
                  </div>
                </div>
              </div>

              {/* Статистика */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-1">
                    <Star className="w-4 h-4 text-yellow-500 mr-1" />
                    <span className="text-lg font-semibold">
                      {profile.rating.toFixed(1)}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">Рейтинг</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold mb-1">
                    {profile.total_reviews}
                  </div>
                  <div className="text-sm text-gray-500">Отзывов</div>
                </div>
              </div>
            </div>

            {/* Форма редактирования */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Редактировать профиль</h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Имя */}
                <Input
                  label="Имя"
                  placeholder="Ваше имя"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  error={errors.name}
                  required
                />

                {/* Описание */}
                <Textarea
                  label="О себе"
                  placeholder="Расскажите о своем опыте, навыках и подходе к работе..."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  error={errors.description}
                  helperText={`${formData.description.length}/500 символов`}
                  rows={4}
                />

                 {/* Навыки/теги */}
                {profile.role === 'freelancer' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Навыки и технологии
                    </label>
                    
                     <div className="flex flex-wrap gap-2 mb-3">
                      {formData.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 bg-primary-100 text-primary-800 text-sm rounded-full"
                        >
                          <Tag className="w-3 h-3 mr-1" />
                          {tag}
                          <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="ml-2 text-primary-600 hover:text-primary-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Добавить навык (например: React, Python)"
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, addTag)}
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addTag}
                        disabled={!newTag.trim() || formData.tags.length >= 10}
                      >
                        Добавить
                      </Button>
                    </div>
                    
                     <p className="text-sm text-gray-500 mt-1">
                       Максимум 10 навыков. Текущих: {formData.tags.length}
                     </p>
                  </div>
                )}

                {/* Портфолио */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Портфолио
                  </label>
                  
                  <div className="space-y-2 mb-3">
                    {formData.portfolio_links.map((link, index) => (
                      <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                        <LinkIcon className="w-4 h-4 text-gray-400" />
                        <a
                          href={link.startsWith('http') ? link : `https://${link}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-primary-600 hover:underline truncate"
                        >
                          {link}
                        </a>
                        <button
                          type="button"
                          onClick={() => removeLink(link)}
                          className="text-red-600 hover:text-red-800"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Ссылка на проект или профиль (GitHub, Behance...)"
                      value={newLink}
                      onChange={(e) => setNewLink(e.target.value)}
                      onKeyPress={(e) => handleKeyPress(e, addLink)}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addLink}
                      disabled={!newLink.trim() || formData.portfolio_links.length >= 5}
                    >
                      Добавить
                    </Button>
                  </div>
                  
                  <p className="text-sm text-gray-500 mt-1">
                    Максимум 5 ссылок. Текущих: {formData.portfolio_links.length}
                  </p>
                </div>

                {/* Кнопка сохранения */}
                <Button
                  type="submit"
                  loading={loading}
                  disabled={loading}
                  className="w-full"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить изменения
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 