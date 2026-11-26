import { supabase } from './supabaseClient';
import type { CinematicPackage, RobuxPrice, StoreSettings } from '../types';

export async function fetchAllRobuxPrices(): Promise<RobuxPrice[]> {
  const { data, error } = await supabase.from('robux_prices').select('*').order('tier').order('amount');
  if (error) throw error;
  return data ?? [];
}

export async function updateRobuxPrice(id: string, fields: Partial<Pick<RobuxPrice, 'price' | 'is_active'>>): Promise<void> {
  const { error } = await supabase.from('robux_prices').update(fields).eq('id', id);
  if (error) throw error;
}

export async function fetchAllCinematicPackages(): Promise<CinematicPackage[]> {
  const { data, error } = await supabase.from('cinematic_packages').select('*').order('display_order');
  if (error) throw error;
  return data ?? [];
}

export async function createCinematicPackage(payload: Omit<CinematicPackage, 'id'>): Promise<void> {
  const { error } = await supabase.from('cinematic_packages').insert(payload);
  if (error) throw error;
}

export async function updateCinematicPackage(id: string, payload: Partial<Omit<CinematicPackage, 'id'>>): Promise<void> {
  const { error } = await supabase.from('cinematic_packages').update(payload).eq('id', id);
  if (error) throw error;
}

export async function deleteCinematicPackage(id: string): Promise<void> {
  const { error } = await supabase.from('cinematic_packages').delete().eq('id', id);
  if (error) throw error;
}

export async function updateStoreSettings(payload: Partial<StoreSettings>): Promise<void> {
  const { error } = await supabase.from('store_settings').update(payload).eq('id', true);
  if (error) throw error;
}
