/**
 * Application Constants
 */

// Premium SaaS Color Scheme
export const COLORS = {
  primary: '#1A3A8F',      // Navy Blue
  primaryDark: '#152E72',  // Darker Navy
  secondary: '#00C853',    // Accent Green
  accent: '#00C853',       // Green
  background: '#FFFFFF',   // Clean White
  surface: '#F9FAFB',      // Subtle Gray Surface
  textDark: '#1F2937',     // Dark Gray
  textLight: '#6B7280',    // Medium Gray
  gray: '#F3F4F6',         // Light Gray
  border: '#E5E7EB',       // Subtle Border
  error: '#EF4444',        // Red
  warning: '#F59E0B',      // Amber
  success: '#10B981',      // Emerald
  info: '#3B82F6',         // Blue
  glass: 'rgba(255, 255, 255, 0.8)',
  glassDark: 'rgba(31, 41, 55, 0.9)'
};

// Campaign Types
export const CAMPAIGN_TYPES = [
  'Food Distribution',
  'Water & Sanitation',
  'Education & Skill Training',
  'Health & Medical Camp',
  "Women's Empowerment",
  'Blood Donation Drive',
  'Other'
];

// Skills
export const SKILLS = [
  'Teaching',
  'Medical Knowledge',
  'Construction',
  'Driving',
  'Cooking',
  'Social Work',
  'IT Support',
  'First Aid',
  'Counseling',
  'Leadership',
  'Photography',
  'Event Management',
  'Content Writing',
  'Environmental Science',
  'Sports Coaching'
];

// Districts (India)
export const DISTRICTS = [
  'Bengaluru',
  'Pune',
  'Mumbai',
  'Delhi',
  'Chennai',
  'Kolkata',
  'Hyderabad',
  'Ahmedabad',
  'Jaipur',
  'Lucknow',
  'Kochi',
  'Chandigarh',
  'Surat',
  'Vadodara',
  'Indore',
  'Bhopal',
  'Nagpur',
  'Coimbatore',
  'Visakhapatnam',
  'Patna'
];

// Campaign Status
export const CAMPAIGN_STATUS = {
  UPCOMING: 'upcoming',
  ONGOING: 'ongoing',
  COMPLETED: 'completed'
};

// Application Status
export const APPLICATION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
  COMPLETED: 'completed'
};

// Focus Areas for NGOs
export const FOCUS_AREAS = [
  'Education',
  'Healthcare',
  'Environment',
  'Women Empowerment',
  'Child Welfare',
  'Disaster Relief',
  'Skill Development',
  'Animal Welfare',
  'Community Development',
  'Sports Development'
];

// Availability Hours
export const AVAILABILITY_HOURS = [
  '09:00 - 12:00',
  '12:00 - 15:00',
  '15:00 - 18:00',
  '18:00 - 21:00',
  'Full Day'
];

// Availability Days
export const AVAILABILITY_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

// API Endpoints (for backend services)
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';

// Messages
export const MESSAGES = {
  SUCCESS: 'Operation completed successfully!',
  ERROR: 'An error occurred. Please try again.',
  LOADING: 'Loading...',
  NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'You are not authorized to perform this action',
  VALIDATION_ERROR: 'Please check your input and try again',
  NETWORK_ERROR: 'Network error. Please check your connection.'
};

// Toast Durations
export const TOAST_DURATION = {
  SHORT: 2000,
  MEDIUM: 4000,
  LONG: 6000
};

// Pagination
export const ITEMS_PER_PAGE = 10;
export const ITEMS_PER_PAGE_GRID = 12;

// Rate Limits
export const RATE_LIMITS = {
  OTP_SEND: 60000,      // 1 minute
  OTP_VERIFY_ATTEMPTS: 5,
  PASSWORD_RESET: 300000 // 5 minutes
};
