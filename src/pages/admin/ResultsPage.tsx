import { useState, useEffect } from 'react'
import { votingsService } from '@/services/votings'
import { participantsService } from '@/services/participants'
import { reactionsService } from '@/services/reactions'
import { votesService } from '@/services/votes'
import { companiesService } from '@/services/companies'
import type { Voting, Company, ParticipantResult } from '@/types'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/FormControls'
import { Card, EmptyState } from '@/components/ui/Card'
import { MEDAL_EMOJIS } from '@/lib/utils'
import { BarChart3, Download, RefreshCw, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ResultsPage() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [votings, setVotings] = useState<Voting[]>([])
  const [filtered, setFiltered] = useState<Voting[]>([])
  const [selectedCompany, setSelectedCompany] = useState('')
  const [selectedVoting, setSelectedVoting] = useState('')
  const [results, setResults] = useState<ParticipantResult[]>([])
  const [totalVotes, setTotalVotes] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    Promise.all([companiesService.getAll(), votingsService.getAll()]).then(([c, v]) => {
      setCompanies(c); setVotings(v); setFiltered(v)
    })
  }, [])

  useEffect(() => {
    const f = selectedCompany ? votings.filter((v) => v.company_id === selectedCompany) : votings
    setFiltered(f)
    setSelectedVoting('')
    setResults([])
  }, [selectedCompany, votings])

  const loadResults = async () => {
    if (!selectedVoting) return
    setLoading(true)
    try {
      const [participants, reactions, total] = await Promise.all([
        participantsService.getByVoting(selectedVoting),
        reactionsService.getByVoting(selectedVoting),
        votesService.getTotalVotes(selectedVoting),
      ])
      const r = await votesService.getResults(selectedVoting, participants, reactions)
      setResults(r.sort((a, b) => b.totalVotes - a.totalVotes))
      setTotalVotes(total)
    } catch { toast.error('Erro ao carregar resultados') }
    finally { setLoading(false) }
  }

  const handleExportCSV = async () => {
    if (!selectedVoting) return
    try {
      const csv = await votesService.exportCSV(selectedVoting)
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `resultados-${selectedVoting}.csv`; a.click()
      URL.revokeObjectURL(url)
      toast.success('CSV exportado!')
    } catch { toast.error('Erro ao exportar') }
  }

  const handleReset = async () => {
    if (!selectedVoting) return
    if (!confirm('Resetar todos os votos desta votação? Isso não pode ser desfeito!')) return
    try {
      await votesService.resetVoting(selectedVoting)
      toast.success('Votos resetados!')
      setResults([]); setTotalVotes(0)
    } catch { toast.error('Erro ao resetar') }
  }

  const handleClose = async () => {
    if (!selectedVoting) return
    if (!confirm('Encerrar esta votação?')) return
    try {
      await votingsService.update(selectedVoting, { status: 'closed' })
      toast.success('Votação encerrada!')
    } catch { toast.error('Erro') }
  }

  const maxVotes = Math.max(...results.map((r) => r.totalVotes), 1)

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Resultados</h1>
        <p className="text-slate-400 text-sm font-body mt-1">Analise os resultados das votações</p>
      </div>

      <Card className="p-5">
        <div className="grid md:grid-cols-3 gap-4">
          <Select label="Empresa" value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}>
            <option value="">Todas as empresas</option>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select label="Votação" value={selectedVoting}
            onChange={(e) => setSelectedVoting(e.target.value)}>
            <option value="">Selecione a votação</option>
            {filtered.map((v) => <option key={v.id} value={v.id}>{v.title}</option>)}
          </Select>
          <div className="flex items-end">
            <Button onClick={loadResults} loading={loading} disabled={!selectedVoting} className="w-full">
              <BarChart3 size={16} /> Ver Resultados
            </Button>
          </div>
        </div>

        {selectedVoting && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-white/8">
            <Button variant="secondary" size="sm" onClick={handleExportCSV}>
              <Download size={14} /> Exportar CSV
            </Button>
            <Button variant="danger" size="sm" onClick={handleReset}>
              <RefreshCw size={14} /> Resetar Votos
            </Button>
            <Button variant="outline" size="sm" onClick={handleClose}>
              <XCircle size={14} /> Encerrar
            </Button>
          </div>
        )}
      </Card>

      {results.length > 0 && (
        <>
          <div className="flex items-center gap-3">
            <div className="bg-surface-100 border border-white/8 rounded-xl px-4 py-2.5 text-center">
              <p className="text-2xl font-bold text-white font-display">{totalVotes}</p>
              <p className="text-xs text-slate-400 font-body">votos totais</p>
            </div>
            <div className="bg-surface-100 border border-white/8 rounded-xl px-4 py-2.5 text-center">
              <p className="text-2xl font-bold text-white font-display">{results.length}</p>
              <p className="text-xs text-slate-400 font-body">participantes</p>
            </div>
          </div>

          <div className="space-y-3">
            {results.map((result, idx) => (
              <Card key={result.participant.id} className="p-5">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-2xl">{MEDAL_EMOJIS[idx] ?? '👤'}</span>
                  <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {result.participant.photo_url ? (
                      <img src={result.participant.photo_url} alt={result.participant.name}
                        className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-brand-300 text-sm font-bold">{result.participant.name[0]}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-semibold font-display">{result.participant.name}</p>
                    {result.participant.nickname && (
                      <p className="text-slate-500 text-xs font-body">@{result.participant.nickname}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-brand-300 font-bold text-lg font-mono">{result.totalVotes}</p>
                    <p className="text-slate-500 text-xs font-body">votos</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-surface-300 rounded-full h-1.5 mb-4">
                  <div
                    className="h-1.5 rounded-full bg-gradient-to-r from-brand-500 to-brand-300 transition-all duration-700"
                    style={{ width: `${(result.totalVotes / maxVotes) * 100}%` }}
                  />
                </div>

                {/* Reactions */}
                <div className="flex flex-wrap gap-2">
                  {result.reactionCounts.map(({ reaction, count }) => (
                    <div key={reaction.id}
                      className="flex items-center gap-1.5 bg-surface-200 rounded-xl px-3 py-1.5 border border-white/8">
                      <span className="text-lg">{reaction.emoji}</span>
                      <span className="text-white text-xs font-body">{reaction.label}</span>
                      <span className="text-brand-300 text-xs font-mono font-bold ml-1">{count}</span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {!loading && results.length === 0 && selectedVoting && (
        <EmptyState icon={<BarChart3 />} title="Nenhum voto ainda" description="Os resultados aparecerão aqui conforme os votos chegarem." />
      )}
    </div>
  )
}
