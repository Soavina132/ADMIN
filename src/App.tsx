import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './lib/auth'
import Login from './pages/Login'
import Lobby from './pages/Lobby'
import LudoGame from './pages/LudoGame'
import DominoGame from './pages/DominoGame'
import Tournaments from './pages/Tournaments'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import Terms from './pages/Terms'
import { Spinner } from './components/ui'

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner className="w-10 h-10" /></div>
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Protected><Lobby /></Protected>} />
      <Route path="/game/ludo/:id" element={<Protected><LudoGame /></Protected>} />
      <Route path="/game/domino/:id" element={<Protected><DominoGame /></Protected>} />
      <Route path="/tournaments" element={<Protected><Tournaments /></Protected>} />
      <Route path="/leaderboard" element={<Protected><Leaderboard /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route path="/terms" element={<Protected><Terms /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
