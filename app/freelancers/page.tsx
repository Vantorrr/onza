'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { AnimatedCard, AnimatedSection } from '@/components/ui/AnimatedCard'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { categories } from '@/lib/utils'
import { Search, Star, MapPin, Calendar, MessageCircle } from 'lucide-react'
import { Database } from '@/types/supabase'
import { motion } from 'framer-motion'

type Freelancer = Database['public']['Tables']['users']['Row']

export default function FreelancersPage() {
  const { user, loading } = useAuth()
  const [freelancers, setFreelancers] = useState<Freelancer[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchFreelancers()
  }, [])

  const fetchFreelancers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'freelancer')
        .order('created_at', { ascending: false })

      if (error) throw error
      setFreelancers(data || [])
    } catch (error) {
      console.error('Error fetching freelancers:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredFreelancers = freelancers.filter(freelancer => {
    const matchesSearch = !searchQuery || 
      freelancer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      freelancer.description?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesCategory = !selectedCategory || 
      (freelancer.tags || []).includes(selectedCategory)
    
    return matchesSearch && matchesCategory
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container py-8">
        {/* Заголовок */}
        <AnimatedSection>
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              🎯 IT-Исполнители ONZA
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Найдите лучших IT-специалистов для вашего проекта. 
              Все проверены, все профессионалы.
            </p>
          </motion.div>
        </AnimatedSection>

        {/* Фильтры */}
        <AnimatedSection className="mb-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    placeholder="Поиск по имени или навыкам..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="md:w-64">
                <Select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  options={[
                    { value: '', label: 'Все категории' },
                    ...categories.map(cat => ({ value: cat.id, label: cat.name }))
                  ]}
                />
              </div>
            </div>
          </motion.div>
        </AnimatedSection>

        {/* Список исполнителей */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Загружаем исполнителей...</p>
          </div>
        ) : filteredFreelancers.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFreelancers.map((freelancer, index) => (
              <AnimatedCard 
                key={freelancer.id} 
                delay={index * 0.1}
                className="card p-6 hover:shadow-xl transition-all duration-300 border-2 hover:border-primary-200"
              >
                <div className="text-center">
                  {/* Аватар */}
                  <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    {freelancer.avatar_url ? (
                      <img 
                        src={freelancer.avatar_url} 
                        alt={freelancer.name}
                        className="w-20 h-20 rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-bold text-primary-600">
                        {freelancer.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                   {/* Имя и рейтинг */}
                  <h3 className="text-xl font-semibold mb-2 hover:text-primary-600 transition-colors">
                    {freelancer.name}
                  </h3>
                  
                  <div className="flex items-center justify-center space-x-1 mb-3">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm font-medium">{(freelancer.rating ?? 0).toFixed(1)}</span>
                    <span className="text-xs text-gray-500">
                      ({freelancer.total_reviews || 0} отзывов)
                    </span>
                  </div>

                  {/* Описание */}
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {freelancer.description || 'Опытный IT-специалист готов помочь с вашим проектом'}
                  </p>

                  {/* Навыки */}
                  {freelancer.tags && freelancer.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4 justify-center">
                      {freelancer.tags.slice(0, 3).map((skill, skillIndex) => {
                        const category = categories.find(cat => cat.id === skill)
                        return (
                          <span 
                            key={skillIndex}
                            className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full"
                          >
                            {category?.icon} {category?.name || skill}
                          </span>
                        )
                      })}
                      {freelancer.tags.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{freelancer.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Статистика */}
                  <div className="flex justify-between text-xs text-gray-500 mb-4">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>На ONZA с {new Date(freelancer.created_at).getFullYear()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span>{freelancer.total_reviews || 0} проектов</span>
                    </div>
                  </div>

                  {/* Кнопки */}
                  <div className="space-y-2">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full"
                    >
                      <Link href={`/freelancers/${freelancer.id}`}>
                        <Button size="sm" className="w-full btn-gradient">
                          Посмотреть профиль
                        </Button>
                      </Link>
                    </motion.div>
                    
                    {user && (
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="w-full"
                      >
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full border-primary-300 text-primary-600 hover:bg-primary-50"
                        >
                          <MessageCircle className="w-4 h-4 mr-2" />
                          Написать
                        </Button>
                      </motion.div>
                    )}
                  </div>
                </div>
              </AnimatedCard>
            ))}
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Исполнители не найдены
            </h3>
            <p className="text-gray-600 mb-6">
              Попробуйте изменить параметры поиска или очистить фильтры
            </p>
            <Button 
              variant="outline"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('')
              }}
            >
              Очистить фильтры
            </Button>
          </motion.div>
        )}

        {/* Призыв к действию для незарегистрированных */}
        {!user && (
          <AnimatedSection className="mt-16">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="card p-8 text-center bg-gradient-to-br from-primary-50 to-blue-50 border-primary-200"
            >
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Присоединяйтесь к ONZA! 🚀
              </h3>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Станьте частью растущего сообщества IT-профессионалов. 
                Регистрация займет всего 30 секунд.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link href="/auth/signup?role=freelancer">
                    <Button className="btn-gradient">
                      Стать исполнителем
                    </Button>
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link href="/auth/signup?role=client">
                    <Button variant="outline" className="border-primary-300 text-primary-600">
                      Найти исполнителя
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </AnimatedSection>
        )}
      </div>
    </div>
  )
} 