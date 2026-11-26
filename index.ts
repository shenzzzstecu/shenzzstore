export type OrderStatus =
  | 'MENUNGGU_PEMBAYARAN'
  | 'MENUNGGU_VERIFIKASI'
  | 'PEMBAYARAN_DIKONFIRMASI'
  | 'MENUNGGU_RESPON_PENJUAL'
  | 'PESANAN_DIPROSES'
  | 'PESANAN_SELESAI';

export type ServiceType = 'robux' | 'cinematic';

export type RobuxTier = 'kelipatan_50' | 'kelipatan_500';

export interface RobuxPrice {
  id: string;
  tier: RobuxTier;
  amount: number;
  price: number;
  is_active: boolean;
}

export interface CinematicPackage {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
}

export interface StoreSettings {
  store_name: string;
  dana_number: string | null;
  dana_account_name: string | null;
  store_info: string | null;
  whatsapp_number: string;
}

/** Bentuk hasil RPC track_order() - dipakai halaman Lacak Pesanan (fase berikutnya). */
export interface OrderTrackResult {
  order_number: string;
  buyer_name: string;
  roblox_username: string;
  service_type: ServiceType;
  robux_amount: number | null;
  cinematic_package_name: string | null;
  total_price: number | null;
  price_confirmed: boolean;
  status: OrderStatus;
  notes: string | null;
  admin_note_for_buyer: string | null;
  cinematic_queue_position: number | null;
  cinematic_estimate: string | null;
  created_at: string;
  updated_at: string;
}
