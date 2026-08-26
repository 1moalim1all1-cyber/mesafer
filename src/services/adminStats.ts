import {
  collection,
  query,
  where,
  getCountFromServer,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Uses Firestore's count() aggregation queries — these run server-side and
 * only bill for a single document read per query (not per matched doc),
 * so they're safe on the Spark (free) plan even as data grows.
 * https://firebase.google.com/docs/firestore/query-data/aggregation-queries
 */

export interface DashboardStats {
  totalUsers: number;
  totalDrivers: number;
  driversPendingReview: number;
  approvedDrivers: number;
  activeTripsNow: number;
  completedTripsToday: number;
  cancelledTripsToday: number;
}

async function count(q: ReturnType<typeof query>): Promise<number> {
  const snap = await getCountFromServer(q);
  return snap.data().count;
}

function startOfTodayTimestamp(): Timestamp {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return Timestamp.fromDate(d);
}

const ACTIVE_TRIP_STATUSES = [
  'requested',
  'searching',
  'driver_assigned',
  'driver_arriving',
  'driver_arrived',
  'trip_started',
] as const;

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const accounts = collection(db, 'accounts');
  const trips = collection(db, 'trips');
  const todayStart = startOfTodayTimestamp();

  const [
    totalUsers,
    totalDrivers,
    driversPendingReview,
    approvedDrivers,
    activeTripsNow,
    completedTripsToday,
    cancelledTripsToday,
  ] = await Promise.all([
    count(query(accounts, where('role', '==', 'user'))),
    count(query(accounts, where('role', '==', 'driver'))),
    count(
      query(
        accounts,
        where('role', '==', 'driver'),
        where('status', 'in', ['pending', 'under_review'])
      )
    ),
    count(query(accounts, where('role', '==', 'driver'), where('status', '==', 'approved'))),
    count(query(trips, where('status', 'in', ACTIVE_TRIP_STATUSES))),
    count(
      query(
        trips,
        where('status', '==', 'trip_completed'),
        where('completedAt', '>=', todayStart)
      )
    ),
    count(
      query(
        trips,
        where('status', '==', 'cancelled'),
        where('cancelledAt', '>=', todayStart)
      )
    ),
  ]);

  return {
    totalUsers,
    totalDrivers,
    driversPendingReview,
    approvedDrivers,
    activeTripsNow,
    completedTripsToday,
    cancelledTripsToday,
  };
}
