import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { Button, Input, Card } from '../components/ui'
import { Gamepad2, Mail, Lock, User } from 'lucide-react'

export default function Login() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pseudo, setPseudo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') await signIn(email, password)
      else await signUp(email, password, pseudo)
    } catch (err: any) {
      setError(err.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className=\"min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-dark-950 via-dark-900 to-dark-950\">
      <div className=\"w-full max-w-sm\">
        <div className=\"text-center mb-8\">
          <div className=\"inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-600 mb-3\">
            <Gamepad2 className=\"w-9 h-9 text-white\" />
          </div>
          <h1 className=\"text-2xl font-bold text-white\">Lalao MADA</h1>
          <p className=\"text-dark-100/50 text-sm mt-1\">Ludo & Domino — Jeux en ligne</p>
        </div>

        <Card className=\"p-5\">
          <div className=\"flex gap-2 mb-4\">
            <button onClick={() => setMode('login')} className={`flex-1 py-2 rounded-lg font-medium text-sm transition ${mode === 'login' ? 'bg-brand-600 text-white' : 'bg-dark-800 text-dark-100/60'}`}>
              Connexion
            </button>
            <button onClick={() => setMode('register')} className={`flex-1 py-2 rounded-lg font-medium text-sm transition ${mode === 'register' ? 'bg-brand-600 text-white' : 'bg-dark-800 text-dark-100/60'}`}>
              Inscription
            </button>
          </div>

          <form onSubmit={submit} className=\"space-y-3\">
            {mode === 'register' && (
              <div className=\"relative\">
                <User className=\"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-100/30\" />
                <Input placeholder=\"Pseudo\" value={pseudo} onChange={e => setPseudo(e.target.value)} className=\"pl-10\" required />
              </div>
            )}
            <div className=\"relative\">
              <Mail className=\"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-100/30\" />
              <Input type=\"email\" placeholder=\"Adresse e-mail\" value={email} onChange={e => setEmail(e.target.value)} className=\"pl-10\" required />
            </div>
            <div className=\"relative\">
              <Lock className=\"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-100/30\" />
              <Input type=\"password\" placeholder=\"Mot de passe\" value={password} onChange={e => setPassword(e.target.value)} className=\"pl-10\" required />
            </div>

            {error && <p className=\"text-red-400 text-sm animate-shake\">{error}</p>}

            <Button type=\"submit\" disabled={loading} className=\"w-full\">
              {loading ? '...' : mode === 'login' ? 'Se connecter' : 'Créer un compte'}
            </Button>
          </form>
        </Card>
        <p className=\"text-center text-dark-100/30 text-xs mt-4\">En continuant, vous acceptez les conditions d'utilisation</p>
      </div>
    </div>
  )
}
