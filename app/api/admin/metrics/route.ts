import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function GET() {
  const supabase = createServerSupabaseClient()
  try {
    const [usersCnt, ordersOpen, ordersInProgress, ordersCompleted, ordersCancelled, dealsPending, dealsEscrowed, dealsCompleted, dealsDisputed, dealsCancelled, reviewsCnt] = await Promise.all([
      supabase.from('users').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'open'),
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'in_progress'),
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'cancelled'),
      supabase.from('deals').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('deals').select('id', { count: 'exact', head: true }).eq('status', 'escrowed'),
      supabase.from('deals').select('id', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.from('deals').select('id', { count: 'exact', head: true }).eq('status', 'disputed'),
      supabase.from('deals').select('id', { count: 'exact', head: true }).eq('status', 'cancelled'),
      supabase.from('reviews').select('id', { count: 'exact', head: true }),
    ])

    return NextResponse.json({
      users: usersCnt.count || 0,
      orders: {
        open: ordersOpen.count || 0,
        in_progress: ordersInProgress.count || 0,
        completed: ordersCompleted.count || 0,
        cancelled: ordersCancelled.count || 0,
      },
      deals: {
        pending: dealsPending.count || 0,
        escrowed: dealsEscrowed.count || 0,
        completed: dealsCompleted.count || 0,
        disputed: dealsDisputed.count || 0,
        cancelled: dealsCancelled.count || 0,
      },
      reviews: reviewsCnt.count || 0,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Internal error' }, { status: 500 })
  }
}


