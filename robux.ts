import { supabase } from './supabaseClient';
import type { RobuxPrice, RobuxTier } from '../types';

export async function fetchRobuxPrices(): Promise<RobuxPrice[]> {
  const { data, error } = await supabase
    .from('robux_prices')
    .select('id, tier, amount, price, is_active')
    .eq('is_active', true)
    .order('amount', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export function groupByTier(prices: RobuxPrice[]): Record<RobuxTier, RobuxPrice[]> {
  return {
    kelipatan_50: prices.filter((p) => p.tier === 'kelipatan_50'),
    kelipatan_500: prices.filter((p) => p.tier === 'kelipatan_500'),
  };
}
