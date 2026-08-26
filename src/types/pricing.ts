export type VehicleType = 'economy' | 'comfort' | 'business' | 'suv' | 'taxi' | 'motorbike';

/**
 * One pricing_configs/{id} doc per (country, city, vehicleType) combination.
 * Doc id convention: `${country}_${city}_${vehicleType}` (e.g. "EG_Cairo_economy")
 * so upserts are a simple setDoc by deterministic id — no duplicate-config risk.
 */
export interface PricingConfig {
  id: string;
  country: 'EG' | 'SA';
  city: string;
  vehicleType: VehicleType;
  currency: 'EGP' | 'SAR';
  baseFare: number;        // flat charge just for starting the trip
  perKm: number;
  perMinute: number;
  minimumFare: number;     // floor — trip never charges below this
  commissionPct: number;   // platform cut, 0-100
  peakMultiplier: number;  // e.g. 1.5 during peak hours; 1.0 = no surge
  isActive: boolean;
  updatedAt: number;
}

export function pricingConfigId(country: string, city: string, vehicleType: string): string {
  return `${country}_${city}_${vehicleType}`;
}
