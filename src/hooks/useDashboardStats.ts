import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { DashboardStats } from '@/types'

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetch() {
      try {
        const [
          { count: totalCompanies },
          { count: totalVotings },
          { count: totalVotes },
          { count: activeVotings },
        ] = await Promise.all([
          supabase.from('companies').select('id', { count: 'exact', head: true }),
          supabase.from('votings').select('id', { count: 'exact', head: true }),
          supabase.from('votes').select('id', { count: 'exact', head: true }),
          supabase.from('votings').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        ])

        // Most active voting
        const { data: voteCounts } = await supabase
          .from('votes')
          .select('voting_id')

        const countMap: Record<string, number> = {}
        ;(voteCounts ?? []).forEach((v) => {
          countMap[v.voting_id] = (countMap[v.voting_id] ?? 0) + 1
        })
        const topVotingId = Object.entries(countMap).sort((a, b) => b[1] - a[1])[0]?.[0]

        let mostActiveVoting = null
        if (topVotingId) {
          const { data } = await supabase.from('votings').select('*').eq('id', topVotingId).single()
          mostActiveVoting = data ? { ...data, vote_count: countMap[topVotingId] } : null
        }

        // Recent votes
        const { data: recentVotes } = await supabase
          .from('votes')
          .select(`
            *,
            voting:votings(title),
            participant:participants(name),
            reaction:reactions(emoji, label)
          `)
          .order('created_at', { ascending: false })
          .limit(8)

        setStats({
          totalCompanies: totalCompanies ?? 0,
          totalVotings: totalVotings ?? 0,
          totalVotes: totalVotes ?? 0,
          activeVotings: activeVotings ?? 0,
          mostActiveVoting,
          recentVotes: (recentVotes ?? []) as any,
        })
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  return { stats, loading, error }
}
