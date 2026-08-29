import {
  ServiceCategory,
  Worker,
  Address,
  Customer,
  AIAssessmentResult,
  Booking,
  AppNotification,
} from '../types';

const API_BASE = 'https://labourconnect-0afv.onrender.com/api';

async function fetchJSON<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('auth_token');

  const res = await fetch(`${API_BASE}${endpoint}`, {
  ...options,
  credentials: 'include',
  headers: {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options?.headers,
  },
});

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Auth
  sendOtp: (phone_number: string) =>
    fetchJSON<{ success: boolean; message: string; demo_otp: string }>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone_number }),
    }),

  verifyOtp: (phone_number: string, otp: string) =>
    fetchJSON<{ success: boolean; token: string; customer: Customer }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone_number, otp }),
    }),

  getMe: () => fetchJSON<{ success: boolean; customer: Customer }>('/auth/me'),

  updateProfile: (profile: Partial<Customer>) =>
    fetchJSON<{ success: boolean; customer: Customer }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    }),

  // Services
  getServices: () =>
    fetchJSON<{ success: boolean; count: number; services: ServiceCategory[] }>('/services'),

  getServiceById: (id: string) =>
    fetchJSON<{ success: boolean; service: ServiceCategory; workers_count: number }>(`/services/${id}`),

  // AI Assessment
  assessProblem: (serviceCategory: string, problemDescription: string, photos: string[] = []) =>
    fetchJSON<{ success: boolean; source: string; assessment: AIAssessmentResult }>('/ai/assess', {
      method: 'POST',
      body: JSON.stringify({ serviceCategory, problemDescription, photos }),
    }),

  // Workers
  getWorkers: (params?: {
    serviceId?: string;
    minRating?: number;
    maxDistance?: number;
    maxPrice?: number;
    sortBy?: 'rating' | 'distance' | 'price' | 'experience';
  }) => {
    const query = new URLSearchParams();
    if (params?.serviceId) query.append('serviceId', params.serviceId);
    if (params?.minRating) query.append('minRating', params.minRating.toString());
    if (params?.maxDistance) query.append('maxDistance', params.maxDistance.toString());
    if (params?.maxPrice) query.append('maxPrice', params.maxPrice.toString());
    if (params?.sortBy) query.append('sortBy', params.sortBy);

    const qs = query.toString();
    return fetchJSON<{ success: boolean; count: number; workers: Worker[] }>(
      `/workers${qs ? `?${qs}` : ''}`
    );
  },

  getWorkerById: (id: string) =>
    fetchJSON<{ success: boolean; worker: Worker }>(`/workers/${id}`),

  // Addresses
  getAddresses: () =>
    fetchJSON<{ success: boolean; count: number; addresses: Address[] }>('/addresses'),

  addAddress: (address: Omit<Address, 'id'>) =>
    fetchJSON<{ success: boolean; message: string; address: Address }>('/addresses', {
      method: 'POST',
      body: JSON.stringify(address),
    }),

  updateAddress: (id: string, address: Partial<Address>) =>
    fetchJSON<{ success: boolean; message: string; address: Address }>(`/addresses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(address),
    }),

  deleteAddress: (id: string) =>
    fetchJSON<{ success: boolean; message: string }>(`/addresses/${id}`, {
      method: 'DELETE',
    }),

  // Bookings
  getBookings: (status?: string) => {
    const qs = status ? `?status=${status}` : '';
    return fetchJSON<{ success: boolean; count: number; bookings: Booking[] }>(`/bookings${qs}`);
  },

  getBookingById: (id: string) =>
    fetchJSON<{ success: boolean; booking: Booking }>(`/bookings/${id}`),

  createBooking: (bookingData: any) =>
    fetchJSON<{ success: boolean; message: string; booking: Booking }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    }),

  updateBookingStatus: (id: string, status: Booking['status'], note?: string) =>
    fetchJSON<{ success: boolean; message: string; booking: Booking }>(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    }),

  rematchBooking: (id: string) =>
    fetchJSON<{ success: boolean; booking: Booking; newWorker?: Worker; message: string }>(
      `/bookings/${id}/rematch`,
      { method: 'POST' }
    ),

  // Payments
  processPayment: (paymentData: {
    booking_id?: string;
    amount?: number;
    payment_method: string;
    upi_app?: string;
  }) =>
    fetchJSON<{
      success: boolean;
      message: string;
      transaction: any;
      booking?: Booking;
    }>('/payments/process', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    }),

  // Reviews
  submitReview: (reviewData: {
    worker_id: string;
    booking_id: string;
    rating: number;
    comment: string;
  }) =>
    fetchJSON<{ success: boolean; message: string }>('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    }),

  // Notifications
  getNotifications: () =>
    fetchJSON<{ success: boolean; unread_count: number; notifications: AppNotification[] }>(
      '/notifications'
    ),

  markNotificationsRead: () =>
    fetchJSON<{ success: boolean; message: string }>('/notifications/mark-read', {
      method: 'POST',
    }),
};
