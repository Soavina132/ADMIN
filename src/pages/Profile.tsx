import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../lib/auth'
import { rpc } from '../lib/supabase'
import { Card, Button, Badge, formatAr, Spinner, Input } from '../components/ui'
import { Wallet, Gift, Users, ChevronLeft, Copy, Phone, Award } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Profile() {
  const nav = useNavigate()
  const { profile, user, refreshProfile } = useAuth()
  const [bonus, setBonus] = useState<any>(null)
  const [referrals, setReferrals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  const load = useCallback(async () => {
    try {
      const [b, refs] = await Promise.all([
        rpc<any>('get_daily_bonus_status'),
        rpc<any[]>('get_my_referrals').catch(() => []),
      ])
      setBonus(b)
      setReferrals(refs || [])
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const claimBonus = async () => {
    try {
      await rpc('claim_daily_bonus')
      await load()
      await refreshProfile()
    } catch (e: any) { alert(e.message) }
  }

  const copyReferral = () => {
    navigator.clipboard.writeText(profile?.referral_code || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) return <div className="flex justify-center py-8"><Spinner className="w-8 h-8" /></div>

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 bg-dark-950/90 backdrop-blur-lg border-b border-dark-800 px-4 py-3 flex items-center gap-3">
        <button onClick={() => nav('/')} className="text-dark-100/60"><ChevronLeft className="w-5 h-5" /></button>
        <h1 className="font-bold text-white">Profil</h1>
      </header>

      <div className="max-w-2xl mx-auto px-4 mt-4 space-y-4">
        {/* Profile Card */}
        <Card className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-600 flex items-center justify-center text-white text-2xl font-bold">
            {profile?.pseudo?.charAt(0).toUpperCase() || '?'}
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-white text-lg">{profile?.pseudo}</h2>
            <div className="flex items-center gap-2 mt-1">
              {profile?.phone_verified ? <Badge color="green"><Phone className="w-3 h-3" /> Vérifié</Badge> : <Badge>Téléphone non vérifié</Badge>}
              <Badge><Award className="w-3 h-3" /> ELO {profile?.elo_rating || 1000}</Badge>
            </div>
          </div>
        </Card>

        {/* Balance */}
        <Card>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-xs text-dark-100/40">Solde</p>
                <p className="text-xl font-bold text-white">{formatAr(profile?.balance_ar)}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Daily Bonus */}
        {bonus?.can_claim && (
          <Card className="flex items-center justify-between animate-glow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                <Gift className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">Bonus quotidien</p>
                <p className="text-xs text-dark-100/50">Streak: {bonus.streak} • {formatAr(bonus.base_amount)}</p>
              </div>
            </div>
            <Button size="sm" onClick={claimBonus}>Réclamer</Button>
          </Card>
        )}

        {/* Referral */}
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-500" />
            <h3 className="font-semibold text-white text-sm">Code de parrainage</h3>
          </div>
          <div className="flex items-center gap-2">
            <Input value={profile?.referral_code || ''} readOnly className="font-mono text-center text-lg" />
            <Button variant="secondary" onClick={copyReferral}>
              <Copy className="w-4 h-4" />
            </Button>
          </div>
          {copied && <p className="text-xs text-green-400">Copié !</p>}
          {!profile?.referral_unlocked && (
            <p className="text-xs text-dark-100/40">Parrainez un ami pour débloquer des bonus</p>
          )}
          {referrals.length > 0 && (
            <div>
              <p className="text-xs text-dark-100/40 mb-1">Vos filleuls ({referrals.length}):</p>
              <div className="space-y-1">
                {referrals.slice(0, 5).map(r => (
                  <div key={r.id} className="flex items-center justify-between text-sm">
                    <span className="text-dark-100/70">{r.pseudo}</span>
                    {r.referral_unlocked && <Badge color="green">Débloqué</Badge>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Terms */}
        <button onClick={() => nav('/terms')} className="block text-center text-sm text-dark-100/40 py-2">
          Conditions d'utilisation
        </button>
      </div>
    </div>
  )
}
