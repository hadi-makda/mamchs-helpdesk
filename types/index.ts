// Re-export all database types for convenience
export type {
  Database,
  UserRole,
  ComplaintStatus,
  ComplaintPriority,
  ComplaintCategory,
} from './database'

// Derived row types for use throughout the app
import type { Database } from './database'

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Complaint = Database['public']['Tables']['complaints']['Row']
export type ComplaintUpdate = Database['public']['Tables']['complaint_updates']['Row']
export type ComplaintPhoto = Database['public']['Tables']['complaint_photos']['Row']

// Complaint with joined relations (used in list/detail views)
export type ComplaintWithProfile = Complaint & {
  profiles: Pick<Profile, 'full_name' | 'block' | 'house_number'> | null
  assigned_profile: Pick<Profile, 'full_name'> | null
}

// SLA config keyed by priority
export const SLA_HOURS: Record<
  Database['public']['Enums']['complaint_priority'],
  { acknowledge: number; resolve: number }
> = {
  critical: { acknowledge: 2, resolve: 24 },
  high: { acknowledge: 4, resolve: 48 },
  medium: { acknowledge: 8, resolve: 72 },
  // Normal and Low use work-day estimates converted to hours (approximation)
  normal: { acknowledge: 24, resolve: 120 }, // 5 work days
  low: { acknowledge: 48, resolve: 240 },    // 10 work days
}
