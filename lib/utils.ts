import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
  }).format(amount)
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date) {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function timeAgo(date: string | Date) {
  const now = new Date()
  const targetDate = new Date(date)
  const diffInMs = now.getTime() - targetDate.getTime()
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
  const diffInHours = Math.floor(diffInMinutes / 60)
  const diffInDays = Math.floor(diffInHours / 24)

  if (diffInMinutes < 1) return 'только что'
  if (diffInMinutes < 60) return `${diffInMinutes} мин назад`
  if (diffInHours < 24) return `${diffInHours} ч назад`
  if (diffInDays < 7) return `${diffInDays} дн назад`
  
  return formatDate(date)
}

export function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

export const categories = [
  { id: 'frontend', name: 'Frontend разработка', icon: '💻' },
  { id: 'backend', name: 'Backend разработка', icon: '⚙️' },
  { id: 'fullstack', name: 'Fullstack разработка', icon: '🚀' },
  { id: 'mobile', name: 'Мобильная разработка', icon: '📱' },
  { id: 'design', name: 'UI/UX дизайн', icon: '🎨' },
  { id: 'ai', name: 'Искусственный интеллект', icon: '🤖' },
  { id: 'devops', name: 'DevOps', icon: '🔧' },
  { id: 'qa', name: 'Тестирование', icon: '🔍' },
  { id: 'data', name: 'Анализ данных', icon: '📊' },
  { id: 'other', name: 'Другое', icon: '📝' },
]

export function getCategoryInfo(categoryId: string) {
  return categories.find(cat => cat.id === categoryId) || categories[categories.length - 1]
} 