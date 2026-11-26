import { supabase } from './supabaseClient';
import type { OrderTrackResult, ServiceType } from '../types';

interface CreateOrderInput {
  buyer_name: string;
  roblox_username: string;
  service_type: ServiceType;
  robux_amount?: number;
  cinematic_package_id?: string;
  notes?: string;
}

export interface CreatedOrder {
  id: string;
  order_number: string;
  total_price: number | null;
  price_confirmed: boolean;
  status: string;
}

/** Membuat pesanan baru. Harga & nomor pesanan dihitung oleh database (lihat supabase/schema.sql),
 * bukan dipercaya dari sisi klien. */
export async function createOrder(input: CreateOrderInput): Promise<CreatedOrder> {
  const payload: Record<string, unknown> = {
    buyer_name: input.buyer_name,
    roblox_username: input.roblox_username,
    service_type: input.service_type,
    notes: input.notes || null,
  };

  if (input.service_type === 'robux') {
    payload.robux_amount = input.robux_amount;
  } else {
    payload.cinematic_package_id = input.cinematic_package_id;
  }

  const { data, error } = await supabase
    .from('orders')
    .insert(payload)
    .select('id, order_number, total_price, price_confirmed, status')
    .single();

  if (error) throw error;
  return data as CreatedOrder;
}

/** Mengunggah bukti transfer ke bucket privat "payment-proofs". Mengembalikan path objeknya (bukan URL publik). */
export async function uploadPaymentProof(orderNumber: string, file: File): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${orderNumber}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('payment-proofs').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;
  return path;
}

/** Melampirkan bukti transfer ke pesanan & memindahkan status ke MENUNGGU_VERIFIKASI
 * lewat fungsi database (bukan UPDATE langsung) - lihat submit_payment_proof() di schema.sql. */
export async function submitPaymentProof(orderNumber: string, proofPath: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('submit_payment_proof', {
    p_order_number: orderNumber,
    p_proof_url: proofPath,
  });
  if (error) throw error;
  return Boolean(data);
}

/** Pelacakan pesanan oleh pembeli - hanya satu pesanan yang nomornya mereka ketahui sendiri. */
export async function trackOrder(orderNumber: string): Promise<OrderTrackResult | null> {
  const { data, error } = await supabase
    .rpc('track_order', { p_order_number: orderNumber })
    .maybeSingle();
  if (error) throw error;
  return (data as OrderTrackResult) ?? null;
}
