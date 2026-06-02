import { supabase } from '@/lib/supabase'
import type { Reaction, ReactionForm } from '@/types'

export const reactionsService = {
  async getByVoting(votingId: string): Promise<Reaction[]> {
    const { data, error } = await supabase
      .from('reactions')
      .select('*')
      .eq('voting_id', votingId)
      .order('display_order', { ascending: true })
    if (error) throw error
    return data
  },

  async create(form: ReactionForm): Promise<Reaction> {
    const { data, error } = await supabase
      .from('reactions')
      .insert(form)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(id: string, form: Partial<ReactionForm>): Promise<Reaction> {
    const { data, error } = await supabase
      .from('reactions')
      .update(form)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('reactions').delete().eq('id', id)
    if (error) throw error
  },
}
