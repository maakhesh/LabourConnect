import 'dotenv/config';
import crypto from 'crypto';
import { pgPool } from '../config/db.js';
import { initialWorkers } from './seedData.js';

async function seed() {
  if (!pgPool) {
    console.error('Database pool not configured. Please set DATABASE_URL.');
    process.exit(1);
  }

  const client = await pgPool.connect();
  
  try {
    console.log('Starting worker database seeding...');
    await client.query('BEGIN');

    let workersSeeded = 0;
    let skillsInserted = 0;
    let certificationsInserted = 0;

    for (const rawWorker of initialWorkers) {
      // 1. Clean and validate phone number format
      const rawPhone = rawWorker.phone_number || '';
      const phone = rawPhone.replace(/[\s\-\(\)]/g, '');

      if (!phone) {
        console.warn(`Skipping worker ${rawWorker.full_name} due to missing phone number.`);
        continue;
      }

      // 2. Check or insert worker profile in public.workers using NULL user_id for demo workers
      let workerId: string;
      const workerCheck = await client.query(
        'SELECT id FROM public.workers WHERE phone_number = $1 LIMIT 1',
        [phone]
      );

      if (workerCheck.rows.length > 0) {
        workerId = workerCheck.rows[0].id;
        
        // Update existing worker details to match seed data
        await client.query(
          `UPDATE public.workers
           SET full_name = $1, avatar_url = $2, tagline = $3, bio = $4, experience_years = $5,
               rating = $6, reviews_count = $7, completed_jobs = $8, is_verified = $9, is_available = $10,
               city = $11, base_inspection_fee = $12, min_est_price = $13, max_est_price = $14
           WHERE id = $15`,
          [
            rawWorker.full_name,
            rawWorker.avatar_url,
            rawWorker.tagline,
            rawWorker.bio,
            rawWorker.experience_years,
            rawWorker.rating || null,
            rawWorker.reviews_count || 0,
            rawWorker.completed_jobs || 0,
            rawWorker.is_verified ?? true,
            rawWorker.is_available ?? true,
            rawWorker.city || 'Bangalore',
            rawWorker.base_inspection_fee || 49,
            rawWorker.min_est_price || 500,
            rawWorker.max_est_price || 800,
            workerId
          ]
        );
      } else {
        const generatedWorkerId = crypto.randomUUID();
        const workerInsert = await client.query(
          `INSERT INTO public.workers (
             id, user_id, full_name, avatar_url, phone_number, tagline, bio, experience_years,
             rating, reviews_count, completed_jobs, is_verified, is_available, city,
             base_inspection_fee, min_est_price, max_est_price
           ) VALUES ($1, NULL, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
           RETURNING id`,
          [
            generatedWorkerId,
            rawWorker.full_name,
            rawWorker.avatar_url,
            phone,
            rawWorker.tagline,
            rawWorker.bio,
            rawWorker.experience_years,
            rawWorker.rating || null,
            rawWorker.reviews_count || 0,
            rawWorker.completed_jobs || 0,
            rawWorker.is_verified ?? true,
            rawWorker.is_available ?? true,
            rawWorker.city || 'Bangalore',
            rawWorker.base_inspection_fee || 49,
            rawWorker.min_est_price || 500,
            rawWorker.max_est_price || 800
          ]
        );
        workerId = workerInsert.rows[0].id;
        workersSeeded++;
      }

      // 4. Delete existing skills and certifications to prevent duplicates
      await client.query('DELETE FROM public.worker_skills WHERE worker_id = $1', [workerId]);
      await client.query('DELETE FROM public.worker_certifications WHERE worker_id = $1', [workerId]);

      // 5. Insert skills
      if (rawWorker.skills && Array.isArray(rawWorker.skills)) {
        for (const skill of rawWorker.skills) {
          // Check if service exists first to avoid foreign key violations
          const serviceCheck = await client.query(
            'SELECT id FROM public.service_categories WHERE id = $1 LIMIT 1',
            [skill.service_id]
          );

          if (serviceCheck.rows.length > 0) {
            await client.query(
              `INSERT INTO public.worker_skills (worker_id, service_id, skill_level, is_primary)
               VALUES ($1, $2, $3, $4)`,
              [workerId, skill.service_id, skill.skill_level || 'Expert', skill.is_primary || false]
            );
            skillsInserted++;
          } else {
            console.warn(`Service category ${skill.service_id} not found in database. Skipping skill.`);
          }
        }
      }

      // 6. Insert certifications
      if (rawWorker.certifications && Array.isArray(rawWorker.certifications)) {
        for (const cert of rawWorker.certifications) {
          await client.query(
            `INSERT INTO public.worker_certifications (worker_id, title, issued_by, issue_date)
             VALUES ($1, $2, $3, $4)`,
            [workerId, cert.title, cert.issued_by, cert.issue_date]
          );
          certificationsInserted++;
        }
      }
    }

    await client.query('COMMIT');
    console.log(`\nSeeded ${workersSeeded} new workers successfully (updated existing ones).`);
    console.log(`Seeded ${skillsInserted} skills successfully.`);
    console.log(`Seeded ${certificationsInserted} certifications successfully.`);
  } catch (err: any) {
    await client.query('ROLLBACK');
    console.error('Error during seeding workers, transaction rolled back:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

seed();
