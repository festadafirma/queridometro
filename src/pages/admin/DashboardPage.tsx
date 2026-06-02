import { useDashboardStats } from '@/hooks/useDashboardStats'
import { StatCard, Card, PageLoader } from '@/components/ui/Card'
import { formatDateTime } from '@/lib/utils'
import { Building2, Vote, Star, TrendingUp, Zap, Clock, BarChart3 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function DashboardPage() {
  const { stats, loading } = useDashboardStats()

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Dashboard</h1>
        <p className="text-slate-400 text-sm font-body mt-1">Visão geral do sistema</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Empresas"
          value={stats?.totalCompanies ?? 0}
          icon={<Building2 size={20} />}
          color="text-blue-400"
        />
        <StatCard
          label="Votações"
          value={stats?.totalVotings ?? 0}
          icon={<Vote size={20} />}
          color="text-brand-400"
        />
        <StatCard
          label="Total de Votos"
          value={stats?.totalVotes ?? 0}
          icon={<Star size={20} />}
          color="text-yellow-400"
        />
        <StatCard
          label="Ativas Agora"
          value={stats?.activeVotings ?? 0}
          icon={<Zap size={20} />}
          color="text-green-400"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Most active */}
        {stats?.mostActiveVoting && (
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} className="text-brand-400" />
              <h3 className="text-sm font-semibold text-white font-display">Votação Mais Ativa</h3>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-500/15 flex items-center justify-center">
                <span className="text-2xl">🏆</span>
              </div>
              <div>
                <p className="text-white font-medium font-body">{stats.mostActiveVoting.title}</p>
                <p className="text-brand-300 text-sm font-mono font-bold">
                  {stats.mostActiveVoting.vote_count} votos
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Simple chart */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={16} className="text-brand-400" />
            <h3 className="text-sm font-semibold text-white font-display">Resumo</h3>
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart
              data={[
                { name: 'Empresas', value: stats?.totalCompanies ?? 0, fill: '#3b82f6' },
                { name: 'Votações', value: stats?.totalVotings ?? 0, fill: '#ff1ab8' },
                { name: 'Ativas', value: stats?.activeVotings ?? 0, fill: '#22c55e' },
              ]}
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'DM Sans' }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#14141f',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff',
                  fontFamily: 'DM Sans',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="value" fill="#ff1ab8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent votes */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Clock size={16} className="text-brand-400" />
          <h3 className="text-sm font-semibold text-white font-display">Últimos Votos</h3>
        </div>
        {(stats?.recentVotes?.length ?? 0) === 0 ? (
          <p className="text-slate-500 text-sm font-body text-center py-6">
            Nenhum voto registrado ainda.
          </p>
        ) : (
          <div className="space-y-2">
            {stats?.recentVotes?.map((vote: any) => (
              <div
                key={vote.id}
                className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-surface-200 hover:bg-surface-300 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{vote.reaction?.emoji ?? '❓'}</span>
                  <div>
                    <span className="text-white text-sm font-medium font-body">
                      {vote.participant?.name ?? 'Participante'}
                    </span>
                    <span className="text-slate-500 text-xs font-body ml-2">
                      recebeu {vote.reaction?.label ?? ''}
                    </span>
                  </div>
                </div>
                <span className="text-slate-600 text-xs font-mono">
                  {formatDateTime(vote.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

