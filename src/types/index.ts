// ─── Database Types ────────────────────────────────────────────────────────

export interface Company {
  id: string
  name: string
  slug: string
  logo_url: string | null
  active: boolean
  created_at: string
}

export interface Voting {
  id: string
  company_id: string
  title: string
  description: string | null
  slug: string
  status: 'draft' | 'active' | 'closed'
  allow_multiple: boolean
  realtime_results: boolean
  limit_device: boolean
  starts_at: string | null
  ends_at: string | null
  created_at: string
  company?: Company
}

export interface Participant {
  id: string
  voting_id: string
  name: string
  nickname: string | null
  photo_url: string | null
  display_order: number
  active: boolean
}

export interface Reaction {
  id: string
  voting_id: string
  emoji: string
  label: string
  description: string | null
  color: string
  display_order: number
}

export interface Vote {
  id: string
  voting_id: string
  participant_id: string
  reaction_id: string
  device_hash: string
  created_at: string
}

// ─── UI / Application Types ────────────────────────────────────────────────

export interface VoteSelection {
  participantId: string
  reactionIds: string[]
}

export interface ParticipantResult {
  participant: Participant
  reactionCounts: { reaction: Reaction; count: number }[]
  totalVotes: number
}

export interface VotingStats {
  totalVotes: number
  totalParticipants: number
  topParticipant: Participant | null
  topReaction: Reaction | null
  recentVotes: Vote[]
}

export interface DashboardStats {
  totalCompanies: number
  totalVotings: number
  totalVotes: number
  activeVotings: number
  mostActiveVoting: (Voting & { vote_count: number }) | null
  recentVotes: (Vote & { voting: Voting; participant: Participant; reaction: Reaction })[]
}

// ─── Form Types ────────────────────────────────────────────────────────────

export type CompanyForm = Omit<Company, 'id' | 'created_at'>
export type VotingForm = Omit<Voting, 'id' | 'created_at' | 'company'>
export type ParticipantForm = Omit<Participant, 'id'>
export type ReactionForm = Omit<Reaction, 'id'>
