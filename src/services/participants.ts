import { supabase } from '@/lib/supabase'
import type { Participant, ParticipantForm } from '@/types'

export const participantsService = {
  async getByVoting(votingId: string): Promise<Participant[]> {
    const { data, error } = await supabase
      .from('participants')
      .select('*')
      .eq('voting_id', votingId)
      .eq('active', true)
      .order('display_order', { ascending: true })
    if (error) throw error
    return data
  },

  async getAllByVoting(votingId: string): Promise<Participant[]> {
    const { data, error } = await supabase
      .from('participants')
      .select('*')
      .eq('voting_id', votingId)
      .order('display_order', { ascending: true })
    if (error) throw error
    return data
  },

  async create(form: ParticipantForm): Promise<Participant> {
    const { data, error } = await supabase
      .from('participants')
      .insert(form)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(id: string, form: Partial<ParticipantForm>): Promise<Participant> {
    const { data, error } = await supabase
      .from('participants')
      .update(form)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('participants').delete().eq('id', id)
    if (error) throw error
  },

  async reorder(ids: string[]): Promise<void> {
    const updates = ids.map((id, index) => ({ id, display_order: index }))
    for (const update of updates) {
      await supabase
        .from('participants')
        .update({ display_order: update.display_order })
        .eq('id', update.id)
    }
  },
}
