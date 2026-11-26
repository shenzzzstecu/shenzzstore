import { supabase } from './supabaseClient';
import type { CinematicPackage } from '../types';

export async function fetchCinematicPackages(): Promise<CinematicPackage[]> {
  const { data, error } = await supabase
    .from('cinematic_packages')
    .select('id, name, description, price, image_url, display_order, is_active')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  if (error) throw error;
  return data ?? [];
}
