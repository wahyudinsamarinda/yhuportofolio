import { z } from 'zod';

const optionalHttpUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'URL harus diawali https:// atau http://' }
  );

export const quickMessageSchema = z.object({
  sender_name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(80),
  sender_contact: z.string().trim().min(5, 'Masukkan email atau nomor WhatsApp yang valid').max(120),
  body: z.string().trim().min(10, 'Ceritakan proyek minimal 10 karakter').max(1200),
  website_url: z.string().max(200).optional(), // honeypot
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, 'Nama lengkap wajib diisi').max(80),
  role_id: z.string().trim().min(2).max(120),
  role_en: z.string().trim().max(120),
  headline_id: z.string().trim().min(6).max(180),
  headline_en: z.string().trim().max(180),
  subheadline_id: z.string().trim().min(10).max(500),
  subheadline_en: z.string().trim().max(500),
  bio_id: z.string().trim().min(10).max(1200),
  bio_en: z.string().trim().max(1200),
  location: z.string().trim().max(80),
  email: z.string().trim().email('Format email tidak valid'),
  whatsapp: z.string().trim().max(30),
  github_url: optionalHttpUrl,
  linkedin_url: optionalHttpUrl,
  cv_url: optionalHttpUrl,
  is_available: z.boolean(),
});

export const pinnedItemSchema = z.object({
  sort_order: z.number().int().min(1).max(99),
  title_id: z.string().trim().min(2, 'Judul ID wajib diisi').max(80),
  title_en: z.string().trim().max(80),
  desc_id: z.string().trim().min(2, 'Deskripsi ID wajib diisi').max(140),
  desc_en: z.string().trim().max(140),
});

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung'),
  sort_order: z.number().int().min(1).max(999),
  category: z.enum(['web', 'app', 'mvp', 'ai']),
  is_featured: z.boolean(),
  is_published: z.boolean(),
  cover_variant: z.enum(['fintech', 'commerce', 'workflow', 'editorial']),
  title_id: z.string().trim().min(2, 'Judul proyek wajib diisi').max(120),
  title_en: z.string().trim().max(120),
  summary_id: z.string().trim().min(8, 'Ringkasan ID minimal 8 karakter').max(320),
  summary_en: z.string().trim().max(320),
  case_study_id: z.string().trim().max(2500),
  case_study_en: z.string().trim().max(2500),
  metrics_id: z.string().trim().max(140),
  metrics_en: z.string().trim().max(140),
  tech_stack: z.array(z.string().trim().min(1).max(32)).max(12),
  live_url: optionalHttpUrl,
  repo_url: optionalHttpUrl,
});

export const updateItemSchema = z.object({
  badge_type: z.enum(['update', 'testimonial', 'launch']),
  author_name: z.string().trim().min(2).max(80),
  author_role: z.string().trim().max(80),
  content_id: z.string().trim().min(6).max(500),
  content_en: z.string().trim().max(500),
  is_active: z.boolean(),
});
