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

// PostgreSQL Pool configured via environment variables
export const pgPool = process.env.DATABASE_URL
  ? new Pool({ 
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
      ssl: { rejectUnauthorized: false }
    })
  : process.env.PGHOST
  ? new Pool({
      host: process.env.PGHOST,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE,
      port: Number(process.env.PGPORT || 5432),
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
      ssl: { rejectUnauthorized: false }
    })
  : null;

if (pgPool) {
  pgPool
    .connect()
    .then((client) => {
      console.log('Connected to Supabase PostgreSQL successfully.');
      client.release();
    })
    .catch((err) => {
      console.warn('PostgreSQL connection failed. Fallback to in-memory active.', err.message);
    });
} else {
  console.log('No PostgreSQL configuration found. Running in high-performance in-memory datastore mode.');
}

// In-Memory Fallback Cache (only used if pgPool fails or is not configured)
class MemoryStore {
  services: ServiceCategory[] = JSON.parse(JSON.stringify(initialServices));
  workers: Worker[] = JSON.parse(JSON.stringify(initialWorkers));
  customer = JSON.parse(JSON.stringify(initialCustomer));
  addresses: Address[] = JSON.parse(JSON.stringify(initialAddresses));
  bookings: Booking[] = JSON.parse(JSON.stringify(initialBookings));
  notifications: AppNotification[] = JSON.parse(JSON.stringify(initialNotifications));

  // Services
  async getServices(): Promise<ServiceCategory[]> {
    const pool = pgPool;
    if (pool) {
      const res = await pool.query(
        'SELECT * FROM public.service_categories WHERE is_active = true ORDER BY display_order ASC'
      );
      return res.rows;
    }
    return this.services.filter((s) => s.is_active);
  }

  async getServiceById(id: string): Promise<ServiceCategory | null> {
    const pool = pgPool;
    if (pool) {
      const res = await pool.query(
        'SELECT * FROM public.service_categories WHERE id = $1 OR slug = $1 LIMIT 1',
        [id]
      );
      return res.rows[0] || null;
    }
    return this.services.find((s) => s.id === id || s.slug === id) || null;
  }

  // Workers
  async getWorkers(filters?: {
    serviceId?: string;
    minRating?: number;
    maxDistance?: number;
    maxPrice?: number;
    sortBy?: 'rating' | 'distance' | 'price' | 'experience';
  }): Promise<Worker[]> {
    const pool = pgPool;
    if (pool) {
      let query = `
        SELECT w.*,
               COALESCE(
                 (SELECT json_agg(json_build_object(
                   'service_id', ws.service_id,
                   'service_name', sc.name,
                   'skill_level', ws.skill_level,
                   'is_primary', ws.is_primary
                 ))
                  FROM public.worker_skills ws
                  JOIN public.service_categories sc ON ws.service_id = sc.id
                  WHERE ws.worker_id = w.id),
                 '[]'::json
               ) as skills,
               COALESCE(
                 (SELECT json_agg(json_build_object(
                   'title', wc.title,
                   'issued_by', wc.issued_by,
                   'issue_date', wc.issue_date
                 ))
                  FROM public.worker_certifications wc
                  WHERE wc.worker_id = w.id),
                 '[]'::json
               ) as certifications,
               COALESCE(
                 (SELECT json_agg(json_build_object(
                   'id', r.id,
                   'author_name', c.full_name,
                   'author_avatar', c.avatar_url,
                   'rating', r.rating,
                   'date_ago', 'Just now',
                   'comment', r.comment,
                   'is_verified_service', r.is_verified_service
                 ))
                  FROM public.reviews r
                  JOIN public.customers c ON r.customer_id = c.id
                  WHERE r.worker_id = w.id),
                 '[]'::json
               ) as reviews
        FROM public.workers w
        WHERE w.is_verified = true
      `;
      const params: any[] = [];
      
      if (filters?.serviceId) {
        params.push(filters.serviceId);
        query += ` AND EXISTS (SELECT 1 FROM public.worker_skills ws WHERE ws.worker_id = w.id AND ws.service_id = $${params.length})`;
      }
      if (filters?.minRating) {
        params.push(filters.minRating);
        query += ` AND w.rating >= $${params.length}`;
      }
      if (filters?.maxPrice) {
        params.push(filters.maxPrice);
        query += ` AND w.max_est_price <= $${params.length}`;
      }
      
      if (filters?.sortBy) {
        switch (filters.sortBy) {
          case 'rating':
            query += ` ORDER BY w.rating DESC NULLS LAST`;
            break;
          case 'price':
            query += ` ORDER BY w.min_est_price ASC`;
            break;
          case 'experience':
            query += ` ORDER BY w.experience_years DESC`;
            break;
          default:
            query += ` ORDER BY w.created_at DESC`;
        }
      } else {
        query += ` ORDER BY w.created_at DESC`;
      }
      
      const res = await pool.query(query, params);
      return res.rows;
    }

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

  async getWorkerById(id: string): Promise<Worker | null> {
    const pool = pgPool;
    if (pool) {
      const query = `
        SELECT w.*,
               COALESCE(
                 (SELECT json_agg(json_build_object(
                   'service_id', ws.service_id,
                   'service_name', sc.name,
                   'skill_level', ws.skill_level,
                   'is_primary', ws.is_primary
                 ))
                  FROM public.worker_skills ws
                  JOIN public.service_categories sc ON ws.service_id = sc.id
                  WHERE ws.worker_id = w.id),
                 '[]'::json
               ) as skills,
               COALESCE(
                 (SELECT json_agg(json_build_object(
                   'title', wc.title,
                   'issued_by', wc.issued_by,
                   'issue_date', wc.issue_date
                 ))
                  FROM public.worker_certifications wc
                  WHERE wc.worker_id = w.id),
                 '[]'::json
               ) as certifications,
               COALESCE(
                 (SELECT json_agg(json_build_object(
                   'id', r.id,
                   'author_name', c.full_name,
                   'author_avatar', c.avatar_url,
                   'rating', r.rating,
                   'date_ago', 'Just now',
                   'comment', r.comment,
                   'is_verified_service', r.is_verified_service
                 ))
                  FROM public.reviews r
                  JOIN public.customers c ON r.customer_id = c.id
                  WHERE r.worker_id = w.id),
                 '[]'::json
               ) as reviews
        FROM public.workers w
        WHERE w.id = $1
      `;
      const res = await pool.query(query, [id]);
      return res.rows[0] || null;
    }
    return this.workers.find((w) => w.id === id) || null;
  }

  // Addresses
  async getAddresses(customerId?: string): Promise<Address[]> {
    const pool = pgPool;
    if (pool && customerId) {
      const res = await pool.query(
        'SELECT * FROM public.addresses WHERE customer_id = $1 ORDER BY is_default DESC, created_at DESC',
        [customerId]
      );
      return res.rows;
    }
    return this.addresses;
  }

  async addAddress(
  customerId: string | Omit<Address, 'id'>,
  addressInput?: Omit<Address, 'id'>
): Promise<Address> {
  const pool = pgPool;
  const hasDB =
    pool && typeof customerId === 'string' && addressInput;

  if (hasDB) {
    const cId = customerId as string;
    const addr = addressInput!;

    if (addr.is_default) {
      await pool.query(
        'UPDATE public.addresses SET is_default = false WHERE customer_id = $1',
        [cId]
      );
    }

    const res = await pool.query(
  `INSERT INTO public.addresses
   (customer_id, label, house_no, street_area, city, state, pincode, latitude, longitude, is_default)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
   RETURNING *`,
  [
    cId,
    addr.label || 'Home',
    addr.house_no,
    addr.street_area,
    addr.city || 'Bangalore',
    addr.state || 'Karnataka',
    addr.pincode,
    addr.latitude ?? null,
    addr.longitude ?? null,
    addr.is_default || false,
  ]
);

    return res.rows[0];
  }

  // In-memory fallback
  const addr =
    typeof customerId === 'string'
      ? addressInput!
      : customerId;

  const newAddress: Address = {
    ...addr,
    id: `addr-${Date.now()}`,
  };

  if (newAddress.is_default) {
    this.addresses.forEach(
      (a) => (a.is_default = false)
    );
  }

  this.addresses.unshift(newAddress);

  return newAddress;
}

  async updateAddress(id: string, customerIdOrUpdates: string | Partial<Address>, updatesInput?: Partial<Address>): Promise<Address | null> {
    const pool = pgPool;
    const hasDB = pool && typeof customerIdOrUpdates === 'string' && updatesInput;
    if (hasDB) {
      const cId = customerIdOrUpdates as string;
      const updates = updatesInput!;
      if (updates.is_default) {
        await pool.query('UPDATE public.addresses SET is_default = false WHERE customer_id = $1', [cId]);
      }
      
      const fields: string[] = [];
      const values: any[] = [];
      let count = 1;
      
      const possibleFields = [
  'label',
  'house_no',
  'street_area',
  'city',
  'state',
  'pincode',
  'latitude',
  'longitude',
  'is_default'
];
      for (const key of possibleFields) {
        if (updates[key as keyof Address] !== undefined) {
          fields.push(`${key} = $${count}`);
          values.push(updates[key as keyof Address]);
          count++;
        }
      }
      
      if (fields.length === 0) return null;
      
      values.push(id);
      values.push(cId);
      const query = `UPDATE public.addresses SET ${fields.join(', ')} WHERE id = $${count} AND customer_id = $${count+1} RETURNING *`;
      const res = await pool.query(query, values);
      return res.rows[0] || null;
    }

    const updates = typeof customerIdOrUpdates === 'string' ? updatesInput! : customerIdOrUpdates;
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

  async deleteAddress(id: string, customerId?: string): Promise<boolean> {
    const pool = pgPool;
    if (pool && customerId) {
      const res = await pool.query('DELETE FROM public.addresses WHERE id = $1 AND customer_id = $2', [id, customerId]);
      return (res.rowCount ?? 0) > 0;
    }
    const idx = this.addresses.findIndex((a) => a.id === id);
    if (idx !== -1) {
      this.addresses.splice(idx, 1);
      return true;
    }
    return false;
  }

  // Bookings
  async getBookings(userIdOrStatus: string, role?: string, statusFilter?: string): Promise<Booking[]> {
    const pool = pgPool;
    const hasDB = pool && role && userIdOrStatus;
    if (hasDB) {
      const uId = userIdOrStatus;
      const uRole = role!;
      const filter = statusFilter;
      
      let query = `
        SELECT b.*,
               c.full_name as customer_name,
               w.full_name as worker_name, w.avatar_url as worker_avatar, w.rating as worker_rating, w.phone_number as worker_phone,
               s.name as service_name, s.icon_name as service_icon,
               COALESCE(
                 (SELECT json_agg(json_build_object(
                   'id', a.id,
                   'label', a.label,
                   'house_no', a.house_no,
                   'street_area', a.street_area,
                   'city', a.city,
                   'state', a.state,
                   'pincode', a.pincode
                 ))
                  FROM public.addresses a
                  WHERE a.id = b.address_id),
                 '[]'::json
               )->0 as address
        FROM public.bookings b
        JOIN public.customers c ON b.customer_id = c.id
        JOIN public.workers w ON b.worker_id = w.id
        JOIN public.service_categories s ON b.service_id = s.id
        WHERE 1=1
      `;
      const params: any[] = [];
      
      if (uRole === 'customer') {
        params.push(uId);
        query += ` AND c.user_id = $${params.length}`;
      } else if (uRole === 'worker') {
        params.push(uId);
        query += ` AND w.user_id = $${params.length}`;
      }
      
      if (filter && filter !== 'ALL') {
        if (filter === 'ACTIVE') {
          query += ` AND b.status IN ('PENDING', 'WORKER_NOTIFIED', 'ACCEPTED', 'REMATCHING', 'WORKER_TRAVELLING', 'WORKER_ARRIVED', 'WORK_STARTED')`;
        } else if (filter === 'UPCOMING') {
          query += ` AND b.status IN ('ACCEPTED', 'PENDING', 'WORKER_NOTIFIED') AND b.preferred_date >= CURRENT_DATE`;
        } else if (filter === 'COMPLETED') {
          query += ` AND b.status = 'WORK_COMPLETED'`;
        } else if (filter === 'CANCELLED') {
          query += ` AND b.status = 'CANCELLED'`;
        } else {
          params.push(filter);
          query += ` AND b.status = $${params.length}`;
        }
      }
      
      query += ` ORDER BY b.created_at DESC`;
      const res = await pool.query(query, params);
      return res.rows;
    }

    const statusFilterLegacy = userIdOrStatus;
    if (!statusFilterLegacy || statusFilterLegacy === 'ALL') {
      return this.bookings;
    }
    if (statusFilterLegacy === 'ACTIVE') {
      return this.bookings.filter((b) =>
        ['PENDING', 'WORKER_NOTIFIED', 'ACCEPTED', 'REMATCHING', 'WORKER_TRAVELLING', 'WORKER_ARRIVED', 'WORK_STARTED'].includes(
          b.status
        )
      );
    }
    if (statusFilterLegacy === 'UPCOMING') {
      return this.bookings.filter((b) =>
        ['ACCEPTED', 'PENDING', 'WORKER_NOTIFIED'].includes(b.status) &&
        new Date(b.preferred_date) >= new Date()
      );
    }
    if (statusFilterLegacy === 'COMPLETED') {
      return this.bookings.filter((b) => b.status === 'WORK_COMPLETED');
    }
    if (statusFilterLegacy === 'CANCELLED') {
      return this.bookings.filter((b) => b.status === 'CANCELLED');
    }
    return this.bookings.filter((b) => b.status === statusFilterLegacy);
  }

  async getBookingById(id: string, userId?: string, role?: string): Promise<Booking | null> {
    const pool = pgPool;
    if (pool) {
      let query = `
        SELECT b.*,
               c.full_name as customer_name, c.phone_number as customer_phone,
               w.full_name as worker_name, w.avatar_url as worker_avatar, w.rating as worker_rating, w.phone_number as worker_phone,
               s.name as service_name, s.icon_name as service_icon,
               COALESCE(
                 (SELECT json_agg(json_build_object(
                   'id', a.id,
                   'label', a.label,
                   'house_no', a.house_no,
                   'street_area', a.street_area,
                   'city', a.city,
                   'state', a.state,
                   'pincode', a.pincode
                 ))
                  FROM public.addresses a
                  WHERE a.id = b.address_id),
                 '[]'::json
               )->0 as address,
               COALESCE(
                 (SELECT json_agg(json_build_object(
                   'status', h.status,
                   'note', h.note,
                   'timestamp', h.created_at
                 ) ORDER BY h.created_at ASC)
                  FROM public.booking_status_history h
                  WHERE h.booking_id = b.id),
                 '[]'::json
               ) as status_history
        FROM public.bookings b
        JOIN public.customers c ON b.customer_id = c.id
        JOIN public.workers w ON b.worker_id = w.id
        JOIN public.service_categories s ON b.service_id = s.id
        WHERE b.id = $1 OR b.booking_code = $1
      `;
      
      const params: any[] = [id];
      if (userId && role) {
        if (role === 'customer') {
          query += ` AND c.user_id = $2`;
          params.push(userId);
        } else if (role === 'worker') {
          query += ` AND w.user_id = $2`;
          params.push(userId);
        }
      }
      
      const res = await pool.query(query, params);
      return res.rows[0] || null;
    }
    return this.bookings.find((b) => b.id === id || b.booking_code === id) || null;
  }

  async createBooking(customerIdOrData: string | any, dataInput?: any): Promise<Booking> {
    const pool = pgPool;
    const hasDB = pool && typeof customerIdOrData === 'string' && dataInput;
    if (hasDB) {
      const cId = customerIdOrData as string;
      const data = dataInput!;
      
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const bookingCode = `LC-${Math.floor(10000 + Math.random() * 90000)}`;
        
        let minEst = data.min_est_price || 500;
        let maxEst = data.max_est_price || 800;
        if (data.worker_id) {
          const wRes = await client.query('SELECT min_est_price, max_est_price FROM public.workers WHERE id = $1', [data.worker_id]);
          if (wRes.rows.length > 0) {
            minEst = wRes.rows[0].min_est_price;
            maxEst = wRes.rows[0].max_est_price;
          }
        }

        const bookingRes = await client.query(
          `INSERT INTO public.bookings (
             booking_code, customer_id, worker_id, service_id, address_id, status,
             problem_description, ai_assessment, photos, preferred_date, preferred_time_slot, urgency,
             booking_fee, min_est_price, max_est_price, eta_minutes
           )
           VALUES ($1, $2, $3, $4, $5, 'PENDING', $6, $7, $8, $9, $10, $11, 49, $12, $13, 15)
           RETURNING id`,
          [
            bookingCode,
            cId,
            data.worker_id || 'worker-rajesh-k',
            data.service_id || 'plumbing',
            data.address_id || null,
            data.problem_description || 'General repair service',
            data.ai_assessment ? JSON.stringify(data.ai_assessment) : null,
            data.photos || [],
            data.preferred_date || new Date().toISOString().split('T')[0],
            data.preferred_time_slot || 'Morning (8AM - 12PM)',
            data.urgency || 'Standard',
            minEst,
            maxEst
          ]
        );
        
        const newId = bookingRes.rows[0].id;
        
        await client.query(
          `INSERT INTO public.booking_status_history (booking_id, status, note)
           VALUES ($1, 'PENDING', 'Booking confirmed with ₹49 inspection fee.')`,
          [newId]
        );
        
        const userRes = await client.query('SELECT user_id FROM public.customers WHERE id = $1', [cId]);
        const userId = userRes.rows[0]?.user_id;
        
        if (userId) {
          await client.query(
            `INSERT INTO public.notifications (user_id, title, message, type, link_url)
             VALUES ($1, 'Booking Confirmed', $2, 'BOOKING_UPDATE', $3)`,
            [userId, `Booking #${bookingCode} created. ₹49 fee received.`, `/tracking/${bookingCode}`]
          );
        }
        
        await client.query('COMMIT');
        const fullBooking = await this.getBookingById(newId);
        return fullBooking!;
      } catch (err) {
        await client.query('ROLLBACK');
        console.error('createBooking DB error:', err);
        throw err;
      } finally {
        client.release();
      }
    }

    const data = typeof customerIdOrData === 'string' ? dataInput! : customerIdOrData;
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
    return newBooking;
  }

  async updateBookingStatus(id: string, status: Booking['status'], note?: string): Promise<Booking | null> {
    const pool = pgPool;
    if (pool) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        
        const res = await client.query(
          'UPDATE public.bookings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 OR booking_code = $2 RETURNING id, status, booking_code',
          [status, id]
        );
        
        if (res.rows.length === 0) {
          await client.query('ROLLBACK');
          return null;
        }
        
        const bookingId = res.rows[0].id;
        const bookingCode = res.rows[0].booking_code;
        
        await client.query(
          'INSERT INTO public.booking_status_history (booking_id, status, note) VALUES ($1, $2, $3)',
          [bookingId, status, note || `Status updated to ${status}`]
        );
        
        const detailRes = await client.query(
          `SELECT c.user_id as customer_user_id, w.full_name as worker_name, s.name as service_name
           FROM public.bookings b
           JOIN public.customers c ON b.customer_id = c.id
           JOIN public.workers w ON b.worker_id = w.id
           JOIN public.service_categories s ON b.service_id = s.id
           WHERE b.id = $1`,
          [bookingId]
        );
        
        const details = detailRes.rows[0];
        if (details) {
          let notifTitle = 'Booking Update';
          let notifMsg = `Booking #${bookingCode} status: ${status}`;
          
          if (status === 'ACCEPTED') {
            notifTitle = 'Worker Accepted!';
            notifMsg = `${details.worker_name} has accepted your request.`;
          } else if (status === 'WORKER_TRAVELLING') {
            notifTitle = 'Worker on the way';
            notifMsg = `${details.worker_name} is travelling to your address.`;
          } else if (status === 'WORKER_ARRIVED') {
            notifTitle = 'Worker Arrived';
            notifMsg = `${details.worker_name} has reached your service location.`;
          } else if (status === 'WORK_STARTED') {
            notifTitle = 'Work Started';
            notifMsg = `${details.worker_name} has commenced work on your issue.`;
          } else if (status === 'WORK_COMPLETED') {
            notifTitle = 'Work Completed';
            notifMsg = `Service #${bookingCode} completed. Please rate your experience!`;
          } else if (status === 'CANCELLED') {
            notifTitle = 'Booking Cancelled';
            notifMsg = `Booking #${bookingCode} has been cancelled.`;
          }
          
          await client.query(
            `INSERT INTO public.notifications (user_id, title, message, type, link_url)
             VALUES ($1, $2, $3, 'BOOKING_UPDATE', $4)`,
            [details.customer_user_id, notifTitle, notifMsg, `/tracking/${bookingCode}`]
          );
        }
        
        await client.query('COMMIT');
        return this.getBookingById(bookingId);
      } catch (err) {
        await client.query('ROLLBACK');
        console.error('updateBookingStatus DB error:', err);
      } finally {
        client.release();
      }
    }

    const booking = this.bookings.find((b) => b.id === id || b.booking_code === id);
    if (!booking) return null;

    booking.status = status;
    booking.updated_at = new Date().toISOString();
    booking.status_history.push({
      status,
      note: note || `Status updated to ${status}`,
      timestamp: new Date().toISOString(),
    });
    return booking;
  }

  async rematchBooking(id: string): Promise<{ success: boolean; booking: Booking | null; newWorker?: Worker; message?: string } | null> {
    const pool = pgPool;
    if (pool) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        
        const bookingRes = await client.query('SELECT * FROM public.bookings WHERE id = $1 OR booking_code = $1', [id]);
        if (bookingRes.rows.length === 0) {
          await client.query('ROLLBACK');
          return null;
        }
        
        const booking = bookingRes.rows[0];
        
        const workerRes = await client.query(
          `SELECT w.id, w.full_name, w.avatar_url, w.rating, w.phone_number
           FROM public.workers w
           JOIN public.worker_skills ws ON w.id = ws.worker_id
           WHERE w.id != $1 AND w.is_available = true AND w.is_verified = true
             AND ws.service_id = $2
           LIMIT 1`,
          [booking.worker_id, booking.service_id]
        );
        
        if (workerRes.rows.length > 0) {
          const nextWorker = workerRes.rows[0];
          
          await client.query(
            `UPDATE public.bookings 
             SET worker_id = $1, status = 'ACCEPTED', updated_at = CURRENT_TIMESTAMP 
             WHERE id = $2`,
            [nextWorker.id, booking.id]
          );
          
          await client.query(
            `INSERT INTO public.booking_status_history (booking_id, status, note)
             VALUES ($1, 'ACCEPTED', $2)`,
            [booking.id, `Rematched with verified professional ${nextWorker.full_name}.`]
          );
          
          const customerRes = await client.query(
            'SELECT c.user_id FROM public.customers c WHERE c.id = $1',
            [booking.customer_id]
          );
          const userId = customerRes.rows[0]?.user_id;
          
          if (userId) {
            await client.query(
              `INSERT INTO public.notifications (user_id, title, message, type, link_url)
               VALUES ($1, 'New Worker Matched', $2, 'REMATCH', $3)`,
              [userId, `${nextWorker.full_name} has been assigned to your booking #${booking.booking_code}.`, `/tracking/${booking.booking_code}`]
            );
          }
          
          await client.query('COMMIT');
          const updatedBooking = await this.getBookingById(booking.id);
          return { success: true, booking: updatedBooking, newWorker: nextWorker };
        } else {
          await client.query(
            `UPDATE public.bookings SET status = 'REJECTED', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
            [booking.id]
          );
          await client.query(
            `INSERT INTO public.booking_status_history (booking_id, status, note)
             VALUES ($1, 'REJECTED', 'No other suitable worker is currently available.')`,
            [booking.id]
          );
          await client.query('COMMIT');
          const updatedBooking = await this.getBookingById(booking.id);
          return { success: false, booking: updatedBooking, message: 'No suitable worker is currently available.' };
        }
      } catch (err) {
        await client.query('ROLLBACK');
        console.error('rematchBooking DB error:', err);
      } finally {
        client.release();
      }
    }

    const booking = this.bookings.find((b) => b.id === id || b.booking_code === id);
    if (!booking) return null;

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
  async addReview(workerId: string, bookingId: string, rating: number, comment: string, customerId?: string): Promise<{ success: boolean }> {
    const pool = pgPool;
    if (pool && customerId) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        
        await client.query(
          `INSERT INTO public.reviews (booking_id, customer_id, worker_id, rating, comment, is_verified_service)
           VALUES ($1, $2, $3, $4, $5, true)`,
          [bookingId, customerId, workerId, rating, comment]
        );
        
        const ratingRes = await client.query(
          `SELECT ROUND(AVG(rating)::numeric, 1) as avg_rating, COUNT(*) as count
           FROM public.reviews
           WHERE worker_id = $1`,
          [workerId]
        );
        
        const newRating = ratingRes.rows[0]?.avg_rating || 4.8;
        const reviewsCount = ratingRes.rows[0]?.count || 0;
        
        await client.query(
          `UPDATE public.workers
           SET rating = $1, reviews_count = $2, completed_jobs = completed_jobs + 1
           WHERE id = $3`,
          [newRating, reviewsCount, workerId]
        );
        
        await client.query(
          `UPDATE public.bookings SET status = 'WORK_COMPLETED', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
          [bookingId]
        );
        await client.query(
          `INSERT INTO public.booking_status_history (booking_id, status, note)
           VALUES ($1, 'WORK_COMPLETED', 'Service marked completed. Feedback received.')`,
          [bookingId]
        );
        await client.query('COMMIT');
        return { success: true };
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    const worker = this.workers.find((w) => w.id === workerId);
    const booking = this.bookings.find((b) => b.id === bookingId || b.booking_code === bookingId);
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
      const totalScore = worker.reviews.reduce((sum, r) => sum + r.rating, 0);
      worker.rating = Math.round((totalScore / worker.reviews.length) * 10) / 10;
    }
    if (booking) {
      booking.status = 'WORK_COMPLETED';
    }
    return { success: true };
  }

  // Notifications
  async getNotifications(userId?: string): Promise<AppNotification[]> {
    const pool = pgPool;
    if (pool && userId) {
      const res = await pool.query(
        'SELECT * FROM public.notifications WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      return res.rows.map(r => ({
        ...r,
        created_at: r.created_at.toISOString()
      }));
    }
    return this.notifications;
  }

  async addNotification(userId: string | Omit<AppNotification, 'id' | 'created_at'>, notifInput?: Omit<AppNotification, 'id' | 'created_at'>): Promise<AppNotification> {
    const pool = pgPool;
    const hasDB = pool && typeof userId === 'string' && notifInput;
    if (hasDB) {
      const uId = userId as string;
      const notif = notifInput!;
      const res = await pool.query(
        `INSERT INTO public.notifications (user_id, title, message, type, link_url)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [uId, notif.title, notif.message, notif.type, notif.link_url || null]
      );
      return {
        ...res.rows[0],
        created_at: res.rows[0].created_at.toISOString()
      };
    }

    const notif = typeof userId === 'string' ? notifInput! : userId;
    const newNotif: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.notifications.unshift(newNotif);
    return newNotif;
  }

  async markAllNotificationsRead(userId?: string): Promise<boolean> {
    const pool = pgPool;
    if (pool && userId) {
      await pool.query('UPDATE public.notifications SET is_read = true WHERE user_id = $1', [userId]);
      return true;
    }
    this.notifications.forEach((n) => (n.is_read = true));
    return true;
  }
}

export const db = new MemoryStore();
