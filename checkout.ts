import type { ServiceType } from './index';

export interface CheckoutDraft {
  service_type: ServiceType;
  robux_amount?: number;
  robux_price_preview?: number | null;
  cinematic_package_id?: string;
  cinematic_package_name?: string;
  cinematic_price_preview?: number | null;
}
