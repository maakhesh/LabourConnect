import pkg from 'pg';
const { Pool } = pkg;
import {
  initialServices,
  initialWorkers,
  initialCustomer,
  initialAddresses,
  initialBookings,
  initialNotifications,
  ServiceCategory,
  Worker,
  Address,
  Booking,
  AppNotification,
} from '../db/seedData.js';

// PostgreSQL Pool (optional if DATABASE_URL or PGHOST is set)
const pgPool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : process.env.PGHOST
  ? new Pool({
      host: process.env.PGHOST,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE,
      port: Number(process.env.PGPORT || 5432),
    })
  : null;

if (pgPool) {
  pgPool
    .connect()
    .then((client) => {
      console.log('Connected to PostgreSQL successfully.');
      client.release();
    })
    .catch((err) => {
      console.warn('PostgreSQL connection not established. Using in-memory persistent store.', err.message);
    });
} else {
  console.log('No PostgreSQL configuration found. Running in high-performance in-memory datastore mode.');
}

// In-Memory Data Store with deep clones of initial seeds
class MemoryStore {
  services: ServiceCategory[] = JSON.parse(JSON.stringify(initialServices));
  workers: Worker[] = JSON.parse(JSON.stringify(initialWorkers));
  customer = JSON.parse(JSON.stringify(initialCustomer));
  addresses: Address[] = JSON.parse(JSON.stringify(initialAddresses));
  bookings: Booking[] = JSON.parse(JSON.stringify(initialBookings));
  notifications: AppNotification[] = JSON.parse(JSON.stringify(initialNotifications));

  // Services
  getServices() {
    return this.services.filter((s) => s.is_active);
  }

  getServiceById(id: string) {
    return this.services.find((s) => s.id === id || s.slug === id);
  }

  // Workers
  getWorkers(filters?: {
    serviceId?: string;
    minRating?: number;
    maxDistance?: number;
    maxPrice?: number;
    sortBy?: 'rating' | 'distance' | 'price' | 'experience';
  }) {
    let result = [...this.workers];

    if (filters?.serviceId) {
      result = result.filter((w) =>
        w.skills.some((s) => s.service_id.toLowerCase() === filters.serviceId?.toLowerCase())
      );
    }

    if (filters?.minRating) {
      result = result.filter((w) => w.rating >= filters.minRating!);
    }

    if (filters?.maxDistance) {
      result = result.filter((w) => w.distance_km <= filters.maxDistance!);
    }

    if (filters?.maxPrice) {
      result = result.filter((w) => w.max_est_price <= filters.maxPrice!);
    }

    if (filters?.sortBy) {
      switch (filters.sortBy) {
        case 'rating':
          result.sort((a, b) => b.rating - a.rating);
          break;
        case 'distance':
          result.sort((a, b) => a.distance_km - b.distance_km);
          break;
        case 'price':
          result.sort((a, b) => a.min_est_price - b.min_est_price);
          break;
        case 'experience':
          result.sort((a, b) => b.experience_years - a.experience_years);
          break;
      }
    }

    return result;
  }

  getWorkerById(id: string) {
    return this.workers.find((w) => w.id === id);
  }

  // Addresses
  getAddresses() {
    return this.addresses;
  }

  addAddress(address: Omit<Address, 'id'>) {
    const newAddress: Address = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    if (newAddress.is_default) {
      this.addresses.forEach((a) => (a.is_default = false));
    }
    this.addresses.unshift(newAddress);
    return newAddress;
  }

  updateAddress(id: string, updates: Partial<Address>) {
    const idx = this.addresses.findIndex((a) => a.id === id);
    if (idx !== -1) {
      if (updates.is_default) {
        this.addresses.forEach((a) => (a.is_default = false));
      }
      this.addresses[idx] = { ...this.addresses[idx], ...updates };
      return this.addresses[idx];
    }
    return null;
  }

  deleteAddress(id: string) {
    const idx = this.addresses.findIndex((a) => a.id === id);
    if (idx !== -1) {
      this.addresses.splice(idx, 1);
      return true;
    }
    return false;
  }

  // Bookings
  getBookings(statusFilter?: string) {
    if (!statusFilter || statusFilter === 'ALL') {
      return this.bookings;
    }
    if (statusFilter === 'ACTIVE') {
      return this.bookings.filter((b) =>
        ['PENDING', 'WORKER_NOTIFIED', 'ACCEPTED', 'REMATCHING', 'WORKER_TRAVELLING', 'WORKER_ARRIVED', 'WORK_STARTED'].includes(
          b.status
        )
      );
    }
    if (statusFilter === 'UPCOMING') {
      return this.bookings.filter((b) =>
        ['ACCEPTED', 'PENDING', 'WORKER_NOTIFIED'].includes(b.status) &&
        new Date(b.preferred_date) >= new Date()
      );
    }
    if (statusFilter === 'COMPLETED') {
      return this.bookings.filter((b) => b.status === 'WORK_COMPLETED');
    }
    if (statusFilter === 'CANCELLED') {
      return this.bookings.filter((b) => b.status === 'CANCELLED');
    }
    return this.bookings.filter((b) => b.status === statusFilter);
  }

  getBookingById(id: string) {
    return this.bookings.find((b) => b.id === id || b.booking_code === id);
  }

  createBooking(data: Partial<Booking>) {
    const bookingCode = `LC-${Math.floor(10000 + Math.random() * 90000)}`;
    const newBooking: Booking = {
      id: `book-${Date.now()}`,
      booking_code: bookingCode,
      customer_id: this.customer.id,
      customer_name: this.customer.full_name,
      customer_phone: this.customer.phone_number,
      worker_id: data.worker_id || 'worker-rajesh-k',
      worker_name: data.worker_name || 'Rajesh K.',
      worker_avatar: data.worker_avatar || '',
      worker_rating: data.worker_rating || 4.8,
      worker_phone: data.worker_phone || '+91 98200 45678',
      service_id: data.service_id || 'plumbing',
      service_name: data.service_name || 'Plumbing',
      service_icon: data.service_icon || 'plumbing',
      address: data.address || this.addresses[0],
      status: 'PENDING',
      problem_description: data.problem_description || 'Need service repair',
      ai_assessment: data.ai_assessment,
      photos: data.photos || [],
      preferred_date: data.preferred_date || new Date().toISOString().split('T')[0],
      preferred_time_slot: data.preferred_time_slot || 'Morning (8AM - 12PM)',
      urgency: data.urgency || 'Standard',
      booking_fee: 49,
      min_est_price: data.min_est_price || 500,
      max_est_price: data.max_est_price || 800,
      eta_minutes: data.eta_minutes || 15,
      status_history: [
        {
          status: 'PENDING',
          note: 'Booking confirmed with ₹49 inspection fee.',
          timestamp: new Date().toISOString(),
        },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.bookings.unshift(newBooking);

    // Create Notification
    this.addNotification({
      title: 'Booking Confirmed',
      message: `Booking #${bookingCode} created for ${newBooking.service_name}. ₹49 fee received.`,
      type: 'BOOKING_UPDATE',
      link_url: `/tracking/${bookingCode}`,
      is_read: false,
    });

    return newBooking;
  }

  updateBookingStatus(id: string, status: Booking['status'], note?: string) {
    const booking = this.getBookingById(id);
    if (!booking) return null;

    booking.status = status;
    booking.updated_at = new Date().toISOString();
    booking.status_history.push({
      status,
      note: note || `Status updated to ${status}`,
      timestamp: new Date().toISOString(),
    });

    // Add status notification
    let notifTitle = 'Booking Update';
    let notifMsg = `Booking #${booking.booking_code} status: ${status}`;

    if (status === 'ACCEPTED') {
      notifTitle = 'Worker Accepted!';
      notifMsg = `${booking.worker_name} has accepted your request.`;
    } else if (status === 'WORKER_TRAVELLING') {
      notifTitle = 'Worker on the way';
      notifMsg = `${booking.worker_name} is travelling to your address. (ETA ~${booking.eta_minutes} mins)`;
    } else if (status === 'WORKER_ARRIVED') {
      notifTitle = 'Worker Arrived';
      notifMsg = `${booking.worker_name} has reached your service location.`;
    } else if (status === 'WORK_STARTED') {
      notifTitle = 'Work Started';
      notifMsg = `${booking.worker_name} has commenced work on your issue.`;
    } else if (status === 'WORK_COMPLETED') {
      notifTitle = 'Work Completed';
      notifMsg = `Service #${booking.booking_code} completed. Please rate your experience!`;
    } else if (status === 'REMATCHING') {
      notifTitle = 'Finding another worker';
      notifMsg = `Original worker was unavailable. Matching you with another top-rated professional...`;
    }

    this.addNotification({
      title: notifTitle,
      message: notifMsg,
      type: 'BOOKING_UPDATE',
      link_url: `/tracking/${booking.booking_code}`,
      is_read: false,
    });

    return booking;
  }

  rematchBooking(id: string) {
    const booking = this.getBookingById(id);
    if (!booking) return null;

    // Find next available worker for this service
    const availableWorkers = this.workers.filter(
      (w) =>
        w.id !== booking.worker_id &&
        w.is_available &&
        w.skills.some((s) => s.service_id === booking.service_id)
    );

    if (availableWorkers.length > 0) {
      const nextWorker = availableWorkers[0];
      booking.worker_id = nextWorker.id;
      booking.worker_name = nextWorker.full_name;
      booking.worker_avatar = nextWorker.avatar_url;
      booking.worker_rating = nextWorker.rating;
      booking.worker_phone = nextWorker.phone_number;
      booking.status = 'ACCEPTED';
      booking.status_history.push({
        status: 'ACCEPTED',
        note: `Rematched with verified professional ${nextWorker.full_name}.`,
        timestamp: new Date().toISOString(),
      });

      this.addNotification({
        title: 'New Worker Matched',
        message: `${nextWorker.full_name} has been assigned to your booking #${booking.booking_code}.`,
        type: 'REMATCH',
        link_url: `/tracking/${booking.booking_code}`,
        is_read: false,
      });

      return { success: true, booking, newWorker: nextWorker };
    } else {
      booking.status = 'REJECTED';
      booking.status_history.push({
        status: 'REJECTED',
        note: 'No other suitable worker is currently available.',
        timestamp: new Date().toISOString(),
      });
      return { success: false, booking, message: 'No suitable worker is currently available.' };
    }
  }

  // Reviews
  addReview(workerId: string, bookingId: string, rating: number, comment: string) {
    const worker = this.getWorkerById(workerId);
    const booking = this.getBookingById(bookingId);

    if (worker) {
      const newReview = {
        id: `rev-${Date.now()}`,
        author_name: this.customer.full_name,
        author_avatar: 'AS',
        rating,
        date_ago: 'Just now',
        comment,
        is_verified_service: true,
      };
      worker.reviews.unshift(newReview);
      worker.reviews_count += 1;
      // recalculate rating average
      const totalScore = worker.reviews.reduce((sum, r) => sum + r.rating, 0);
      worker.rating = Math.round((totalScore / worker.reviews.length) * 10) / 10;
    }

    if (booking) {
      booking.status = 'WORK_COMPLETED';
    }

    return { success: true };
  }

  // Notifications
  getNotifications() {
    return this.notifications;
  }

  addNotification(notif: Omit<AppNotification, 'id' | 'created_at'>) {
    const newNotif: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.notifications.unshift(newNotif);
    return newNotif;
  }

  markAllNotificationsRead() {
    this.notifications.forEach((n) => (n.is_read = true));
    return true;
  }
}

export const db = new MemoryStore();
export { pgPool };
