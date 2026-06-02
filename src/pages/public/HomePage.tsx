import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Zap, ArrowRight } from 'lucide-react'

const FLOATING_EMOJIS = ['❤️', '🤯', '😂', '🔥', '🏆', '🫶', '🎉', '✨', '💫', '🎊', '🦄', '🌈']

export default function HomePage() {
  const [code, setCode] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const slug = code.trim().replace(/^.*\/v\//, '')
    if (slug) navigate(`/v/${slug}`)
  }

  return (
    <div className="min-h-screen bg-surface-0 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-mesh-pink opacity-60" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/5 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-neon-purple/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      {/* Floating emojis */}
      {FLOATING_EMOJIS.map((emoji, i) => (
        <div
          key={i}
          className="fixed text-2xl select-none pointer-events-none opacity-15 animate-float"
          style={{
            left: `${(i * 8.33) % 100}%`,
            top: `${(i * 17 + 10) % 80}%`,
            animationDelay: `${i * 0.4}s`,
            animationDuration: `${3 + (i % 3)}s`,
          }}
        >
          {emoji}
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 w-full max-w-md px-4 text-center animate-slide-up">
        {/* Logo */}
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-2xl shadow-brand-500/40 mb-5 animate-glow">
            <Zap size={36} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-white font-display tracking-tight mb-2">
            Queridômetro
          </h1>
          <p className="text-slate-400 font-body text-lg">
            Votações lúdicas para sua equipe 🎉
          </p>
        </div>

        {/* Card */}
        <div className="bg-surface-100/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl">
          <p className="text-slate-300 font-body text-sm mb-5 leading-relaxed">
            Insira o código ou link da votação que você recebeu
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <Input
              placeholder="oscar-da-firma-2026"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="text-center text-base"
              autoFocus
            />
            <Button type="submit" size="lg" disabled={!code.trim()} className="w-full">
              Entrar para votar
              <ArrowRight size={18} />
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/8">
            <p className="text-slate-600 text-xs font-body">
              Votações anônimas e seguras 🔒
            </p>
          </div>
        </div>

        {/* Admin link */}
        <p className="mt-6 text-slate-600 text-xs font-body">
          É administrador?{' '}
          <a href="/admin" className="text-brand-400 hover:text-brand-300 transition-colors">
            Acesse o painel
          </a>
        </p>
      </div>
    </div>
  )
}
