'use client'

import { Button } from '@/components/ui/Button'
import { AlertTriangle, Database, ExternalLink, Copy } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

export function SupabaseSetup() {
  const [copied, setCopied] = useState(false)

  const envTemplate = `# Создайте файл .env.local в корне проекта
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000`

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(envTemplate)
      setCopied(true)
      toast.success('Скопировано в буфер обмена!')
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      toast.error('Ошибка копирования')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="card p-8 text-center">
          <div className="w-16 h-16 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-8 h-8 text-warning-600" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Настройка Supabase
          </h1>
          
          <p className="text-gray-600 mb-8">
            Для работы платформы ONZA необходимо настроить базу данных Supabase
          </p>

          <div className="text-left space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
                <Database className="w-5 h-5 mr-2" />
                Шаги настройки:
              </h3>
              <ol className="space-y-2 text-blue-800 text-sm">
                <li className="flex items-start">
                  <span className="bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">1</span>
                  <span>Перейдите на <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="font-medium text-blue-600 hover:underline">supabase.com</a> и создайте новый проект</span>
                </li>
                <li className="flex items-start">
                  <span className="bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">2</span>
                  <span>Создайте файл <code className="bg-blue-100 px-1 rounded">.env.local</code> в корне проекта с переменными ниже</span>
                </li>
                <li className="flex items-start">
                  <span className="bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">3</span>
                  <span>Выполните SQL-миграцию из файла <code className="bg-blue-100 px-1 rounded">supabase/migrations/001_initial_schema.sql</code></span>
                </li>
                <li className="flex items-start">
                  <span className="bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">4</span>
                  <span>Перезапустите проект командой <code className="bg-blue-100 px-1 rounded">npm run dev</code></span>
                </li>
              </ol>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">Шаблон .env.local:</h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={copyToClipboard}
                  className="text-xs"
                >
                  <Copy className="w-3 h-3 mr-1" />
                  {copied ? 'Скопировано!' : 'Копировать'}
                </Button>
              </div>
              <pre className="text-xs text-gray-700 overflow-x-auto">
                {envTemplate}
              </pre>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="https://supabase.com" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <Button>
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Открыть Supabase
                </Button>
              </a>
              
              <button
                onClick={() => window.location.reload()}
                className="text-gray-600 hover:text-gray-900 text-sm"
              >
                Обновить страницу после настройки
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 