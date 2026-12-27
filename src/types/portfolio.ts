export type Locale = 'id' | 'en';

export type PublicTheme = 'navy' | 'black' | 'light';
export type AdminTheme = 'soft-light' | 'soft-dark';

export interface Profile {
  id: 1;
  full_name: string;
  role_id: string;
  role_en: string;
  headline_id: string;
  headline_en: string;
  subheadline_id: string;
  subheadline_en: string;
  bio_id: string;
  bio_en: string;
  avatar_url: string | null;
  avatar_path: string | null;
  is_available: boolean;
  location: string;
  email: string;
  whatsapp: string;
  github_url: string;
  linkedin_url: string;
  cv_url: string;
  updated_at: string;
}

export interface PinnedItem {
  id: string;
  sort_order: number;
  title_id: string;
  title_en: string;
  desc_id: string;
  desc_en: string;
}

export type ProjectCategory = 'web' | 'app' | 'mvp' | 'ai';

export interface Project {
  id: string;
  slug: string;
  sort_order: number;
  category: ProjectCategory;
  is_featured: boolean;
  is_published: boolean;
  cover_url: string | null;
  cover_path: string | null;
  cover_variant: 'fintech' | 'commerce' | 'workflow' | 'editorial';
  title_id: string;
  title_en: string;
  summary_id: string;
  summary_en: string;
  case_study_id: string;
  case_study_en: string;
  metrics_id: string;
  metrics_en: string;
  tech_stack: string[];
  live_url: string;
  repo_url: string;
  created_at: string;
}

export type UpdateBadgeType = 'update' | 'testimonial' | 'launch';

export interface UpdateFeedItem {
  id: string;
  badge_type: UpdateBadgeType;
  author_name: string;
  author_role: string;
  content_id: string;
  content_en: string;
  is_active: boolean;
  created_at: string;
}

export interface ClientMessage {
  id: string;
  sender_name: string;
  sender_contact: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

export interface PortfolioStoreState {
  profile: Profile;
  pinned_items: PinnedItem[];
  projects: Project[];
  updates_feed: UpdateFeedItem[];
  messages: ClientMessage[];
}
