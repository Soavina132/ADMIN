import { useState, useEffect, useCallback } from 'react'
import { rpc } from '../lib/supabase'
import { Card, Badge, formatAr, Spinner } from '../components/ui'
import { Trophy, ChevronLeft, Medal } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Leaderboard() {
  const nav = useNavigate()
  const [winners, setWinners] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const data = await rpc<any[]>('hall_of_fame')
      setWinners(data || [])
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 bg-dark-950/90 backdrop-blur-lg border-b border-dark-800 px-4 py-3 flex items-center gap-3">
        <button onClick={() => nav('/')} className="text-dark-100/60"><ChevronLeft className="w-5 h-5" /></button>
        <Trophy className="w-5 h-5 text-yellow-400" />
        <h1 className="font-bold text-white">Hall of Fame</h1>
      </header>

      <div className="max-w-2xl mx-auto px-4 mt-4">
        {loading ? (
          <div className="flex justify-center py-8"><Spinner className="w-8 h-8" /></div>
        ) : winners.length === 0 ? (
          <Card className="text-center py-12 text-dark-100/40">
            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Aucun tournoi terminé pour le moment</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {winners.map((w, i) => (
              <Card key={w.id || i} className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${i === 0 ? 'bg-yellow-500/20 text-yellow-400' : i === 1 ? 'bg-gray-400/20 text-gray-300' : i === 2 ? 'bg-orange-700/20 text-orange-500' : 'bg-dark-800 text-dark-100/40'}`}>
                  {i < 3 ? <Medal className="w-5 h-5" /> : i + 1}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white text-sm">{w.name || 'Tournoi'}</p>
                  <p className="text-xs text-dark-100/40">{w.mode} • Saison {w.season}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">{w.winner_pseudo || 'N/A'}</p>
                  <p className="text-xs text-yellow-400">{formatAr(w.prize_pool)}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
