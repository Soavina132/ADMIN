import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { supabase, Profile } from './supabase'

type AuthCtx = {
  user: any | null
  profile: Profile | null
  loading: boolean
  signIn: (phone: string, password: string) => Promise<void>
  signUp: (phone: string, password: string, pseudo: string) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const Ctx = createContext<AuthCtx>(null!)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  async function loadProfile(uid: string) {
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).single()
    if (data) setProfile(data as Profile)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) loadProfile(session.user.id)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
      if (session?.user) loadProfile(session.user.id)
      else setProfile(null)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  const signIn = async (phone: string, password: string) => {
    const email = phone.includes('@') ? phone : `${phone.replace(/\D/g, '')}@lalao.mada`
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  const signUp = async (phone: string, password: string, pseudo: string) => {
    const email = phone.includes('@') ? phone : `${phone.replace(/\D/g, '')}@lalao.mada`
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { pseudo } }
    })
    if (error) throw error
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }

  const refreshProfile = async () => {
    if (user) await loadProfile(user.id)
  }

  return (
    <Ctx.Provider value={{ user, profile, loading, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => useContext(Ctx)
