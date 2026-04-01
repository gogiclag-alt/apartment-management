export const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  TENANT: 'tenant',
};

export const APARTMENT_FIELDS = {
  NAME: 'name',
  DESCRIPTION: 'description',
  ADDRESS: 'address',
  CITY: 'city',
  SQM: 'sqm',
  ROOMS: 'rooms',
  PRICE: 'price',
  PHOTOS: 'photos',
  AVAILABLE: 'available',
  LANDLORD: 'landlord',
};

export const TENANT_FIELDS = {
  FIRST_NAME: 'firstName',
  LAST_NAME: 'lastName',
  EMAIL: 'email',
  PHONE: 'phone',
  LEASE_START_DATE: 'leaseStartDate',
  LEASE_END_DATE: 'leaseEndDate',
  APARTMENT: 'apartment',
  STATUS: 'status',
  EMERGENCY_CONTACT: 'emergencyContact',
  NOTES: 'notes',
};

export const MAINTENANCE_FIELDS = {
  TITLE: 'title',
  DESCRIPTION: 'description',
  PRIORITY: 'priority',
  STATUS: 'status',
  APARTMENT: 'apartment',
  ASSIGNED_TO: 'assignedTo',
  COMPLETED_AT: 'completedAt',
};

export const MAINTENANCE_PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const MAINTENANCE_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
};

export const TENANT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
  EVICTED: 'evicted',
};

export const APARTMENT_AVAILABILITY = {
  AVAILABLE: true,
  UNAVAILABLE: false,
};

export const DEFAULT_PAGINATION = {
  page: 1,
  limit: 20,
};

export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  PROFILE: '/auth/profile',
  CHANGE_PASSWORD: '/auth/change-password',
  APARTMENTS: '/apartments',
  APARTMENT_PHOTOS: (id) => `/apartments/${id}/photos`,
  TENANTS: '/tenants',
  MAINTENANCE: '/maintenance',
  USERS: '/users',
  DASHBOARD_METRICS: '/dashboard/metrics',
  SYSTEM_LOGS: '/dashboard/logs',
  LEASE_ALERTS: '/dashboard/lease-alerts',
};