import type { ComplaintCategory, ComplaintPriority } from '@/types'

export interface CategoryConfig {
  icon: string
  subcategories: string[]
}

export const CATEGORY_CONFIG: Record<ComplaintCategory, CategoryConfig> = {
  'Garbage & Sanitation': {
    icon: '🗑️',
    subcategories: ['Missed Garbage Pickup', 'Overflowing Bin', 'Illegal Dumping', 'Dead Animal', 'Street Cleaning'],
  },
  'Road & Footpath Damage': {
    icon: '🛣️',
    subcategories: ['Pothole', 'Broken Footpath', 'Road Surface Damage', 'Damaged Divider', 'Flooded Road'],
  },
  'Street Lighting': {
    icon: '💡',
    subcategories: ['Light Not Working', 'Flickering Light', 'Damaged Pole', 'Entire Street Dark'],
  },
  'Water Supply': {
    icon: '💧',
    subcategories: ['No Water Supply', 'Low Water Pressure', 'Contaminated Water', 'Leaking Pipeline'],
  },
  'Sewage & Drain Blockage': {
    icon: '🚧',
    subcategories: ['Blocked Drain', 'Overflowing Sewage', 'Open Manhole', 'Foul Smell'],
  },
  'Security Concern': {
    icon: '🔒',
    subcategories: ['Suspicious Activity', 'Broken CCTV', 'Gate Not Working', 'Missing Guard', 'Theft/Robbery'],
  },
  'Street Vendor Encroachment': {
    icon: '🛒',
    subcategories: ['Footpath Blocked', 'Noise from Vendors', 'Illegal Stall Setup', 'Food Safety Issue'],
  },
  'Stray Animals': {
    icon: '🐕',
    subcategories: ['Stray Dogs', 'Stray Cats', 'Other Animals', 'Animal Attack'],
  },
  'Park & Green Area': {
    icon: '🌳',
    subcategories: ['Damaged Equipment', 'Overgrown Grass', 'Broken Bench/Light', 'Litter in Park'],
  },
  'Unauthorized Construction': {
    icon: '🏗️',
    subcategories: ['New Unauthorized Building', 'Renovation Without Approval', 'Encroachment on Road', 'Illegal Wall'],
  },
  'Noise Complaint': {
    icon: '📢',
    subcategories: ['Late Night Noise', 'Construction Noise', 'Loudspeaker', 'Wedding/Event Noise'],
  },
  'Parking Violation': {
    icon: '🚗',
    subcategories: ['Blocking Entrance', 'Double Parking', 'Parking in Wrong Zone', 'Abandoned Vehicle'],
  },
  'Power Outage': {
    icon: '⚡',
    subcategories: ['Complete Power Outage', 'Partial Outage', 'Voltage Fluctuation', 'Damaged Wiring'],
  },
  'Society Office Complaint': {
    icon: '🏢',
    subcategories: ['Staff Behaviour', 'Incorrect Bill', 'Record Error', 'Delayed Response', 'Facility Issue'],
  },
  'Other': {
    icon: '📋',
    subcategories: ['General Complaint', 'Suggestion', 'Other Issue'],
  },
}

export const COMPLAINT_CATEGORIES = Object.keys(CATEGORY_CONFIG) as ComplaintCategory[]

// Auto-assign priority based on category — staff can always override
export const CATEGORY_PRIORITY: Record<ComplaintCategory, ComplaintPriority> = {
  'Sewage & Drain Blockage':      'critical',
  'Security Concern':             'high',
  'Street Lighting':              'high',
  'Power Outage':                 'high',
  'Water Supply':                 'medium',
  'Road & Footpath Damage':       'medium',
  'Garbage & Sanitation':         'medium',
  'Unauthorized Construction':    'normal',
  'Street Vendor Encroachment':   'normal',
  'Parking Violation':            'normal',
  'Society Office Complaint':     'normal',
  'Noise Complaint':              'low',
  'Park & Green Area':            'low',
  'Stray Animals':                'low',
  'Other':                        'normal',
}
