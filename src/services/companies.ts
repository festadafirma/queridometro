import { supabase } from '@/lib/supabase'
import type { Company, CompanyForm } from '@/types'

export const companiesService = {
  async getAll(): Promise<Company[]> {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async getById(id: string): Promise<Company> {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async getBySlug(slug: string): Promise<Company> {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('slug', slug)
      .single()
    if (error) throw error
    return data
  },

  async create(form: CompanyForm): Promise<Company> {
    const { data, error } = await supabase
      .from('companies')
      .insert(form)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(id: string, form: Partial<CompanyForm>): Promise<Company> {
    const { data, error } = await supabase
      .from('companies')
      .update(form)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('companies').delete().eq('id', id)
    if (error) throw error
  },
}
