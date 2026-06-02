import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { votingsService } from '@/services/votings'
import { companiesService } from '@/services/companies'
import { participantsService } from '@/services/participants'
import { reactionsService } from '@/services/reactions'
import { slugify, formatDate, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils'
import type { Voting, Company, Participant, Reaction } from '@/types'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select, Textarea, Toggle, Badge } from '@/components/ui/FormControls'
import { Card, Modal, EmptyState } from '@/components/ui/Card'
import {
  Plus, Vote, Pencil, Trash2, Users, Smile, ExternalLink,
  ChevronRight, ChevronDown, Copy
} from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

const DEFAULT_EMOJIS = [
  { emoji: '❤️', label: 'Amor', color: '#ef4444' },
  { emoji: '🤯', label: 'Impressionante', color: '#8b5cf6' },
  { emoji: '😂', label: 'Engraçado', color: '#f59e0b' },
  { emoji: '🔥', label: 'Em chamas', color: '#f97316' },
  { emoji: '🐍', label: 'Cobra', color: '#22c55e' },
  { emoji: '🏆', label: 'Campeão', color: '#eab308' },
  { emoji: '🫶', label: 'Carinho', color: '#ec4899' },
  { emoji: '🤬', label: 'Irritante', color: '#ef4444' },
  { emoji: '😴', label: 'Sonolento', color: '#64748b' },
  { emoji: '💡', label: 'Criativo', color: '#fbbf24' },
  { emoji: '🦂', label: 'Escorpião', color: '#dc2626' },
  { emoji: '🪴', label: 'Plant Parent', color: '#16a34a' },
]

export default function VotingsPage() {
  const [votings, setVotings] = useState<Voting[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  // Voting modal
  const [votingModal, setVotingModal] = useState(false)
  const [editingVoting, setEditingVoting] = useState<Voting | null>(null)
  const [votingForm, setVotingForm] = useState<{
    company_id: string; title: string; description: string; slug: string
    status: 'draft' | 'active' | 'closed'; allow_multiple: boolean
    realtime_results: boolean; limit_device: boolean; starts_at: string; ends_at: string
  }>(emptyVotingForm)
  const [savingVoting, setSavingVoting] = useState(false)

  // Participants modal
  const [partModal, setPartModal] = useState<string | null>(null)
  const [participants, setParticipants] = useState<Record<string, Participant[]>>({})
  const [partForm, setPartForm] = useState<{
    voting_id: string; name: string; nickname: string | null
    photo_url: string | null; display_order: number; active: boolean
  }>(emptyParticipant)
  const [editingPart, setEditingPart] = useState<Participant | null>(null)
  const [savingPart, setSavingPart] = useState(false)

  // Reactions modal
  const [rxModal, setRxModal] = useState<string | null>(null)
  const [reactions, setReactions] = useState<Record<string, Reaction[]>>({})
  const [rxForm, setRxForm] = useState(emptyReaction)
  const [editingRx, setEditingRx] = useState<Reaction | null>(null)
  const [savingRx, setSavingRx] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    try {
      const [v, c] = await Promise.all([votingsService.getAll(), companiesService.getAll()])
      setVotings(v)
      setCompanies(c)
    } catch { toast.error('Erro ao carregar') }
    finally { setLoading(false) }
  }

  const loadParticipants = async (votingId: string) => {
    const data = await participantsService.getAllByVoting(votingId)
    setParticipants((p) => ({ ...p, [votingId]: data }))
  }

  const loadReactions = async (votingId: string) => {
    const data = await reactionsService.getByVoting(votingId)
    setReactions((r) => ({ ...r, [votingId]: data }))
  }

  const toggleExpand = async (id: string) => {
    if (expanded === id) { setExpanded(null); return }
    setExpanded(id)
    await Promise.all([loadParticipants(id), loadReactions(id)])
  }

  // ── Voting CRUD ──────────────────────────────────────────────────────────

  const openNewVoting = () => {
    setEditingVoting(null)
    setVotingForm(emptyVotingForm())
    setVotingModal(true)
  }

  const openEditVoting = (v: Voting) => {
    setEditingVoting(v)
    setVotingForm({
      company_id: v.company_id, title: v.title, description: v.description ?? '',
      slug: v.slug, status: v.status, allow_multiple: v.allow_multiple,
      realtime_results: v.realtime_results, limit_device: v.limit_device,
      starts_at: v.starts_at ?? '', ends_at: v.ends_at ?? '',
    })
    setVotingModal(true)
  }

  const saveVoting = async () => {
    if (!votingForm.company_id || !votingForm.title || !votingForm.slug)
      return toast.error('Preencha os campos obrigatórios')
    setSavingVoting(true)
    try {
      const payload: any = {
        ...votingForm,
        description: votingForm.description || null,
        starts_at: votingForm.starts_at || null,
        ends_at: votingForm.ends_at || null,
      }
      editingVoting
        ? await votingsService.update(editingVoting.id, payload)
        : await votingsService.create(payload)
      toast.success(editingVoting ? 'Votação atualizada!' : 'Votação criada! 🎉')
      setVotingModal(false)
      load()
    } catch (e: any) { toast.error(e.message) }
    finally { setSavingVoting(false) }
  }

  const deleteVoting = async (v: Voting) => {
    if (!confirm(`Excluir "${v.title}"?`)) return
    try { await votingsService.delete(v.id); toast.success('Excluída'); load() }
    catch { toast.error('Erro ao excluir') }
  }

  // ── Participant CRUD ─────────────────────────────────────────────────────

  const savePart = async () => {
    if (!partModal || !partForm.name) return toast.error('Nome obrigatório')
    setSavingPart(true)
    try {
      const payload: any = {
        ...partForm, voting_id: partModal,
        nickname: partForm.nickname || null, photo_url: partForm.photo_url || null,
      }
      editingPart
        ? await participantsService.update(editingPart.id, payload)
        : await participantsService.create(payload)
      toast.success(editingPart ? 'Salvo!' : 'Participante adicionado!')
      setPartForm(emptyParticipant())
      setEditingPart(null)
      loadParticipants(partModal)
    } catch (e: any) { toast.error(e.message) }
    finally { setSavingPart(false) }
  }

  const deletePart = async (p: Participant) => {
    if (!confirm(`Remover "${p.name}"?`)) return
    try {
      await participantsService.delete(p.id)
      if (partModal) loadParticipants(partModal)
    } catch { toast.error('Erro') }
  }

  // ── Reaction CRUD ────────────────────────────────────────────────────────

  const saveRx = async () => {
    if (!rxModal || !rxForm.emoji || !rxForm.label) return toast.error('Emoji e nome obrigatórios')
    setSavingRx(true)
    try {
      const payload: any = { ...rxForm, voting_id: rxModal }
      editingRx
        ? await reactionsService.update(editingRx.id, payload)
        : await reactionsService.create(payload)
      toast.success(editingRx ? 'Salvo!' : 'Reação adicionada!')
      setRxForm(emptyReaction())
      setEditingRx(null)
      loadReactions(rxModal)
    } catch (e: any) { toast.error(e.message) }
    finally { setSavingRx(false) }
  }

  const deleteRx = async (r: Reaction) => {
    try {
      await reactionsService.delete(r.id)
      if (rxModal) loadReactions(rxModal)
    } catch { toast.error('Erro') }
  }

  const addDefaultEmojis = async () => {
    if (!rxModal) return
    const current = reactions[rxModal] ?? []
    const newEmojis = DEFAULT_EMOJIS.filter(
      (de) => !current.find((r) => r.emoji === de.emoji)
    )
    for (const [i, e] of newEmojis.entries()) {
      await reactionsService.create({
        voting_id: rxModal, emoji: e.emoji, label: e.label,
        description: null, color: e.color, display_order: current.length + i,
      })
    }
    toast.success(`${newEmojis.length} emojis adicionados!`)
    loadReactions(rxModal)
  }

  const copyLink = (slug: string) => {
    const url = `${window.location.origin}/v/${slug}`
    navigator.clipboard.writeText(url)
    toast.success('Link copiado! 📋')
  }

  if (loading) return <div className="text-center py-12 text-slate-500">Carregando...</div>

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-display">Votações</h1>
          <p className="text-slate-400 text-sm font-body mt-1">{votings.length} votação(ões)</p>
        </div>
        <Button onClick={openNewVoting}><Plus size={16} />Nova Votação</Button>
      </div>

      {votings.length === 0 ? (
        <EmptyState
          icon={<Vote />}
          title="Nenhuma votação ainda"
          description="Crie sua primeira votação lúdica!"
          action={<Button onClick={openNewVoting}><Plus size={16} />Nova Votação</Button>}
        />
      ) : (
        <div className="space-y-3">
          {votings.map((v) => (
            <Card key={v.id} className="overflow-hidden">
              {/* Header row */}
              <div
                className="p-4 flex items-center gap-3 cursor-pointer hover:bg-white/3 transition-colors"
                onClick={() => toggleExpand(v.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-medium font-body">{v.title}</p>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full border font-body', STATUS_COLORS[v.status])}>
                      {STATUS_LABELS[v.status]}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs font-mono mt-0.5">
                    {v.company?.name} · /v/{v.slug} · {formatDate(v.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); copyLink(v.slug) }}>
                    <Copy size={13} />
                  </Button>
                  <Link
                    to={`/v/${v.slug}`}
                    target="_blank"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button variant="ghost" size="sm">
                      <ExternalLink size={13} />
                    </Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); openEditVoting(v) }}>
                    <Pencil size={13} />
                  </Button>
                  <Button variant="danger" size="sm" onClick={(e) => { e.stopPropagation(); deleteVoting(v) }}>
                    <Trash2 size={13} />
                  </Button>
                  {expanded === v.id ? <ChevronDown size={14} className="text-slate-500" /> : <ChevronRight size={14} className="text-slate-500" />}
                </div>
              </div>

              {/* Expanded section */}
              {expanded === v.id && (
                <div className="border-t border-white/8 p-4 grid md:grid-cols-2 gap-4 bg-surface-50/50">
                  {/* Participants */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-white font-display flex items-center gap-1.5">
                        <Users size={14} className="text-brand-400" /> Participantes ({(participants[v.id] ?? []).length})
                      </h4>
                      <Button size="sm" variant="secondary" onClick={() => { setPartModal(v.id); setPartForm(emptyParticipant()); setEditingPart(null) }}>
                        <Plus size={12} /> Gerenciar
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(participants[v.id] ?? []).map((p) => (
                        <div key={p.id} className="flex items-center gap-1.5 bg-surface-200 rounded-lg px-2.5 py-1.5">
                          {p.photo_url ? (
                            <img src={p.photo_url} alt={p.name} className="w-5 h-5 rounded-full object-cover" />
                          ) : (
                            <div className="w-5 h-5 rounded-full bg-brand-500/30 flex items-center justify-center">
                              <span className="text-brand-300 text-xs font-bold">{p.name[0]}</span>
                            </div>
                          )}
                          <span className="text-slate-300 text-xs font-body">{p.nickname ?? p.name}</span>
                        </div>
                      ))}
                      {(participants[v.id] ?? []).length === 0 && (
                        <p className="text-slate-600 text-xs">Nenhum participante ainda.</p>
                      )}
                    </div>
                  </div>

                  {/* Reactions */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-white font-display flex items-center gap-1.5">
                        <Smile size={14} className="text-brand-400" /> Emojis ({(reactions[v.id] ?? []).length})
                      </h4>
                      <Button size="sm" variant="secondary" onClick={() => { setRxModal(v.id); setRxForm(emptyReaction()); setEditingRx(null) }}>
                        <Plus size={12} /> Gerenciar
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(reactions[v.id] ?? []).map((r) => (
                        <span key={r.id} className="text-xl cursor-default" title={r.label}>{r.emoji}</span>
                      ))}
                      {(reactions[v.id] ?? []).length === 0 && (
                        <p className="text-slate-600 text-xs">Nenhum emoji ainda.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* ── Voting Form Modal ── */}
      <Modal open={votingModal} onClose={() => setVotingModal(false)} title={editingVoting ? 'Editar Votação' : 'Nova Votação'} size="lg">
        <div className="space-y-4">
          <Select
            label="Empresa *"
            value={votingForm.company_id}
            onChange={(e) => setVotingForm((f) => ({ ...f, company_id: e.target.value }))}
          >
            <option value="">Selecione a empresa</option>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input
            label="Título *"
            placeholder="Oscar da Firma 2026"
            value={votingForm.title}
            onChange={(e) => setVotingForm((f) => ({
              ...f, title: e.target.value,
              slug: editingVoting ? f.slug : slugify(e.target.value)
            }))}
          />
          <Textarea
            label="Descrição"
            placeholder="Vote nos seus colegas..."
            value={votingForm.description}
            onChange={(e) => setVotingForm((f) => ({ ...f, description: e.target.value }))}
          />
          <Input
            label="Slug (URL) *"
            placeholder="oscar-da-firma-2026"
            value={votingForm.slug}
            onChange={(e) => setVotingForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
            hint={`Acesso: /v/${votingForm.slug}`}
          />
          <Select
            label="Status"
            value={votingForm.status}
            onChange={(e) => setVotingForm((f) => ({ ...f, status: e.target.value as any }))}
          >
            <option value="draft">Rascunho</option>
            <option value="active">Ativa</option>
            <option value="closed">Encerrada</option>
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Data Início" type="datetime-local" value={votingForm.starts_at}
              onChange={(e) => setVotingForm((f) => ({ ...f, starts_at: e.target.value }))} />
            <Input label="Data Fim" type="datetime-local" value={votingForm.ends_at}
              onChange={(e) => setVotingForm((f) => ({ ...f, ends_at: e.target.value }))} />
          </div>
          <div className="space-y-3 pt-2">
            <Toggle label="Múltiplos emojis por pessoa" description="Permite selecionar vários emojis para o mesmo participante"
              checked={votingForm.allow_multiple} onChange={(v) => setVotingForm((f) => ({ ...f, allow_multiple: v }))} />
            <Toggle label="Resultados em tempo real" description="Votantes podem ver o placar enquanto votam"
              checked={votingForm.realtime_results} onChange={(v) => setVotingForm((f) => ({ ...f, realtime_results: v }))} />
            <Toggle label="Limitar por dispositivo" description="Impede múltiplos votos do mesmo navegador"
              checked={votingForm.limit_device} onChange={(v) => setVotingForm((f) => ({ ...f, limit_device: v }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setVotingModal(false)} className="flex-1">Cancelar</Button>
            <Button onClick={saveVoting} loading={savingVoting} className="flex-1">{editingVoting ? 'Salvar' : 'Criar'}</Button>
          </div>
        </div>
      </Modal>

      {/* ── Participants Modal ── */}
      <Modal open={!!partModal} onClose={() => setPartModal(null)} title="Gerenciar Participantes" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Nome *" placeholder="Ana Carolina" value={partForm.name}
              onChange={(e) => setPartForm((f) => ({ ...f, name: e.target.value }))} />
            <Input label="Apelido" placeholder="Ana Ca" value={partForm.nickname ?? ''}
              onChange={(e) => setPartForm((f) => ({ ...f, nickname: e.target.value || null }))} />
          </div>
          <Input label="URL da Foto (opcional)" placeholder="https://..." value={partForm.photo_url ?? ''}
            onChange={(e) => setPartForm((f) => ({ ...f, photo_url: e.target.value || null }))} />
          <Toggle label="Participante Ativo" checked={partForm.active}
            onChange={(v) => setPartForm((f) => ({ ...f, active: v }))} />
          <Button onClick={savePart} loading={savingPart} className="w-full">
            {editingPart ? 'Atualizar' : <><Plus size={14} />Adicionar</>}
          </Button>

          <div className="border-t border-white/8 pt-4 space-y-2">
            {(participants[partModal ?? ''] ?? []).map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-200">
                <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {p.photo_url ? <img src={p.photo_url} alt={p.name} className="w-full h-full object-cover" /> :
                    <span className="text-brand-300 text-sm font-bold">{p.name[0]}</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-body font-medium">{p.name}</p>
                  {p.nickname && <p className="text-slate-500 text-xs font-body">@{p.nickname}</p>}
                </div>
                <Badge variant={p.active ? 'success' : 'default'}>{p.active ? 'Ativo' : 'Inativo'}</Badge>
                <Button variant="ghost" size="sm" onClick={() => { setEditingPart(p); setPartForm({ name: p.name, nickname: p.nickname, photo_url: p.photo_url, display_order: p.display_order, active: p.active, voting_id: p.voting_id }) }}>
                  <Pencil size={13} />
                </Button>
                <Button variant="danger" size="sm" onClick={() => deletePart(p)}>
                  <Trash2 size={13} />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* ── Reactions Modal ── */}
      <Modal open={!!rxModal} onClose={() => setRxModal(null)} title="Gerenciar Emojis / Reações" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Emoji *" placeholder="❤️" value={rxForm.emoji}
              onChange={(e) => setRxForm((f) => ({ ...f, emoji: e.target.value }))} />
            <Input label="Nome *" placeholder="Amor" value={rxForm.label}
              onChange={(e) => setRxForm((f) => ({ ...f, label: e.target.value }))} />
          </div>
          <Input label="Cor (hex)" placeholder="#ef4444" value={rxForm.color}
            onChange={(e) => setRxForm((f) => ({ ...f, color: e.target.value }))} />
          <div className="flex gap-3">
            <Button onClick={saveRx} loading={savingRx} className="flex-1">
              {editingRx ? 'Atualizar' : <><Plus size={14} />Adicionar</>}
            </Button>
            <Button variant="secondary" onClick={addDefaultEmojis}>
              ✨ Padrões
            </Button>
          </div>

          <div className="border-t border-white/8 pt-4">
            <div className="flex flex-wrap gap-2">
              {(reactions[rxModal ?? ''] ?? []).map((r) => (
                <div key={r.id}
                  className="flex items-center gap-2 bg-surface-200 rounded-xl px-3 py-2 border border-white/8 group hover:border-white/15 transition-colors cursor-default">
                  <span className="text-2xl">{r.emoji}</span>
                  <div>
                    <p className="text-white text-xs font-body font-medium leading-tight">{r.label}</p>
                  </div>
                  <button
                    onClick={() => deleteRx(r)}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all ml-1"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function emptyVotingForm() {
  return {
    company_id: '', title: '', description: '', slug: '', status: 'draft' as const,
    allow_multiple: true, realtime_results: false, limit_device: true,
    starts_at: '', ends_at: '',
  }
}
function emptyParticipant() {
  return { voting_id: '', name: '', nickname: null, photo_url: null, display_order: 0, active: true }
}
function emptyReaction() {
  return { voting_id: '', emoji: '', label: '', description: null, color: '#ff1ab8', display_order: 0 }
}
