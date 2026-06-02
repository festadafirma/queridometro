import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { Settings, Key, User } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user } = useAuth()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) return toast.error('As senhas não coincidem')
    if (newPassword.length < 6) return toast.error('Senha deve ter ao menos 6 caracteres')
    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error
      toast.success('Senha alterada com sucesso! 🔒')
      setNewPassword(''); setConfirmPassword('')
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-slide-up max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Configurações</h1>
        <p className="text-slate-400 text-sm font-body mt-1">Gerencie as configurações do sistema</p>
      </div>

      {/* Profile info */}
      <Card className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <User size={18} className="text-brand-400" />
          <h2 className="text-base font-semibold text-white font-display">Conta Admin</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-500/20 flex items-center justify-center">
            <span className="text-brand-300 text-lg font-bold font-mono">
              {user?.email?.[0]?.toUpperCase() ?? 'A'}
            </span>
          </div>
          <div>
            <p className="text-white font-medium font-body">{user?.email}</p>
            <p className="text-slate-500 text-xs font-body">Administrador Master</p>
          </div>
        </div>
      </Card>

      {/* Change password */}
      <Card className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <Key size={18} className="text-brand-400" />
          <h2 className="text-base font-semibold text-white font-display">Alterar Senha</h2>
        </div>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Nova Senha"
            type="password"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <Input
            label="Confirmar Nova Senha"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <Button type="submit" loading={loading}>Salvar Nova Senha</Button>
        </form>
      </Card>

      {/* System info */}
      <Card className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <Settings size={18} className="text-brand-400" />
          <h2 className="text-base font-semibold text-white font-display">Sobre o Sistema</h2>
        </div>
        <div className="space-y-2 text-sm font-body">
          <div className="flex justify-between py-2 border-b border-white/5">
            <span className="text-slate-400">Versão</span>
            <span className="text-white font-mono">1.0.0</span>
          </div>
          <div className="flex justify-between py-2 border-b border-white/5">
            <span className="text-slate-400">Produto</span>
            <span className="text-white">Queridômetro</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-slate-400">Stack</span>
            <span className="text-white">React + Supabase</span>
          </div>
        </div>
      </Card>
    </div>
  )
}
