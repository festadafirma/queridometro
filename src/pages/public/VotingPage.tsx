import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { votingsService } from '@/services/votings'
import { participantsService } from '@/services/participants'
import { reactionsService } from '@/services/reactions'
import { votesService } from '@/services/votes'
import { hasVoted, markAsVoted } from '@/lib/device'
import type { Voting, Participant, Reaction, VoteSelection } from '@/types'
import { Button } from '@/components/ui/Button'
import { cn, getInitials } from '@/lib/utils'
import { Send, Share2, Copy, Check, Zap, Trophy } from 'lucide-react'
import toast from 'react-hot-toast'
import confetti from 'canvas-confetti'

export default function VotingPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const [voting, setVoting] = useState<Voting | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [reactions, setReactions] = useState<Reaction[]>([])
  const [selections, setSelections] = useState<Record<string, string[]>>({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [alreadyVoted, setAlreadyVoted] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    load()
  }, [slug])

  const load = async () => {
    try {
      const v = await votingsService.getBySlug(slug!)
      setVoting(v)

      if (v.status !== 'active') {
        setError(v.status === 'closed' ? 'Esta votação foi encerrada.' : 'Esta votação ainda não está ativa.')
        return
      }

      if (v.limit_device) {
        const voted = hasVoted(v.id)
        if (voted) {
          setAlreadyVoted(true)
          // Still check server side
          const serverVoted = await votesService.hasDeviceVoted(v.id)
          if (serverVoted) { setAlreadyVoted(true); return }
        }
      }

      const [p, r] = await Promise.all([
        participantsService.getByVoting(v.id),
        reactionsService.getByVoting(v.id),
      ])
      setParticipants(p)
      setReactions(r)
    } catch {
      setError('Votação não encontrada. Verifique o link.')
    } finally {
      setLoading(false)
    }
  }

  const toggleReaction = useCallback(
    (participantId: string, reactionId: string) => {
      if (!voting) return
      setSelections((prev) => {
        const current = prev[participantId] ?? []
        if (voting.allow_multiple) {
          const next = current.includes(reactionId)
            ? current.filter((id) => id !== reactionId)
            : [...current, reactionId]
          return { ...prev, [participantId]: next }
        } else {
          return { ...prev, [participantId]: current[0] === reactionId ? [] : [reactionId] }
        }
      })
    },
    [voting]
  )

  const totalSelected = Object.values(selections).flat().length

  const handleSubmit = async () => {
    if (!voting || totalSelected === 0) return
    setSubmitting(true)
    try {
      const voteSelections: VoteSelection[] = Object.entries(selections)
        .filter(([, reactionIds]) => reactionIds.length > 0)
        .map(([participantId, reactionIds]) => ({ participantId, reactionIds }))

      await votesService.submitVotes(voting.id, voteSelections)
      markAsVoted(voting.id)
      setSubmitted(true)

      // 🎉 Confetti!
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ff1ab8', '#a855f7', '#06b6d4', '#fbbf24', '#22c55e'],
      })
    } catch (e: any) {
      if (e.message?.includes('duplicate') || e.message?.includes('unique')) {
        toast.error('Parece que você já votou nesta enquete!')
      } else {
        toast.error('Erro ao enviar voto. Tente novamente.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success('Link copiado!')
  }

  const shareWhatsApp = () => {
    const text = `Vote na "${voting?.title}" 🗳️\n${window.location.href}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
  }

  if (loading) return <PublicLoader />
  if (error) return <ErrorState message={error} />
  if (alreadyVoted) return <AlreadyVotedState voting={voting} />
  if (submitted) return <SuccessState voting={voting} onSeeResults={() => navigate(`/resultados/${slug}`)} />
  if (!voting) return null

  return (
    <div className="min-h-screen bg-surface-0 bg-mesh-pink">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-500/6 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8 pb-32">
        {/* Header */}
        <div className="text-center mb-8 animate-slide-down">
          <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 rounded-full px-4 py-1.5 mb-4">
            <Zap size={12} className="text-brand-300" />
            <span className="text-brand-300 text-xs font-body font-medium">{voting.company?.name}</span>
          </div>
          <h1 className="text-3xl font-black text-white font-display tracking-tight mb-2">
            {voting.title}
          </h1>
          {voting.description && (
            <p className="text-slate-400 font-body text-base leading-relaxed">{voting.description}</p>
          )}
        </div>

        {/* Instruction */}
        <div className="bg-surface-100/60 backdrop-blur-sm border border-white/8 rounded-2xl p-4 mb-6 text-center animate-slide-up">
          <p className="text-slate-300 text-sm font-body">
            {voting.allow_multiple
              ? '✨ Selecione quantos emojis quiser para cada pessoa'
              : '👆 Selecione um emoji para cada pessoa'}
          </p>
        </div>

        {/* Participant cards */}
        <div className="space-y-4">
          {participants.map((participant, idx) => (
            <ParticipantCard
              key={participant.id}
              participant={participant}
              reactions={reactions}
              selected={selections[participant.id] ?? []}
              onToggle={(reactionId) => toggleReaction(participant.id, reactionId)}
              delay={idx * 0.05}
            />
          ))}
        </div>
      </div>

      {/* Sticky bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-surface-0 via-surface-0/90 to-transparent">
        <div className="max-w-2xl mx-auto space-y-2">
          {totalSelected > 0 && (
            <p className="text-center text-slate-400 text-xs font-body animate-slide-up">
              {totalSelected} reação{totalSelected !== 1 ? 'ões' : ''} selecionada{totalSelected !== 1 ? 's' : ''}
            </p>
          )}
          <Button
            onClick={handleSubmit}
            loading={submitting}
            disabled={totalSelected === 0}
            size="lg"
            className={cn(
              'w-full text-base transition-all duration-300',
              totalSelected > 0 ? 'animate-glow' : 'opacity-60'
            )}
          >
            <Send size={18} />
            Enviar Votação
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={copyLink} className="flex-1 text-xs">
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copiado!' : 'Copiar link'}
            </Button>
            <Button variant="outline" size="sm" onClick={shareWhatsApp} className="flex-1 text-xs">
              <Share2 size={13} />
              WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Participant Card ─────────────────────────────────────────────────────────

function ParticipantCard({
  participant,
  reactions,
  selected,
  onToggle,
  delay,
}: {
  participant: Participant
  reactions: Reaction[]
  selected: string[]
  onToggle: (reactionId: string) => void
  delay: number
}) {
  const hasAny = selected.length > 0

  return (
    <div
      className={cn(
        'bg-surface-100/80 backdrop-blur-sm border rounded-2xl p-5 transition-all duration-300 animate-scale-in',
        hasAny ? 'border-brand-500/30 shadow-lg shadow-brand-500/10' : 'border-white/8'
      )}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-center gap-4 mb-4">
        {/* Avatar */}
        <div className={cn(
          'w-14 h-14 rounded-2xl flex items-center justify-center overflow-hidden flex-shrink-0 transition-all duration-300',
          hasAny ? 'ring-2 ring-brand-500/50' : 'ring-1 ring-white/10'
        )}>
          {participant.photo_url ? (
            <img src={participant.photo_url} alt={participant.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-brand-500/20 to-neon-purple/20 flex items-center justify-center">
              <span className="text-white text-lg font-bold font-display">
                {getInitials(participant.name)}
              </span>
            </div>
          )}
        </div>

        <div>
          <h3 className="text-white font-semibold font-display text-lg leading-tight">
            {participant.name}
          </h3>
          {participant.nickname && (
            <p className="text-slate-500 text-sm font-body">@{participant.nickname}</p>
          )}
          {hasAny && (
            <p className="text-brand-400 text-xs font-body mt-0.5 animate-slide-down">
              {selected.length} selecionado{selected.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>

      {/* Emoji grid */}
      <div className="flex flex-wrap gap-2">
        {reactions.map((reaction) => {
          const isSelected = selected.includes(reaction.id)
          return (
            <button
              key={reaction.id}
              onClick={() => onToggle(reaction.id)}
              title={reaction.label}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-xl px-3 py-2 transition-all duration-200',
                'border hover:scale-110 active:scale-95 select-none',
                isSelected
                  ? 'border-brand-500/50 bg-brand-500/15 shadow-lg shadow-brand-500/20 scale-110'
                  : 'border-white/8 bg-surface-200 hover:border-white/20 hover:bg-surface-300'
              )}
            >
              <span className="text-2xl leading-none">{reaction.emoji}</span>
              <span className={cn(
                'text-xs font-body leading-none transition-colors',
                isSelected ? 'text-brand-300' : 'text-slate-500'
              )}>
                {reaction.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ── State Pages ──────────────────────────────────────────────────────────────

function PublicLoader() {
  return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="text-5xl animate-bounce-gentle">⏳</div>
        <p className="text-slate-400 font-body animate-pulse">Carregando votação...</p>
      </div>
    </div>
  )
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center p-4">
      <div className="text-center max-w-sm animate-scale-in">
        <div className="text-6xl mb-4">😕</div>
        <h2 className="text-xl font-bold text-white font-display mb-2">Oops!</h2>
        <p className="text-slate-400 font-body mb-6">{message}</p>
        <Button onClick={() => window.location.href = '/'}>Ir para o início</Button>
      </div>
    </div>
  )
}

function AlreadyVotedState({ voting }: { voting: Voting | null }) {
  return (
    <div className="min-h-screen bg-surface-0 bg-mesh-pink flex items-center justify-center p-4">
      <div className="text-center max-w-sm animate-scale-in">
        <div className="text-6xl mb-4 animate-bounce-gentle">🗳️</div>
        <h2 className="text-2xl font-bold text-white font-display mb-2">Já votou!</h2>
        <p className="text-slate-400 font-body mb-2">
          Você já registrou seu voto em <strong className="text-white">{voting?.title}</strong>.
        </p>
        <p className="text-slate-600 text-sm font-body mb-6">Cada dispositivo pode votar apenas uma vez.</p>
        <Button onClick={() => window.location.href = '/'}>Voltar ao início</Button>
      </div>
    </div>
  )
}

function SuccessState({ voting, onSeeResults }: { voting: Voting | null; onSeeResults: () => void }) {
  return (
    <div className="min-h-screen bg-surface-0 bg-mesh-pink flex items-center justify-center p-4">
      <div className="text-center max-w-sm animate-scale-in">
        <div className="text-7xl mb-5 animate-bounce-gentle">🎉</div>
        <h2 className="text-3xl font-black text-white font-display mb-2 tracking-tight">
          Voto registrado!
        </h2>
        <p className="text-slate-400 font-body mb-2 text-lg">
          Obrigado por participar de
        </p>
        <p className="text-brand-300 font-bold font-display text-xl mb-8">
          {voting?.title}
        </p>

        <div className="flex flex-col gap-3">
          {voting?.realtime_results && (
            <Button onClick={onSeeResults} size="lg" className="w-full">
              <Trophy size={18} />
              Ver Resultados
            </Button>
          )}
          <Button variant="outline" onClick={() => window.location.href = '/'} className="w-full">
            Voltar ao início
          </Button>
        </div>
      </div>
    </div>
  )
}
