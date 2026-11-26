import { supabase } from './supabaseClient';
import type { StoreSettings } from '../types';

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  const { data, error } = await supabase
    .from('store_settings')
    .select('store_name, dana_number, dana_account_name, store_info, whatsapp_number')
    .eq('id', true)
    .maybeSingle();
  if (error) throw error;
  return data;
}
