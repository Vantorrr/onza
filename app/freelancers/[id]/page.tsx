'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { Database } from '@/types/supabase'
import { ArrowLeft, Star, Link as LinkIcon } from 'lucide-react'
import { timeAgo } from '@/lib/utils'

type PublicUser = Database['public']['Tables']['users']['Row']

type Review = Database['public']['Tables']['reviews']['Row'] & {
  reviewer?: PublicUser
}

export default function PublicFreelancerPage() {
  const params = useParams()
  const router = useRouter()
  const userId = useMemo(() => (Array.isArray(params?.id) ? params?.id[0] : (params?.id as string)), [params])

  const [profile, setProfile] = useState<PublicUser | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    fetchData()
  }, [userId])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [userRes, reviewsRes] = await Promise.all([
        supabase.from('users').select('*').eq('id', userId).single(),
        supabase
          .from('reviews')
          .select('*, reviewer:users!reviews_reviewer_id_fkey(*)')
          .eq('reviewed_id', userId)
          .order('created_at', { ascending: false })
      ])

      if (userRes.error) throw userRes.error
      setProfile(userRes.data as PublicUser)
      if (!reviewsRes.error) setReviews((reviewsRes.data || []) as Review[])
    } catch (e) {
      // fallback
    } finally {
      setLoading(false)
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

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container py-8">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Назад
          </Button>
          <div className="mt-6 card p-8 text-center">Профиль не найден</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container py-8">
        <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Назад
        </button>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-2xl font-bold text-primary-600">
                    {profile.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
                  <div className="text-gray-600 text-sm">
                    {profile.role === 'client' ? 'Заказчик' : 'Исполнитель'} • На платформе с {new Date(profile.created_at).getFullYear()}
                  </div>
                  <div className="flex items-center space-x-2 mt-2 text-sm">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="font-medium">{(profile.rating ?? 0).toFixed(1)}</span>
                    <span className="text-gray-500">({profile.total_reviews} отзывов)</span>
                  </div>
                </div>
              </div>

              {profile.description && (
                <div className="prose max-w-none">
                  <h3 className="text-lg font-semibold mb-2">О себе</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{profile.description}</p>
                </div>
              )}

              {profile.tags && profile.tags.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold mb-2">Навыки</h3>
                  <div className="flex flex-wrap gap-2">
                    {profile.tags.map((tag, idx) => (
                      <span key={idx} className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {profile.portfolio_links && profile.portfolio_links.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold mb-2">Портфолио</h3>
                  <div className="space-y-2">
                    {profile.portfolio_links.map((link, idx) => (
                      <a
                        key={idx}
                        href={link.startsWith('http') ? link : `https://${link}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center text-primary-600 hover:underline"
                      >
                        <LinkIcon className="w-4 h-4 mr-2" />
                        <span className="truncate">{link}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Отзывы</h3>
              {reviews.length === 0 ? (
                <div className="text-gray-500">Пока нет отзывов</div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div key={r.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span className="font-medium">{r.rating}</span>
                        </div>
                        <div className="text-xs text-gray-500">{timeAgo(r.created_at)}</div>
                      </div>
                      <div className="text-gray-700 mb-2 whitespace-pre-wrap">{r.comment}</div>
                      {r.reviewer && (
                        <div className="text-xs text-gray-500">От: {r.reviewer.name}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-2">Действия</h3>
              <div className="space-y-2">
                <Link href={`/orders`}>
                  <Button className="w-full">Разместить заказ</Button>
                </Link>
                <Link href={`/deals`}>
                  <Button variant="outline" className="w-full">Перейти к сделкам</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


