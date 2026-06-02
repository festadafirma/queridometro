import { useState, useEffect } from 'react'
import { companiesService } from '@/services/companies'
import { Company } from '@/types'
import { slugify, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Toggle, Badge } from '@/components/ui/FormControls'
import { Card, Modal, EmptyState } from '@/components/ui/Card'
import { Plus, Building2, Pencil, Trash2, Globe } from 'lucide-react'
import toast from 'react-hot-toast'

const empty = (): Omit<Company, 'id' | 'created_at'> => ({
  name: '',
  slug: '',
  logo_url: null,
  active: true,
})

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Company | null>(null)
  const [form, setForm] = useState(empty())
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    try {
      setCompanies(await companiesService.getAll())
    } catch (e: any) {
      toast.error('Erro ao carregar empresas')
    } finally {
      setLoading(false)
    }
  }

  const openNew = () => {
    setEditing(null)
    setForm(empty())
    setModalOpen(true)
  }

  const openEdit = (c: Company) => {
    setEditing(c)
    setForm({ name: c.name, slug: c.slug, logo_url: c.logo_url, active: c.active })
    setModalOpen(true)
  }

  const handleNameChange = (name: string) => {
    setForm((f) => ({ ...f, name, slug: editing ? f.slug : slugify(name) }))
  }

  const handleSave = async () => {
    if (!form.name || !form.slug) return toast.error('Nome e slug são obrigatórios')
    setSaving(true)
    try {
      if (editing) {
        await companiesService.update(editing.id, form)
        toast.success('Empresa atualizada! ✅')
      } else {
        await companiesService.create(form)
        toast.success('Empresa criada! 🎉')
      }
      setModalOpen(false)
      load()
    } catch (e: any) {
      toast.error(e.message ?? 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (c: Company) => {
    if (!confirm(`Excluir "${c.name}"? Esta ação não pode ser desfeita.`)) return
    try {
      await companiesService.delete(c.id)
      toast.success('Empresa excluída')
      load()
    } catch {
      toast.error('Erro ao excluir')
    }
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-display">Empresas</h1>
          <p className="text-slate-400 text-sm font-body mt-1">{companies.length} empresa(s) cadastrada(s)</p>
        </div>
        <Button onClick={openNew}>
          <Plus size={16} />
          Nova Empresa
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Carregando...</div>
      ) : companies.length === 0 ? (
        <EmptyState
          icon={<Building2 />}
          title="Nenhuma empresa ainda"
          description="Crie sua primeira empresa para começar a gerenciar votações."
          action={<Button onClick={openNew}><Plus size={16} />Nova Empresa</Button>}
        />
      ) : (
        <div className="grid gap-3">
          {companies.map((c) => (
            <Card key={c.id} className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-surface-300 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {c.logo_url ? (
                  <img src={c.logo_url} alt={c.name} className="w-full h-full object-cover" />
                ) : (
                  <Building2 size={18} className="text-slate-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-white font-medium font-body truncate">{c.name}</p>
                  <Badge variant={c.active ? 'success' : 'default'}>
                    {c.active ? 'Ativa' : 'Inativa'}
                  </Badge>
                </div>
                <p className="text-slate-500 text-xs font-mono flex items-center gap-1 mt-0.5">
                  <Globe size={10} />
                  {c.slug} · criada em {formatDate(c.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => openEdit(c)}>
                  <Pencil size={14} />
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(c)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Empresa' : 'Nova Empresa'}
      >
        <div className="space-y-4">
          <Input
            label="Nome da Empresa"
            placeholder="Acme Corp"
            value={form.name}
            onChange={(e) => handleNameChange(e.target.value)}
          />
          <Input
            label="Slug (URL amigável)"
            placeholder="acme-corp"
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
            hint={`URL: /empresa/${form.slug}`}
          />
          <Input
            label="URL do Logo (opcional)"
            placeholder="https://empresa.com/logo.png"
            value={form.logo_url ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, logo_url: e.target.value || null }))}
          />
          <Toggle
            label="Empresa Ativa"
            description="Empresas inativas não podem criar votações"
            checked={form.active}
            onChange={(v) => setForm((f) => ({ ...f, active: v }))}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleSave} loading={saving} className="flex-1">
              {editing ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
