'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from './ui/Button'

export function SupabaseDebug() {
  const [status, setStatus] = useState('Проверяю подключение...')
  const [details, setDetails] = useState<any>({})
  
  useEffect(() => {
    checkConnection()
  }, [])

  const checkConnection = async () => {
    try {
      // Проверяем переменные окружения
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      
      setDetails({
        url: supabaseUrl,
        hasKey: !!supabaseKey,
        keyPrefix: supabaseKey?.substring(0, 20) + '...',
        isPlaceholder: supabaseUrl === 'https://placeholder.supabase.co'
      })

      if (supabaseUrl === 'https://placeholder.supabase.co') {
        setStatus('❌ Используются placeholder настройки Supabase')
        return
      }

      // Проверяем подключение к Supabase
      const { data, error } = await supabase.auth.getSession()
      
      if (error) {
        setStatus('❌ Ошибка подключения: ' + error.message)
        return
      }

      // Проверяем доступ к базе данных
      const { data: testData, error: dbError } = await supabase
        .from('users')
        .select('count')
        .limit(1)

      if (dbError) {
        setStatus('❌ Ошибка доступа к БД: ' + dbError.message)
        return
      }

      setStatus('✅ Supabase подключен успешно')
    } catch (error: any) {
      setStatus('❌ Критическая ошибка: ' + error.message)
    }
  }

  const testRegistration = async () => {
    try {
      setStatus('🧪 Тестируем регистрацию...')
      
      const testEmail = 'test@test.com'
      const testPassword = 'test123456'
      
      const { data, error } = await supabase.auth.signUp({
        email: testEmail,
        password: testPassword,
        options: {
          data: {
            name: 'Test User',
            role: 'freelancer'
          }
        }
      })
      
      if (error) {
        setStatus('❌ Ошибка тестовой регистрации: ' + error.message)
      } else {
        setStatus('✅ Тестовая регистрация прошла успешно')
      }
    } catch (error: any) {
      setStatus('❌ Критическая ошибка тестирования: ' + error.message)
    }
  }

  return (
    <div className="card p-6 max-w-2xl mx-auto">
      <h3 className="text-lg font-semibold mb-4">🔧 Диагностика Supabase</h3>
      
      <div className="space-y-4">
        <div>
          <strong>Статус:</strong> {status}
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg text-sm">
          <div><strong>URL:</strong> {details.url}</div>
          <div><strong>Ключ:</strong> {details.hasKey ? details.keyPrefix : 'Отсутствует'}</div>
          <div><strong>Placeholder:</strong> {details.isPlaceholder ? 'Да' : 'Нет'}</div>
        </div>
        
        <div className="flex gap-4">
          <Button onClick={checkConnection} variant="outline">
            Проверить снова
          </Button>
          <Button onClick={testRegistration} variant="outline">
            Тест регистрации
          </Button>
        </div>
        
        {details.isPlaceholder && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <h4 className="font-semibold text-red-800 mb-2">Проблема: Placeholder настройки</h4>
            <p className="text-red-700 text-sm">
              Вы используете placeholder настройки Supabase. Необходимо:
            </p>
            <ol className="text-red-700 text-sm mt-2 ml-4 list-decimal">
              <li>Создать проект в Supabase</li>
              <li>Получить URL и anon key</li>
              <li>Добавить их в .env.local файл</li>
              <li>Выполнить SQL миграцию в Supabase</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  )
} 