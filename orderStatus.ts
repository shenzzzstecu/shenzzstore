import type { OrderStatus } from '../types';

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  MENUNGGU_PEMBAYARAN: 'Menunggu Pembayaran',
  MENUNGGU_VERIFIKASI: 'Menunggu Verifikasi',
  PEMBAYARAN_DIKONFIRMASI: 'Pembayaran Dikonfirmasi',
  MENUNGGU_RESPON_PENJUAL: 'Menunggu Respon Penjual',
  PESANAN_DIPROSES: 'Pesanan Diproses',
  PESANAN_SELESAI: 'Pesanan Selesai',
};

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'MENUNGGU_PEMBAYARAN',
  'MENUNGGU_VERIFIKASI',
  'PEMBAYARAN_DIKONFIRMASI',
  'MENUNGGU_RESPON_PENJUAL',
  'PESANAN_DIPROSES',
  'PESANAN_SELESAI',
];
