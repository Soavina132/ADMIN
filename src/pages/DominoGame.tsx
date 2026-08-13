import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { rpc, supabase } from '../lib/supabase'
import { Card, Button, Badge, formatAr, Spinner } from '../components/ui'
import { Grid3x3, LogOut, ChevronLeft, Bot, Check, Trophy } from 'lucide-react'

const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b']

export default function DominoGame() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { user } = useAuth()
  const [game, setGame] = useState<any>(null)
  const [participants, setParticipants] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)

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

  const playMove = async (tile: number, side: string) => {
    try {
      await rpc('domino_play', { _game_id: id, _move: { tile, side } })
      await loadGame()
    } catch (e: any) { alert(e.message) }
  }

  const setReadyFn = async () => {
    try {
      await rpc('domino_set_ready', { _game_id: id })
      await loadGame()
    } catch (e: any) { alert(e.message) }
  }

  const addBot = async () => {
    try {
      await rpc('domino_add_bot', { _game_id: id })
      await loadGame()
    } catch (e: any) { alert(e.message) }
  }

  const quitGame = async () => {
    if (!confirm('Quitter la partie ?')) return
    try {
      await rpc('domino_forfeit', { _game_id: id })
      nav('/')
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
  const myIdx = participants.findIndex(p => p.user_id === user?.id)
  const myTurn = state.current_turn === myIdx
  const myHand = state.hands?.[myIdx] || []
  const board = state.board || []
  const leftEnd = state.left_end
  const rightEnd = state.right_end

  return (
    <div className="min-h-screen pb-4">
      <header className="sticky top-0 z-40 bg-dark-950/90 backdrop-blur-lg border-b border-dark-800 px-4 py-3 flex items-center justify-between">
        <button onClick={() => nav('/')} className="flex items-center gap-2 text-dark-100/60 text-sm">
          <ChevronLeft className="w-5 h-5" /> Lobby
        </button>
        <div className="flex items-center gap-2">
          <Badge color={status === 'ongoing' ? 'green' : status === 'finished' ? 'yellow' : 'default'}>
            {status === 'waiting' ? 'En attente' : status === 'ongoing' ? 'En cours' : 'Terminé'}
          </Badge>
          <Button variant="danger" size="sm" onClick={quitGame}><LogOut className="w-4 h-4" /></Button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 mt-4 space-y-4">
        {/* Players */}
        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map(slot => {
            const p = participants.find(p => p.slot === slot)
            const isCurrent = state.current_turn === slot
            return (
              <div key={slot} className={`rounded-xl p-2.5 text-center border transition ${isCurrent ? 'border-brand-500 bg-brand-500/10' : 'border-dark-800 bg-dark-900/50'}`}>
                <div className="w-8 h-8 rounded-full mx-auto mb-1 flex items-center justify-center text-white text-xs font-bold" style={{ background: COLORS[slot] }}>
                  {p?.display_name?.charAt(0).toUpperCase() || '?'}
                </div>
                <p className="text-[11px] truncate text-dark-100/70">{p?.display_name || p?.bot_name || 'Vide'}</p>
                <p className="text-[10px] text-dark-100/40">{state.hand_counts?.[slot] ?? '?'} tuiles</p>
              </div>
            )
          })}
        </div>

        {/* Board */}
        <Card className="min-h-[120px] flex items-center justify-center overflow-x-auto">
          <div className="flex gap-1 items-center flex-wrap justify-center">
            {board.length === 0 ? (
              <span className="text-dark-100/30 text-sm">Plateau vide</span>
            ) : (
              board.map((tile: number[], i: number) => (
                <div key={i} className="flex items-center gap-0.5">
                  {i > 0 && <div className="w-2 h-0.5 bg-dark-100/20" />}
                  <div className="flex bg-dark-800 rounded-md overflow-hidden border border-dark-700">
                    <div className="w-7 h-10 flex items-center justify-center text-sm font-bold text-white border-r border-dark-700">{tile[0]}</div>
                    <div className="w-7 h-10 flex items-center justify-center text-sm font-bold text-white">{tile[1]}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {board.length > 0 && (
          <p className="text-center text-xs text-dark-100/40">Extremites: {leftEnd} | {rightEnd}</p>
        )}

        {/* Controls */}
        {status === 'waiting' && (
          <Card className="text-center space-y-3">
            <p className="text-sm text-dark-100/60">En attente de joueurs...</p>
            <p className="text-xs text-dark-100/40">{participants.length}/{game?.max_players} joueurs</p>
            <div className="flex gap-2 justify-center">
              {!ready && <Button onClick={setReadyFn}><Check className="w-4 h-4 mr-1" /> Prêt</Button>}
              {ready && <Badge color="green">Prêt ✓</Badge>}
              <Button variant="secondary" onClick={addBot}><Bot className="w-4 h-4 mr-1" /> Bot</Button>
            </div>
          </Card>
        )}

        {status === 'ongoing' && myTurn && (
          <div>
            <p className="text-center text-sm text-dark-100/60 mb-2">Votre tour</p>
            <div className="flex gap-2 justify-center flex-wrap">
              {myHand.length === 0 ? (
                <p className="text-dark-100/40">Aucune tuile</p>
              ) : (
                myHand.map((tile: number[], i: number) => (
                  <div key={i} className="space-y-1">
                    <div className="flex bg-dark-700 rounded-md overflow-hidden border border-brand-500/30">
                      <div className="w-8 h-12 flex items-center justify-center text-base font-bold text-white border-r border-dark-600">{tile[0]}</div>
                      <div className="w-8 h-12 flex items-center justify-center text-base font-bold text-white">{tile[1]}</div>
                    </div>
                    <div className="flex gap-1 justify-center">
                      <button onClick={() => playMove(i, 'left')} className="text-[10px] px-1.5 py-0.5 rounded bg-dark-800 text-dark-100/60 hover:bg-brand-600 hover:text-white">← G</button>
                      <button onClick={() => playMove(i, 'right')} className="text-[10px] px-1.5 py-0.5 rounded bg-dark-800 text-dark-100/60 hover:bg-brand-600 hover:text-white">D →</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {status === 'ongoing' && !myTurn && (
          <p className="text-center text-dark-100/40 text-sm w-full py-3">Tour de l'adversaire...</p>
        )}

        {status === 'finished' && (
          <Card className="text-center space-y-3">
            <Trophy className="w-10 h-10 text-yellow-400 mx-auto" />
            <p className="font-bold text-white">Partie terminée</p>
            {game?.winner_id && <p className="text-sm text-dark-100/60">Gagnant: {participants.find(p => p.user_id === game.winner_id)?.display_name || 'N/A'}</p>}
            <Button onClick={() => nav('/')}>Nouvelle partie</Button>
          </Card>
        )}
      </div>
    </div>
  )
}
