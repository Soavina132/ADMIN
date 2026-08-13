import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { rpc, supabase } from '../lib/supabase'
import { Card, Button, Badge, formatAr, Spinner } from '../components/ui'
import { Dice5, LogOut, RotateCcw, ChevronLeft, Bot, Check } from 'lucide-react'

const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b']
const SLOTS = [0, 1, 2, 3]

export default function LudoGame() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { user, profile } = useAuth()
  const [game, setGame] = useState<any>(null)
  const [participants, setParticipants] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [rolling, setRolling] = useState(false)
  const [dice, setDice] = useState<number | null>(null)
  const [ready, setReady] = useState(false)
  const subRef = useRef(false)

  const loadGame = useCallback(async () => {
    try {
      const g = await rpc<any>('game_player_status', { _game_id: id })
      if (g) { setGame(g.game || g); setParticipants(g.participants || []); setReady(g.my_ready || false) }
    } catch (e: any) { setError(e.message) }
    setLoading(false)
  }, [id])

  useEffect(() => {
    loadGame()
    const i = setInterval(loadGame, 3000)
    return () => clearInterval(i)
  }, [loadGame])

  const rollDice = async () => {
    setRolling(true)
    setDice(null)
    try {
      // Animate
      for (let i = 0; i < 5; i++) { setDice(Math.floor(Math.random() * 6) + 1); await new Promise(r => setTimeout(r, 80)) }
      const result = await rpc<any>('ludo_roll', { _game_id: id })
      setDice(result?.dice || result?.value || null)
      await loadGame()
    } catch (e: any) { alert(e.message) }
    finally { setRolling(false) }
  }

  const movePawn = async (pawnIdx: number) => {
    try {
      await rpc('ludo_move', { _game_id: id, _pawn_idx: pawnIdx })
      await loadGame()
    } catch (e: any) { alert(e.message) }
  }

  const passTurn = async () => {
    try {
      await rpc('ludo_pass', { _game_id: id })
      await loadGame()
    } catch (e: any) { alert(e.message) }
  }

  const quitGame = async () => {
    if (!confirm('Quitter la partie ? Vous perdrez votre mise.')) return
    try {
      await rpc('ludo_quit', { _game_id: id })
      nav('/')
    } catch (e: any) { alert(e.message) }
  }

  const setReadyFn = async () => {
    try {
      await rpc('ludo_set_ready', { _game_id: id })
      await loadGame()
    } catch (e: any) { alert(e.message) }
  }

  const addBot = async () => {
    try {
      await rpc('ludo_start_solo_bot', { _game_id: id })
      await loadGame()
    } catch (e: any) { alert(e.message) }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner className="w-10 h-10" /></div>
  if (error) return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="text-center max-w-sm">
        <p className="text-red-400 mb-4">{error}</p>
        <Button onClick={() => nav('/')}>Retour</Button>
      </Card>
    </div>
  )

  const status = game?.status || 'waiting'
  const state = game?.state || {}
  const myTurn = state.current_turn === participants.findIndex(p => p.user_id === user?.id)
  const playablePawns = state.playable_pawns || []
  const diceVal = state.last_dice

  return (
    <div className="min-h-screen pb-4">
      <header className="sticky top-0 z-40 bg-dark-950/90 backdrop-blur-lg border-b border-dark-800 px-4 py-3 flex items-center justify-between">
        <button onClick={() => nav('/')} className="flex items-center gap-2 text-dark-100/60 text-sm">
          <ChevronLeft className="w-5 h-5" /> Lobby
        </button>
        <div className="flex items-center gap-2">
          <Badge color={status === 'ongoing' ? 'green' : status === 'finished' ? 'yellow' : 'default'}>
            {status === 'waiting' ? 'En attente' : status === 'ongoing' ? 'En cours' : status === 'finished' ? 'Terminé' : status}
          </Badge>
          <Button variant="danger" size="sm" onClick={quitGame}><LogOut className="w-4 h-4" /></Button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 mt-4 space-y-4">
        {/* Players */}
        <div className="grid grid-cols-4 gap-2">
          {SLOTS.map(slot => {
            const p = participants.find(p => p.slot === slot)
            const isCurrent = state.current_turn === slot
            return (
              <div key={slot} className={`rounded-xl p-2.5 text-center border transition ${isCurrent ? 'border-brand-500 bg-brand-500/10' : 'border-dark-800 bg-dark-900/50'}`}>
                <div className="w-8 h-8 rounded-full mx-auto mb-1 flex items-center justify-center text-white text-xs font-bold" style={{ background: COLORS[slot] }}>
                  {p?.display_name?.charAt(0).toUpperCase() || '?'}
                </div>
                <p className="text-[11px] truncate text-dark-100/70">{p?.display_name || p?.bot_name || 'Vide'}</p>
                {p?.is_bot && <Bot className="w-3 h-3 text-dark-100/40 mx-auto mt-0.5" />}
              </div>
            )
          })}
        </div>

        {/* Board placeholder */}
        <Card className="aspect-square flex items-center justify-center relative overflow-hidden">
          <div className="grid grid-cols-3 gap-1 p-4 w-full h-full">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="rounded-lg bg-dark-800/50 border border-dark-800 flex items-center justify-center text-xs text-dark-100/20">
                {i === 4 && <Dice5 className="w-8 h-8 text-brand-500" />}
              </div>
            ))}
          </div>
          {dice && (
            <div className="absolute inset-0 flex items-center justify-center bg-dark-950/60 backdrop-blur-sm">
              <div className="text-7xl font-black text-brand-500 animate-pop">{dice}</div>
            </div>
          )}
        </Card>

        {/* Controls */}
        {status === 'waiting' && (
          <Card className="text-center space-y-3">
            <p className="text-sm text-dark-100/60">En attente de joueurs...</p>
            <p className="text-xs text-dark-100/40">{participants.length}/{game?.max_players} joueurs</p>
            <div className="flex gap-2 justify-center">
              {!ready && <Button onClick={setReadyFn}><Check className="w-4 h-4 mr-1" /> Prêt</Button>}
              {ready && <Badge color="green">Prêt ✓</Badge>}
              <Button variant="secondary" onClick={addBot}><Bot className="w-4 h-4 mr-1" /> Ajouter bot</Button>
            </div>
          </Card>
        )}

        {status === 'ongoing' && (
          <div className="flex gap-2">
            {myTurn && !diceVal && (
              <Button onClick={rollDice} disabled={rolling} className="flex-1" size="lg">
                <Dice5 className="w-5 h-5 mr-2" /> {rolling ? '...' : 'Lancer le dé'}
              </Button>
            )}
            {myTurn && diceVal && playablePawns.length > 0 && (
              <div className="flex-1 space-y-2">
                <p className="text-center text-sm text-dark-100/60">Dé: {diceVal} — Choisissez un pion</p>
                <div className="flex gap-2 justify-center flex-wrap">
                  {playablePawns.map((idx: number) => (
                    <button key={idx} onClick={() => movePawn(idx)} className="w-14 h-14 rounded-xl bg-brand-600 text-white font-bold text-lg active:scale-95">
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {myTurn && diceVal === 6 && (
              <Button variant="secondary" onClick={passTurn} className="flex-1">Passer</Button>
            )}
            {!myTurn && <p className="text-center text-dark-100/40 text-sm w-full py-3">Tour de l'adversaire...</p>}
          </div>
        )}

        {status === 'finished' && (
          <Card className="text-center space-y-3">
            <Trophy className="w-10 h-10 text-yellow-400 mx-auto" />
            <p className="font-bold text-white">Partie terminée</p>
            {game?.winner_id && <p className="text-sm text-dark-100/60">Gagnant: {participants.find(p => p.user_id === game.winner_id)?.display_name || 'N/A'}</p>}
            <Button onClick={() => nav('/')}><RotateCcw className="w-4 h-4 mr-1" /> Nouvelle partie</Button>
          </Card>
        )}
      </div>
    </div>
  )
}

import { Trophy } from 'lucide-react'
