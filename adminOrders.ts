import { supabase } from './supabaseClient';
import type { OrderStatus, ServiceType } from '../types';

export interface AdminOrder {
  id: string;
  order_number: string;
  buyer_name: string;
  roblox_username: string;
  service_type: ServiceType;
  robux_amount: number | null;
  cinematic_package_id: string | null;
  total_price: number | null;
  price_confirmed: boolean;
  notes: string | null;
  payment_proof_url: string | null;
  status: OrderStatus;
  admin_note_for_buyer: string | null;
  cinematic_queue_position: number | null;
  cinematic_estimate: string | null;
  confirmed_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  cinematic_packages?: { name: string } | null;
}

/** Hanya bisa dipanggil oleh admin - dibatasi oleh RLS di tabel orders. */
export async function fetchAllOrders(): Promise<AdminOrder[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, cinematic_packages(name)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as AdminOrder[];
}

export async function confirmPayment(id: string): Promise<void> {
  const { error } = await supabase
    .from('orders')
    .update({ status: 'PEMBAYARAN_DIKONFIRMASI', confirmed_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function setOrderStatus(id: string, status: OrderStatus, extra: Record<string, unknown> = {}): Promise<void> {
  const { error } = await supabase.from('orders').update({ status, ...extra }).eq('id', id);
  if (error) throw error;
}

export async function markRobuxSent(id: string): Promise<void> {
  await setOrderStatus(id, 'PESANAN_SELESAI', { completed_at: new Date().toISOString() });
}

interface CinematicProgressPayload {
  status?: OrderStatus;
  cinematic_queue_position?: number | null;
  cinematic_estimate?: string | null;
  admin_note_for_buyer?: string | null;
  completed_at?: string;
}

export async function updateCinematicProgress(id: string, payload: CinematicProgressPayload): Promise<void> {
  const extra: Record<string, unknown> = { ...payload };
  const status = extra.status as OrderStatus | undefined;
  delete extra.status;

  if (status) {
    await setOrderStatus(id, status, extra);
  } else {
    const { error } = await supabase.from('orders').update(extra).eq('id', id);
    if (error) throw error;
  }
}

/** Bukti transfer disimpan di bucket privat - admin melihatnya lewat signed URL sementara. */
export async function getSignedProofUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from('payment-proofs').createSignedUrl(path, 600);
  if (error) return null;
  return data?.signedUrl ?? null;
}
