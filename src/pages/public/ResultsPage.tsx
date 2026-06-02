import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { votingsService } from '@/services/votings'
import { participantsService } from '@/services/participants'
import { reactionsService } from '@/services/reactions'
import { votesService } from '@/services/votes'
import type { Voting, ParticipantResult } from '@/types'
import { Button } from '@/components/ui/Button'
import { MEDAL_EMOJIS, getInitials } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Share2, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

export default function PublicResultsPage() {
  const { slug } = useParams<{ slug: string }>()
  const [voting, setVoting] = useState<Voting | null>(null)
  const [results, setResults] = useState<ParticipantResult[]>([])
  const [totalVotes, setTotalVotes] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { if (slug) load() }, [slug])

  const load = async () => {
    try {
      const v = await votingsService.getBySlug(slug!)
      if (!v.realtime_results && v.status !== 'closed') {
        setError('Os resultados desta votação ainda não estão disponíveis.')
        return
      }
      setVoting(v)
      const [participants, reactions, total] = await Promise.all([
        participantsService.getByVoting(v.id),
        reactionsService.getByVoting(v.id),
        votesService.getTotalVotes(v.id),
      ])
      const r = await votesService.getResults(v.id, participants, reactions)
      setResults(r.sort((a, b) => b.totalVotes - a.totalVotes))
      setTotalVotes(total)
    } catch {
      setError('Votação não encontrada.')
    } finally {
      setLoading(false)
    }
  }

  const share = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copiado!')
  }

  if (loading) return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center">
      <div className="text-5xl animate-bounce-gentle">📊</div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center p-4 text-center">
      <div>
        <div className="text-5xl mb-4">🔒</div>
        <p className="text-slate-400 font-body">{error}</p>
      </div>
    </div>
  )

  const maxVotes = Math.max(...results.map((r) => r.totalVotes), 1)
  const topEmoji = (() => {
    const all: Record<string, { emoji: string; label: string; count: number }> = {}
    results.forEach((r) => r.reactionCounts.forEach(({ reaction, count }) => {
      if (!all[reaction.id]) all[reaction.id] = { emoji: reaction.emoji, label: reaction.label, count: 0 }
      all[reaction.id].count += count
    }))
    return Object.values(all).sort((a, b) => b.count - a.count)[0]
  })()

  return (
    <div className="min-h-screen bg-surface-0 bg-mesh-pink">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-500/6 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8 animate-slide-down">
          <div className="text-5xl mb-3 animate-bounce-gentle">🏆</div>
          <h1 className="text-3xl font-black text-white font-display mb-1">{voting?.title}</h1>
          <p className="text-slate-400 font-body text-sm">{voting?.company?.name}</p>

          <div className="flex items-center justify-center gap-4 mt-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-white font-mono">{totalVotes}</p>
              <p className="text-slate-500 text-xs font-body">votos totais</p>
            </div>
            {topEmoji && (
              <div className="text-center">
                <p className="text-2xl">{topEmoji.emoji}</p>
                <p className="text-slate-500 text-xs font-body">mais usado</p>
              </div>
            )}
            <div className="text-center">
              <p className="text-2xl font-bold text-white font-mono">{results.length}</p>
              <p className="text-slate-500 text-xs font-body">participantes</p>
            </div>
          </div>
        </div>

        {/* Top 3 podium */}
        {results.length >= 3 && (
          <div className="flex items-end justify-center gap-3 mb-8 animate-slide-up">
            {[results[1], results[0], results[2]].map((result, podIdx) => {
              const actualRank = podIdx === 0 ? 1 : podIdx === 1 ? 0 : 2
              const heights = ['h-24', 'h-32', 'h-20']
              return (
                <div key={result.participant.id} className="flex flex-col items-center gap-2 flex-1">
                  <span className="text-2xl">{MEDAL_EMOJIS[actualRank]}</span>
                  <div className="w-12 h-12 rounded-2xl overflow-hidden flex items-center justify-center bg-surface-300 ring-2 ring-white/10">
                    {result.participant.photo_url ? (
                      <img src={result.participant.photo_url} alt={result.participant.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white text-sm font-bold font-display">{getInitials(result.participant.name)}</span>
                    )}
                  </div>
                  <p className="text-white text-xs font-body font-medium text-center leading-tight">{result.participant.name}</p>
                  <div className={cn(
                    'w-full rounded-t-xl flex items-center justify-center',
                    heights[podIdx],
                    podIdx === 1 ? 'bg-gradient-to-t from-brand-600 to-brand-400' : 'bg-surface-300'
                  )}>
                    <span className={cn('font-bold font-mono text-sm', podIdx === 1 ? 'text-white' : 'text-slate-300')}>
                      {result.totalVotes}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Full ranking */}
        <div className="space-y-3 mb-8">
          {results.map((result, idx) => (
            <div
              key={result.participant.id}
              className={cn(
                'rounded-2xl p-4 border transition-all animate-scale-in',
                idx === 0
                  ? 'bg-gradient-to-r from-brand-500/15 to-brand-600/10 border-brand-500/30 shadow-lg shadow-brand-500/10'
                  : 'bg-surface-100/80 border-white/8'
              )}
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl w-7 text-center">{MEDAL_EMOJIS[idx] ?? `#${idx + 1}`}</span>
                <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center bg-surface-300 flex-shrink-0">
                  {result.participant.photo_url ? (
                    <img src={result.participant.photo_url} alt={result.participant.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white text-sm font-bold font-display">{getInitials(result.participant.name)}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold font-display truncate">{result.participant.name}</p>
                  {result.participant.nickname && (
                    <p className="text-slate-500 text-xs">@{result.participant.nickname}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={cn('font-bold font-mono text-lg', idx === 0 ? 'text-brand-300' : 'text-slate-300')}>
                    {result.totalVotes}
                  </p>
                  <p className="text-slate-600 text-xs font-body">votos</p>
                </div>
              </div>

              {/* Progress */}
              <div className="w-full bg-surface-300 rounded-full h-1 mb-3">
                <div
                  className={cn('h-1 rounded-full transition-all duration-1000', idx === 0 ? 'bg-brand-400' : 'bg-slate-500')}
                  style={{ width: `${(result.totalVotes / maxVotes) * 100}%` }}
                />
              </div>

              {/* Reaction badges */}
              {result.reactionCounts.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {result.reactionCounts.slice(0, 6).map(({ reaction, count }) => (
                    <div key={reaction.id} className="flex items-center gap-1 bg-surface-200/80 rounded-lg px-2 py-1">
                      <span className="text-base">{reaction.emoji}</span>
                      <span className="text-xs font-mono font-bold text-slate-300">{count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={load} className="flex-1">
            <RefreshCw size={15} /> Atualizar
          </Button>
          <Button variant="secondary" onClick={share} className="flex-1">
            <Share2 size={15} /> Compartilhar
          </Button>
        </div>
      </div>
    </div>
  )
}
