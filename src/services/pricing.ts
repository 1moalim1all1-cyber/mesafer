import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase';
import { pricingConfigId, type PricingConfig } from '../types/pricing';

const COLLECTION = 'pricing_configs';

export function watchPricingConfigs(
  onChange: (configs: PricingConfig[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, COLLECTION), orderBy('country'), orderBy('city'));
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => d.data() as PricingConfig)),
    (err) => onError?.(err)
  );
}

export type UpsertPricingInput = Omit<PricingConfig, 'id' | 'updatedAt'>;

/**
 * Creates or overwrites a pricing config. Uses a deterministic doc id
 * (country_city_vehicleType) so re-saving the same combination always
 * updates the same doc instead of creating duplicates.
 */
export async function upsertPricingConfig(input: UpsertPricingInput): Promise<void> {
  const id = pricingConfigId(input.country, input.city, input.vehicleType);
  const config: PricingConfig = { ...input, id, updatedAt: Date.now() };
  await setDoc(doc(db, COLLECTION, id), config);
}

export async function deletePricingConfig(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

export function estimateFare(
  config: PricingConfig,
  distanceKm: number,
  durationMinutes: number,
  isPeak: boolean
): number {
  const raw =
    config.baseFare +
    config.perKm * distanceKm +
    config.perMinute * durationMinutes;
  const withSurge = isPeak ? raw * config.peakMultiplier : raw;
  return Math.max(withSurge, config.minimumFare);
}
