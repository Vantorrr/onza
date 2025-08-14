'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import { Header } from '@/components/layout/Header'
import { SupabaseSetupGuide } from '@/components/SupabaseSetupGuide'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'
import { Eye, EyeOff, User, Briefcase } from 'lucide-react'

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'freelancer' as 'client' | 'freelancer'
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [needEmailConfirm, setNeedEmailConfirm] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  
  const { signUp, user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Получаем роль из URL параметров
  useEffect(() => {
    const role = searchParams.get('role')
    if (role === 'client' || role === 'freelancer') {
      setFormData(prev => ({ ...prev, role }))
    }
  }, [searchParams])

  useEffect(() => {
    if (user) {
      router.push('/orders')
    }
  }, [user, router])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'Имя обязательно'
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Имя должно содержать минимум 2 символа'
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Неверный формат email'
    }
    
    if (!formData.password) {
      newErrors.password = 'Пароль обязателен'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Пароль должен содержать минимум 6 символов'
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setLoading(true)
    
    try {
      const { data, error } = await signUp(
        formData.email,
        formData.password,
        {
          name: formData.name.trim(),
          role: formData.role
        }
      )
      
      if (error) {
        if (error.message.includes('already registered') || error.message.includes('User already registered')) {
          toast.error('Пользователь с таким email уже существует')
        } else if (error.message.includes('Invalid email')) {
          toast.error('Неверный формат email')
        } else if (error.message.includes('Password')) {
          toast.error('Пароль должен содержать минимум 6 символов')
        } else if (error.message.includes('relation') && error.message.includes('does not exist')) {
          toast.error('База данных не настроена. Выполните SQL миграцию выше ☝️')
        } else if (error.message.includes('Load failed')) {
          toast.error('База данных не настроена. Смотрите инструкции выше ☝️')
        } else {
          toast.error('Ошибка регистрации: ' + error.message)
        }
        return
      }
      
      // Пытаемся залогинить сразу (если подтверждение отключено в настройках — сработает)
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      })

      if (!signInErr) {
        toast.success('Добро пожаловать!')
        router.push('/orders')
        return
      }

      // Если требуется подтверждение почты
      if (signInErr?.message?.toLowerCase().includes('email not confirmed')) {
        setNeedEmailConfirm(true)
        toast.success('Регистрация успешна! Подтвердите email, чтобы войти.')
        return
      }

      toast.error('Ошибка авто-входа: ' + signInErr?.message)
    } catch (error) {
      toast.error('Произошла критическая ошибка. Проверьте подключение к интернету.')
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="py-12">
        {/* Гид по настройке Supabase */}
        <div className="mb-8">
          <SupabaseSetupGuide />
        </div>
        
        <div className="flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="card p-8">
              <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Создать аккаунт
                </h1>
                <p className="text-sm text-gray-600">
                  Присоединяйтесь к ONZA и найдите идеальные проекты
                </p>
              </div>

              {needEmailConfirm && (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
                  <div className="text-sm text-yellow-800 mb-2">
                    Мы отправили письмо для подтверждения на {formData.email}. После подтверждения вы сможете войти.
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    loading={resendLoading}
                    onClick={async () => {
                      try {
                        setResendLoading(true)
                        const { error } = await supabase.auth.resend({ type: 'signup', email: formData.email })
                        if (error) throw error
                        toast.success('Письмо отправлено повторно')
                      } catch (e: any) {
                        toast.error('Не удалось отправить письмо: ' + (e?.message || ''))
                      } finally {
                        setResendLoading(false)
                      }
                    }}
                  >
                    Отправить письмо повторно
                  </Button>
                </div>
              )}

              {/* Выбор роли */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Кто вы?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleInputChange('role', 'freelancer')}
                    className={`flex flex-col items-center p-4 border-2 rounded-lg transition-all ${
                      formData.role === 'freelancer'
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <User className="w-6 h-6 mb-2" />
                    <span className="text-sm font-medium">Исполнитель</span>
                    <span className="text-xs text-gray-500 text-center mt-1">
                      Выполняю заказы
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('role', 'client')}
                    className={`flex flex-col items-center p-4 border-2 rounded-lg transition-all ${
                      formData.role === 'client'
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Briefcase className="w-6 h-6 mb-2" />
                    <span className="text-sm font-medium">Заказчик</span>
                    <span className="text-xs text-gray-500 text-center mt-1">
                      Размещаю заказы
                    </span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Имя *
                  </label>
                  <Input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className={errors.name ? 'border-red-500' : ''}
                    placeholder="Введите ваше имя"
                    required
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={errors.email ? 'border-red-500' : ''}
                    placeholder="example@email.com"
                    required
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    Пароль *
                  </label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      className={`pr-10 ${errors.password ? 'border-red-500' : ''}`}
                      placeholder="Минимум 6 символов"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    Подтверждение пароля *
                  </label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      className={`pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                      placeholder="Повторите пароль"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? 'Регистрация...' : 'Создать аккаунт'}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-600">
                Уже есть аккаунт?{' '}
                <Link href="/auth/signin" className="text-primary-600 hover:text-primary-500 font-medium">
                  Войти
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 