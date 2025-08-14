'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Header } from '@/components/layout/Header'
import { SupabaseSetup } from '@/components/SupabaseSetup'
import { LoadingScreen } from '@/components/ui/LoadingScreen'
import { AnimatedCard, AnimatedSection, FloatingElement } from '@/components/ui/AnimatedCard'
import { useAuth } from '@/hooks/useAuth'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'
import { formatCurrency, categories, timeAgo } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import { Shield, Zap, Users, Star, ArrowRight, Code, Palette, Smartphone, HeartHandshake, Coins, MessageCircle, CheckCircle, FileText, Plus } from 'lucide-react'
import { Database } from '@/types/supabase'
import { motion } from 'framer-motion'

type Order = Database['public']['Tables']['orders']['Row'] & {
  client: Database['public']['Tables']['users']['Row']
}

export default function HomePage() {
  const { user, profile, loading } = useAuth()
  const [featuredOrders, setFeaturedOrders] = useState<Order[]>([])
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalFreelancers: 0,
    completedDeals: 0
  })
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [showContent, setShowContent] = useState(false)

  // Проверяем, настроен ли Supabase
  const isSupabaseConfigured = process.env.NEXT_PUBLIC_SUPABASE_URL && 
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co'

  useEffect(() => {
    if (isSupabaseConfigured) {
      fetchFeaturedOrders()
      fetchStats()
      
      // Имитация загрузки для красивого эффекта
      const timer = setTimeout(() => {
        setIsInitialLoading(false)
        setTimeout(() => setShowContent(true), 300)
      }, 2000)
      
      return () => clearTimeout(timer)
    } else {
      setIsInitialLoading(false)
      setShowContent(true)
    }
  }, [isSupabaseConfigured])

  const fetchFeaturedOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          client:users!orders_client_id_fkey(*)
        `)
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(6)

      if (error) throw error
      setFeaturedOrders(data as Order[])
    } catch (error) {
      console.error('Error fetching featured orders:', error)
    }
  }

  const fetchStats = async () => {
    try {
      const [ordersCount, freelancersCount, dealsCount] = await Promise.all([
        supabase.from('orders').select('id', { count: 'exact', head: true }),
        supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'freelancer'),
        supabase.from('deals').select('id', { count: 'exact', head: true }).eq('status', 'completed')
      ])

      setStats({
        totalOrders: ordersCount.count || 0,
        totalFreelancers: freelancersCount.count || 0,
        completedDeals: dealsCount.count || 0
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  // Показываем настройку Supabase, если он не настроен
  if (!isSupabaseConfigured) {
    return <SupabaseSetup />
  }

  // Показываем загрузочный экран
  if (isInitialLoading) {
    return <LoadingScreen isLoading={isInitialLoading} onComplete={() => setShowContent(true)} />
  }

  if (loading || !showContent) {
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
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-white via-blue-50 to-primary-100 overflow-hidden">
        {/* Фоновые анимированные элементы */}
        <div className="absolute inset-0 overflow-hidden">
          <FloatingElement intensity={0.5} className="absolute top-20 right-20">
            <div className="w-32 h-32 bg-primary-200/30 rounded-full blur-xl" />
          </FloatingElement>
          <FloatingElement intensity={0.3} className="absolute bottom-32 left-16">
            <div className="w-24 h-24 bg-blue-200/40 rounded-full blur-lg" />
          </FloatingElement>
          <FloatingElement intensity={0.7} className="absolute top-1/2 left-1/4">
            <div className="w-4 h-4 bg-primary-400 rounded-full opacity-60" />
          </FloatingElement>
        </div>

        <div className="container py-20 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.h1 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-5xl md:text-6xl font-bold text-gray-900 mb-6"
            >
              Разрушаем рынок{' '}
              <motion.span 
                className="text-gradient relative"
                animate={{ 
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"]
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                IT-фриланса
                <motion.div
                  className="absolute -bottom-2 left-0 h-1 bg-gradient-to-r from-primary-500 to-blue-500"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.2, delay: 1 }}
                />
              </motion.span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="text-xl text-gray-600 mb-8"
            >
              🚀 <strong>Никаких паспортов</strong> — деньги остаются внутри платформы<br/>
              💎 <strong>Живая поддержка</strong> от реальных IT-экспертов 24/7<br/>
              ⚡ <strong>Мгновенные сделки</strong> с гарантией безопасности
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              {user ? (
                user && (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link href="/orders">
                      <Button size="lg" className="px-8 btn-gradient">
                        Смотреть заказы
                        <ArrowRight className="ml-2 w-5 h-5" />
                      </Button>
                    </Link>
                  </motion.div>
                )
              ) : (
                <>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link href="/auth/signup?role=freelancer">
                      <Button size="lg" className="px-8 btn-gradient">
                        Начать как исполнитель
                        <ArrowRight className="ml-2 w-5 h-5" />
                      </Button>
                    </Link>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link href="/auth/signup?role=client">
                      <Button variant="outline" size="lg" className="px-8 border-primary-300 hover:bg-primary-50">
                        Разместить заказ
                      </Button>
                    </Link>
                  </motion.div>
                </>
              )}
            </motion.div>

            {/* Дополнительная информация */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1 }}
              className="mt-12 grid md:grid-cols-3 gap-6 max-w-2xl mx-auto"
            >
              <div className="flex items-center justify-center space-x-2 text-gray-600">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm">Без документов</span>
              </div>
              <div className="flex items-center justify-center space-x-2 text-gray-600">
                <Coins className="w-5 h-5 text-yellow-500" />
                <span className="text-sm">Внутренняя валюта</span>
              </div>
              <div className="flex items-center justify-center space-x-2 text-gray-600">
                <HeartHandshake className="w-5 h-5 text-blue-500" />
                <span className="text-sm">Живая поддержка</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Быстрая навигация */}
      <AnimatedSection className="py-16 bg-white">
        <div className="container">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              🚀 Начните прямо сейчас
            </h2>
            <p className="text-lg text-gray-600">
              Выберите что вас интересует
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <AnimatedCard delay={0.1} className="group" glow>
              <Link href="/orders">
                <div className="card p-6 text-center hover:shadow-xl transition-all duration-300 border-2 hover:border-primary-200 h-full">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <FileText className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-blue-600 transition-colors">
                    Найти заказы
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Просматривайте актуальные IT-проекты и откликайтесь бесплатно
                  </p>
                </div>
              </Link>
            </AnimatedCard>

            <AnimatedCard delay={0.2} className="group" glow>
              <Link href="/freelancers">
                <div className="card p-6 text-center hover:shadow-xl transition-all duration-300 border-2 hover:border-primary-200 h-full">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Users className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-green-600 transition-colors">
                    Найти исполнителя
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Выберите лучшего IT-специалиста для вашего проекта
                  </p>
                </div>
              </Link>
            </AnimatedCard>

            <AnimatedCard delay={0.3} className="group" glow>
              <Link href={!user ? "/auth/signup?role=client" : "/orders/create"}>
                <div className="card p-6 text-center hover:shadow-xl transition-all duration-300 border-2 hover:border-primary-200 h-full">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Plus className="w-8 h-8 text-purple-600" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-purple-600 transition-colors">
                    {!user || profile?.role === 'client' ? 'Создать заказ' : 'Начать работу'}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {!user || profile?.role === 'client' 
                      ? 'Опубликуйте свой проект и получите предложения от экспертов'
                      : 'Зарегистрируйтесь и начните получать заказы уже сегодня'
                    }
                  </p>
                </div>
              </Link>
            </AnimatedCard>
          </div>

          {/* Дополнительная информация */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <div className="inline-flex items-center space-x-6 bg-gray-50 rounded-full px-6 py-3 border">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-600">Регистрация за 30 секунд</span>
              </div>
              <div className="text-gray-400">•</div>
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-yellow-500" />
                <span className="text-sm text-gray-600">Первые 10 откликов бесплатно</span>
              </div>
            </div>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* Features */}
      <AnimatedSection className="py-20">
        <div className="container">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Почему ONZA круче конкурентов?
            </h2>
            <p className="text-lg text-gray-600">
              Мы решили главные боли IT-фриланса раз и навсегда
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            <AnimatedCard delay={0.1} className="text-center p-8" glow>
              <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Shield className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-4">🛡️ Гарант без бюрократии</h3>
              <p className="text-gray-600">
                Деньги заморожены внутри платформы. Никаких банков, паспортов и справок. 
                Просто работаешь — получаешь деньги.
              </p>
            </AnimatedCard>

            <AnimatedCard delay={0.2} className="text-center p-8" glow>
              <div className="w-16 h-16 bg-gradient-to-br from-success-100 to-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Zap className="w-8 h-8 text-success-600" />
              </div>
              <h3 className="text-xl font-semibold mb-4">⚡ Реально бесплатные отклики</h3>
              <p className="text-gray-600">
                10 откликов в день = 0₽. Конкуренты берут деньги даже за просмотр контактов. 
                Мы — нет.
              </p>
            </AnimatedCard>

            <AnimatedCard delay={0.3} className="text-center p-8" glow>
              <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <HeartHandshake className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-4">🤝 Поддержка от живых людей</h3>
              <p className="text-gray-600">
                Не боты в чате, а реальные IT-специалисты. Решаем споры быстро и справедливо. 
                Всегда на связи для наших пользователей.
              </p>
            </AnimatedCard>
          </div>

          {/* Дополнительные преимущества */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
            className="mt-16 grid md:grid-cols-2 gap-8"
          >
            <div className="bg-gradient-to-br from-blue-50 to-primary-50 p-6 rounded-xl border border-blue-200">
              <div className="flex items-center mb-4">
                <Coins className="w-6 h-6 text-yellow-500 mr-3" />
                <h4 className="text-lg font-semibold">Внутренняя валюта ONZA</h4>
              </div>
              <p className="text-gray-600">
                Все деньги циркулируют внутри платформы. Никаких банковских комиссий, 
                мгновенные переводы, полная конфиденциальность.
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
              <div className="flex items-center mb-4">
                <MessageCircle className="w-6 h-6 text-green-500 mr-3" />
                <h4 className="text-lg font-semibold">Чат прямо в сделке</h4>
              </div>
              <p className="text-gray-600">
                Не нужно обмениваться контактами. Встроенный чат с файлами, 
                историей переписки и статусами проекта.
              </p>
            </div>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* Stats */}
      <section className="bg-gradient-to-r from-white via-primary-50 to-blue-50 py-16">
        <div className="container">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Цифры говорят сами за себя
            </h3>
            <p className="text-gray-600">Растущее сообщество IT-профессионалов</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            <AnimatedCard delay={0.1} className="text-center" hover={false}>
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-6 shadow-lg border border-primary-200"
              >
                <motion.div 
                  className="text-4xl font-bold text-gradient mb-2"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 0.5 }}
                >
                  {stats.totalOrders || "50"}+
                </motion.div>
                <div className="text-gray-600 font-medium">Активных заказов</div>
                <div className="text-xs text-gray-500 mt-1">Каждый день новые проекты</div>
              </motion.div>
            </AnimatedCard>

            <AnimatedCard delay={0.2} className="text-center" hover={false}>
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-6 shadow-lg border border-blue-200"
              >
                <motion.div 
                  className="text-4xl font-bold text-gradient mb-2"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 0.6 }}
                >
                  {stats.totalFreelancers || "120"}+
                </motion.div>
                <div className="text-gray-600 font-medium">IT-специалистов</div>
                <div className="text-xs text-gray-500 mt-1">Только проверенные таланты</div>
              </motion.div>
            </AnimatedCard>

            <AnimatedCard delay={0.3} className="text-center" hover={false}>
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-6 shadow-lg border border-green-200"
              >
                <motion.div 
                  className="text-4xl font-bold text-gradient mb-2"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 0.7 }}
                >
                  {stats.completedDeals || "89"}+
                </motion.div>
                <div className="text-gray-600 font-medium">Завершенных сделок</div>
                <div className="text-xs text-gray-500 mt-1">100% гарантия выплат</div>
              </motion.div>
            </AnimatedCard>
          </div>

          {/* Дополнительная информация */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <div className="inline-flex items-center space-x-6 bg-white/80 backdrop-blur-sm rounded-full px-6 py-3 border border-primary-200">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-600">Онлайн сейчас: 47 человек</span>
              </div>
              <div className="text-primary-400">•</div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Ответ поддержки: {'<'}5 мин</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Orders */}
      {featuredOrders.length > 0 && (
        <AnimatedSection className="py-20">
          <div className="container">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="flex items-center justify-between mb-8"
            >
              <h2 className="text-3xl font-bold text-gray-900">
                🔥 Горячие заказы
              </h2>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link href="/orders">
                  <Button variant="outline" className="border-primary-300 text-primary-600 hover:bg-primary-50">
                    Все заказы
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </motion.div>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredOrders.map((order, index) => {
                const category = categories.find(cat => cat.id === order.category)
                
                return (
                  <AnimatedCard 
                    key={order.id} 
                    delay={index * 0.1}
                    className="card p-6 hover:shadow-xl transition-all duration-300 border-2 hover:border-primary-200"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{category?.icon}</span>
                        <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                          {category?.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gradient">
                          {formatCurrency(order.budget)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {timeAgo(order.created_at)}
                        </div>
                      </div>
                    </div>

                    <h3 className="text-lg font-semibold mb-3 line-clamp-2 hover:text-primary-600 transition-colors">
                      {order.title}
                    </h3>
                    
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {order.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-gradient-to-br from-primary-100 to-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-primary-600">
                            {order.client.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {order.client.name}
                        </span>
                      </div>
                      
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Link href={`/orders/${order.id}`}>
                          <Button size="sm" className="btn-gradient">
                            Откликнуться
                          </Button>
                        </Link>
                      </motion.div>
                    </div>
                  </AnimatedCard>
                )
              })}
            </div>
          </div>
        </AnimatedSection>
      )}

      {/* CTA */}
      <section className="relative bg-gradient-to-br from-primary-600 via-blue-600 to-purple-700 py-20 overflow-hidden">
        {/* Фоновые анимированные элементы */}
        <div className="absolute inset-0">
          <FloatingElement intensity={0.3} className="absolute top-20 left-20">
            <div className="w-20 h-20 bg-white/10 rounded-full blur-xl" />
          </FloatingElement>
          <FloatingElement intensity={0.4} className="absolute bottom-20 right-20">
            <div className="w-32 h-32 bg-white/5 rounded-full blur-2xl" />
          </FloatingElement>
          <motion.div
            animate={{ 
              rotate: [0, 360],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 20, 
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 border border-white/10 rounded-full"
          />
        </div>

        <div className="container text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Хватит переплачивать посредникам! 🔥
            </h2>
            <p className="text-xl text-primary-100 mb-4">
              Работай напрямую, получай больше, плати меньше
            </p>
            <p className="text-lg text-blue-200 mb-8">
              Никаких комиссий за отклики • Никаких документов • Никаких банков
            </p>
            
            {!user && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                viewport={{ once: true }}
                className="flex flex-col sm:flex-row gap-4 justify-center mb-8"
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link href="/auth/signup?role=freelancer">
                    <Button variant="secondary" size="lg" className="px-8 font-semibold">
                      🚀 Стать исполнителем
                    </Button>
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link href="/auth/signup?role=client">
                    <Button variant="secondary" size="lg" className="px-8 font-semibold">
                      💼 Найти исполнителя
                    </Button>
                  </Link>
                </motion.div>
              </motion.div>
            )}

            {/* Быстрые факты */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              viewport={{ once: true }}
              className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto mt-12"
            >
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="text-2xl mb-2">⚡</div>
                <div className="text-white font-semibold">Регистрация за 30 сек</div>
                <div className="text-blue-200 text-sm">Без проверок и документов</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="text-2xl mb-2">💰</div>
                <div className="text-white font-semibold">Деньги внутри системы</div>
                <div className="text-blue-200 text-sm">Мгновенные переводы 24/7</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="text-2xl mb-2">🤝</div>
                <div className="text-white font-semibold">Реальная поддержка</div>
                <div className="text-blue-200 text-sm">От живых IT-специалистов</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12">
        <div className="container">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="text-3xl font-bold text-gradient mb-4"
            >
              ONZA
            </motion.div>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Платформа IT-фриланса нового поколения. 
              Без бюрократии, с живой поддержкой и честными условиями.
            </p>
            
            <div className="flex justify-center space-x-8 mb-6 text-sm text-gray-400">
              <motion.a 
                href="https://t.me/onza_support" 
                target="_blank" 
                rel="noopener noreferrer"
                whileHover={{ scale: 1.1, color: "#60a5fa" }}
                className="hover:text-blue-400 transition-colors"
              >
                📞 Поддержка в Telegram
              </motion.a>
              <motion.span 
                whileHover={{ scale: 1.1, color: "#22c55e" }}
                className="hover:text-green-400 transition-colors"
              >
                🚀 Запуск в 2025
              </motion.span>
            </div>
            
            <div className="border-t border-gray-800 pt-6">
              <div className="text-sm text-gray-500">
                © 2025 ONZA. Разрушаем рынок IT-фриланса с любовью ❤️
              </div>
              <div className="text-xs text-gray-600 mt-2">
                Сделано IT-специалистами для IT-специалистов
              </div>
            </div>
          </motion.div>
        </div>
      </footer>
    </div>
  )
} 