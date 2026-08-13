import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../lib/auth'
import { rpc, Game } from '../lib/supabase'
import { Card, Button, Badge, formatAr, Modal, Input, Spinner } from '../components/ui'
import { Dice5, Grid3x3, Plus, Users, Wallet, Trophy, Gift, LogOut, Zap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Lobby() {
  const { user, profile, signOut, refreshProfile } = useAuth()
  const nav = useNavigate()
  const [openGames, setOpenGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [bonus, setBonus] = useState<any>(null)
  const [creating, setCreating] = useState(false)

  const [gameType, setGameType] = useState<'ludo' | 'domino'>('ludo')
  const [stake, setStake] = useState(200)
  const [maxPlayers, setMaxPlayers] = useState(2)
  const [isPrivate, setIsPrivate] = useState(false)

  const loadGames = useCallback(async () => {
    try {
      const games = await rpc<Game[]>('list_public_open_games')
      setOpenGames(games || [])
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  const loadBonus = useCallback(async () => {
    try {
      const b = await rpc<any>('get_daily_bonus_status')
      setBonus(b)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => { loadGames(); loadBonus(); const i = setInterval(loadGames, 5000); return () => clearInterval(i) }, [loadGames, loadBonus])

  const claimBonus = async () => {
    try {
      await rpc('claim_daily_bonus')
      await loadBonus()
      await refreshProfile()
    } catch (e: any) { alert(e.message) }
  }

  const createGame = async () => {
    setCreating(true)
    try {
      let id: string
      if (gameType === 'ludo') {
        id = await rpc<string>('ludo_create', {
          _max_players: maxPlayers, _stake: stake, _mode: '1v1', _match_type: 'ranked'
        })
      } else {
        id = await rpc<string>('domino_create', {
          _stake: stake, _max: maxPlayers, _private: isPrivate, _mode: '1v1',
          _commission: 10, _target_score: 100, _draw_mode: 'new_round', _first_tile_rule: 'lowest'
        })
      }
      nav(`/game/${gameType}/${id}`)
    } catch (e: any) { alert(e.message) }
    finally { setCreating(false) }
  }

  const joinGame = async (g: Game) => {
    const type = g.mode?.includes('domino') ? 'domino' : 'ludo'
    try {
      await rpc('join_game', { _game_id: g.id })
      nav(`/game/${type}/${g.id}`)
    } catch (e: any) { alert(e.message) }
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-dark-950/90 backdrop-blur-lg border-b border-dark-800 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center">
              <Dice5 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white text-sm">Lalao MADA</h1>
              <p className="text-[10px] text-dark-100/40">{profile?.pseudo}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-dark-800 rounded-full px-3 py-1.5">
              <Wallet className="w-4 h-4 text-brand-500" />
              <span className="text-sm font-semibold text-white">{formatAr(profile?.balance_ar)}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={signOut} className="px-2">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 mt-4 space-y-4">
        {/* Daily Bonus */}
        {bonus?.can_claim && (
          <Card className="flex items-center justify-between animate-glow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                <Gift className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">Bonus quotidien</p>
                <p className="text-xs text-dark-100/50">Réclamez {formatAr(bonus.base_amount)}</p>
              </div>
            </div>
            <Button size="sm" onClick={claimBonus}>Réclamer</Button>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => { setGameType('ludo'); setShowCreate(true) }} className="rounded-2xl bg-gradient-to-br from-red-600/20 to-orange-600/20 border border-red-600/30 p-4 text-left active:scale-95 transition">
            <Dice5 className="w-8 h-8 text-red-400 mb-2" />
            <p className="font-bold text-white">Ludo</p>
            <p className="text-xs text-dark-100/40">Créer une partie</p>
          </button>
          <button onClick={() => { setGameType('domino'); setShowCreate(true) }} className="rounded-2xl bg-gradient-to-br from-blue-600/20 to-cyan-600/20 border border-blue-600/30 p-4 text-left active:scale-95 transition">
            <Grid3x3 className="w-8 h-8 text-blue-400 mb-2" />
            <p className="font-bold text-white">Domino</p>
            <p className="text-xs text-dark-100/40">Créer une partie</p>
          </button>
        </div>

        {/* Open Games */}
        <div>
          <h2 className="font-semibold text-white text-sm mb-2 flex items-center gap-2">
            <Zap className="w-4 h-4 text-brand-500" /> Parties ouvertes
          </h2>
          {loading ? (
            <div className="flex justify-center py-8"><Spinner /></div>
          ) : openGames.length === 0 ? (
            <Card className="text-center py-8 text-dark-100/40 text-sm">
              Aucune partie ouverte. Créez-en une !
            </Card>
          ) : (
            <div className="space-y-2">
              {openGames.map(g => (
                <Card key={g.id} className="flex items-center justify-between animate-pop">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${g.mode?.includes('domino') ? 'bg-blue-500/20' : 'bg-red-500/20'}`}>
                      {g.mode?.includes('domino') ? <Grid3x3 className="w-5 h-5 text-blue-400" /> : <Dice5 className="w-5 h-5 text-red-400" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{g.mode?.includes('domino') ? 'Domino' : 'Ludo'} {g.max_players} joueurs</p>
                      <p className="text-xs text-dark-100/40">Mise: {formatAr(g.stake)} • Pot: {formatAr(g.pot)}</p>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => joinGame(g)}>Rejoindre</Button>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Nav buttons */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <button onClick={() => nav('/tournaments')} className="rounded-xl bg-dark-900 border border-dark-800 p-3 text-center active:scale-95 transition">
            <Trophy className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
            <span className="text-xs text-dark-100/60">Tournois</span>
          </button>
          <button onClick={() => nav('/leaderboard')} className="rounded-xl bg-dark-900 border border-dark-800 p-3 text-center active:scale-95 transition">
            <Users className="w-6 h-6 text-green-400 mx-auto mb-1" />
            <span className="text-xs text-dark-100/60">Classement</span>
          </button>
          <button onClick={() => nav('/profile')} className="rounded-xl bg-dark-900 border border-dark-800 p-3 text-center active:scale-95 transition">
            <Wallet className="w-6 h-6 text-brand-500 mx-auto mb-1" />
            <span className="text-xs text-dark-100/60">Profil</span>
          </button>
        </div>
      </div>

      {/* Create Game Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title={`Créer — ${gameType === 'ludo' ? 'Ludo' : 'Domino'}`}>
        <div className="space-y-3">
          <div className="flex gap-2">
            <button onClick={() => setGameType('ludo')} className={`flex-1 py-2.5 rounded-lg text-sm font-medium ${gameType === 'ludo' ? 'bg-red-600 text-white' : 'bg-dark-800 text-dark-100/60'}`}>🎲 Ludo</button>
            <button onClick={() => setGameType('domino')} className={`flex-1 py-2.5 rounded-lg text-sm font-medium ${gameType === 'domino' ? 'bg-blue-600 text-white' : 'bg-dark-800 text-dark-100/60'}`}>🀫 Domino</button>
          </div>
          <Input label="Mise (Ar)" type="number" value={stake} onChange={e => setStake(+e.target.value)} min={0} step={100} />
          <div>
            <label className="block text-sm text-dark-100/70 mb-1.5">Joueurs</label>
            <div className="flex gap-2">
              {[2, 3, 4].map(n => (
                <button key={n} onClick={() => setMaxPlayers(n)} className={`flex-1 py-2.5 rounded-lg text-sm font-medium ${maxPlayers === n ? 'bg-brand-600 text-white' : 'bg-dark-800 text-dark-100/60'}`}>{n}P</button>
              ))}
            </div>
          </div>
          <Button onClick={createGame} disabled={creating} className="w-full">
            {creating ? 'Création...' : `Créer — ${formatAr(stake)}`}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
