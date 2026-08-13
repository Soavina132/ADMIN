import { useState, useEffect, useCallback } from 'react'
import { rpc, Tournament } from '../lib/supabase'
import { Card, Button, Badge, formatAr, Spinner } from '../components/ui'
import { Trophy, Users, Clock, ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Tournaments() {
  const nav = useNavigate()
  const [list, setList] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await rpc<Tournament[]>('list_tournaments')
      setList(data || [])
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  useEffect(() => { load(); const i = setInterval(load, 10000); return () => clearInterval(i) }, [load])

  const register = async (tid: string) => {
    setRegistering(tid)
    try {
      await rpc('tournament_register', { _tid: tid })
      await load()
    } catch (e: any) { alert(e.message) }
    finally { setRegistering(null) }
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 bg-dark-950/90 backdrop-blur-lg border-b border-dark-800 px-4 py-3 flex items-center gap-3">
        <button onClick={() => nav('/')} className="text-dark-100/60"><ChevronLeft className="w-5 h-5" /></button>
        <Trophy className="w-5 h-5 text-yellow-400" />
        <h1 className="font-bold text-white">Tournois</h1>
      </header>

      <div className="max-w-2xl mx-auto px-4 mt-4">
        {loading ? (
          <div className="flex justify-center py-8"><Spinner className="w-8 h-8" /></div>
        ) : list.length === 0 ? (
          <Card className="text-center py-12 text-dark-100/40">
            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Aucun tournoi disponible pour le moment</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {list.map(t => (
              <Card key={t.id} className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-white">{t.name || 'Tournoi'}</h3>
                    <p className="text-xs text-dark-100/50">Saison {t.season} • Mode {t.mode}</p>
                  </div>
                  <Badge color={t.status === 'open' ? 'green' : t.status === 'ongoing' ? 'yellow' : 'default'}>
                    {t.status === 'open' ? 'Ouvert' : t.status === 'ongoing' ? 'En cours' : t.status === 'finished' ? 'Terminé' : t.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-dark-800/50 py-2">
                    <p className="text-xs text-dark-100/40">Inscription</p>
                    <p className="text-sm font-semibold text-white">{formatAr(t.entry_fee)}</p>
                  </div>
                  <div className="rounded-lg bg-dark-800/50 py-2">
                    <p className="text-xs text-dark-100/40">Cagnotte</p>
                    <p className="text-sm font-semibold text-yellow-400">{formatAr(t.prize_pool)}</p>
                  </div>
                  <div className="rounded-lg bg-dark-800/50 py-2">
                    <p className="text-xs text-dark-100/40">Joueurs</p>
                    <p className="text-sm font-semibold text-white">{t.max_players}</p>
                  </div>
                </div>

                {t.status === 'open' && (
                  <Button onClick={() => register(t.id)} disabled={registering === t.id} className="w-full">
                    {registering === t.id ? '...' : `S'inscrire — ${formatAr(t.entry_fee)}`}
                  </Button>
                )}

                {t.status === 'finished' && t.winner_pseudo && (
                  <div className="flex items-center gap-2 text-sm">
                    <Trophy className="w-4 h-4 text-yellow-400" />
                    <span className="text-dark-100/60">Gagnant: <span className="text-white font-medium">{t.winner_pseudo}</span></span>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
