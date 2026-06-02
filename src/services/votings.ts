import { supabase } from '@/lib/supabase'
import type { Voting, VotingForm } from '@/types'

export const votingsService = {
  async getAll(): Promise<Voting[]> {
    const { data, error } = await supabase
      .from('votings')
      .select('*, company:companies(*)')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async getByCompany(companyId: string): Promise<Voting[]> {
    const { data, error } = await supabase
      .from('votings')
      .select('*, company:companies(*)')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async getBySlug(slug: string): Promise<Voting> {
    const { data, error } = await supabase
      .from('votings')
      .select('*, company:companies(*)')
      .eq('slug', slug)
      .single()
    if (error) throw error
    return data
  },

  async getById(id: string): Promise<Voting> {
    const { data, error } = await supabase
      .from('votings')
      .select('*, company:companies(*)')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async create(form: VotingForm): Promise<Voting> {
    const { data, error } = await supabase
      .from('votings')
      .insert(form)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(id: string, form: Partial<VotingForm>): Promise<Voting> {
    const { data, error } = await supabase
      .from('votings')
      .update(form)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('votings').delete().eq('id', id)
    if (error) throw error
  },
}
