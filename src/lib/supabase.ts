import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://gifwfjgciwbsottztzoc.supabase.co'
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpZndmamdjaXdic290dHp0em9jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3MTgyNDgsImV4cCI6MjEwMTI5NDI0OH0.dRhKaWGeolYpTlAjb6ayrGOmsEPPIz89yOEEGklOTRs'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  realtime: { params: { eventsPerSecond: 10 } },
})

// Helper to call RPC functions
export async function rpc<T = any>(name: string, params: Record<string, any> = {}): Promise<T> {
  const { data, error } = await supabase.rpc(name, params)
  if (error) throw error
  return data as T
}

export type Game = {
  id: string
  max_players: number
  stake: number
  pot: number
  mode: string
  status: string
  host_id?: string
  created_at?: string
  state?: any
  room_code?: string
  is_private?: boolean
  current_turn?: number
}

export type Profile = {
  id: string
  pseudo: string
  balance_ar: number
  phone_verified: boolean
  referral_code: string
  referral_unlocked: boolean
  elo_rating?: number
  banned?: boolean
  created_at?: string
}

export type Tournament = {
  id: string
  name: string
  mode: string
  season: number
  status: string
  entry_fee: number
  prize_pool: number
  max_players: number
  winner_id?: string
  winner_pseudo?: string
  finished_at?: string
  top3?: any
}
