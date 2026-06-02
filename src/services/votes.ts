import { supabase } from '@/lib/supabase'
import type { VoteSelection, ParticipantResult, Reaction, Participant } from '@/types'
import { getDeviceHash } from '@/lib/device'

export const votesService = {
  async submitVotes(votingId: string, selections: VoteSelection[]): Promise<void> {
    const deviceHash = getDeviceHash()

    const votes = selections.flatMap(({ participantId, reactionIds }) =>
      reactionIds.map((reactionId) => ({
        voting_id: votingId,
        participant_id: participantId,
        reaction_id: reactionId,
        device_hash: deviceHash,
      }))
    )

    if (votes.length === 0) return

    const { error } = await supabase.from('votes').insert(votes)
    if (error) throw error
  },

  async hasDeviceVoted(votingId: string): Promise<boolean> {
    const deviceHash = getDeviceHash()
    const { count, error } = await supabase
      .from('votes')
      .select('id', { count: 'exact', head: true })
      .eq('voting_id', votingId)
      .eq('device_hash', deviceHash)
    if (error) throw error
    return (count ?? 0) > 0
  },

  async getResults(
    votingId: string,
    participants: Participant[],
    reactions: Reaction[]
  ): Promise<ParticipantResult[]> {
    const { data, error } = await supabase
      .from('votes')
      .select('participant_id, reaction_id')
      .eq('voting_id', votingId)
    if (error) throw error

    return participants.map((participant) => {
      const participantVotes = data.filter((v) => v.participant_id === participant.id)
      const reactionCounts = reactions
        .map((reaction) => ({
          reaction,
          count: participantVotes.filter((v) => v.reaction_id === reaction.id).length,
        }))
        .filter((rc) => rc.count > 0)
        .sort((a, b) => b.count - a.count)

      return {
        participant,
        reactionCounts,
        totalVotes: participantVotes.length,
      }
    })
  },

  async getTotalVotes(votingId: string): Promise<number> {
    const { count, error } = await supabase
      .from('votes')
      .select('id', { count: 'exact', head: true })
      .eq('voting_id', votingId)
    if (error) throw error
    return count ?? 0
  },

  async resetVoting(votingId: string): Promise<void> {
    const { error } = await supabase.from('votes').delete().eq('voting_id', votingId)
    if (error) throw error
  },

  async exportCSV(votingId: string): Promise<string> {
    const { data, error } = await supabase
      .from('votes')
      .select(
        `
        created_at,
        participant:participants(name, nickname),
        reaction:reactions(emoji, label)
      `
      )
      .eq('voting_id', votingId)
      .order('created_at', { ascending: false })
    if (error) throw error

    const headers = ['Data/Hora', 'Participante', 'Apelido', 'Emoji', 'Reação']
    const rows = (data as any[]).map((v) => [
      new Date(v.created_at).toLocaleString('pt-BR'),
      v.participant?.name ?? '',
      v.participant?.nickname ?? '',
      v.reaction?.emoji ?? '',
      v.reaction?.label ?? '',
    ])

    return [headers, ...rows].map((row) => row.join(',')).join('\n')
  },
}
