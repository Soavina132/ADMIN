import { useState, useEffect, useCallback } from 'react'
import { rpc } from '../lib/supabase'
import { Card, Spinner } from '../components/ui'
import { ChevronLeft, FileText } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Terms() {
  const nav = useNavigate()
  const [terms, setTerms] = useState('')
  const [privacy, setPrivacy] = useState('')
  const [tab, setTab] = useState<'terms' | 'privacy'>('terms')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    rpc<any[]>('get_legal_texts').then(data => {
      if (data && data[0]) {
        setTerms(data[0].terms_text || data[0].terms_html || '')
        setPrivacy(data[0].privacy_html || '')
      }
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 bg-dark-950/90 backdrop-blur-lg border-b border-dark-800 px-4 py-3 flex items-center gap-3">
        <button onClick={() => nav('/profile')} className="text-dark-100/60"><ChevronLeft className="w-5 h-5" /></button>
        <FileText className="w-5 h-5 text-brand-500" />
        <h1 className="font-bold text-white">Conditions</h1>
      </header>

      <div className="max-w-2xl mx-auto px-4 mt-4">
        <div className="flex gap-2 mb-4">
          <button onClick={() => setTab('terms')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${tab === 'terms' ? 'bg-brand-600 text-white' : 'bg-dark-800 text-dark-100/60'}`}>Conditions</button>
          <button onClick={() => setTab('privacy')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${tab === 'privacy' ? 'bg-brand-600 text-white' : 'bg-dark-800 text-dark-100/60'}`}>Confidentialité</button>
        </div>

        {loading ? <div className="flex justify-center py-8"><Spinner /></div> : (
          <Card>
            <div className="prose prose-invert max-w-none text-sm text-dark-100/70 whitespace-pre-wrap">
              {tab === 'terms' ? terms || 'Aucune condition définie.' : privacy || 'Aucune politique de confidentialité définie.'}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
