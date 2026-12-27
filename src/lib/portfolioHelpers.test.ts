import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  calculateSquareCrop,
  filterPublicProjects,
  getInitials,
  getLocalizedText,
  safeExternalUrl,
  slugify,
} from './portfolioHelpers';
import { quickMessageSchema, projectSchema } from './validators';
import { SEED_PORTFOLIO } from '../data/seed';

test('getLocalizedText falls back to Indonesian when English is empty', () => {
  assert.equal(getLocalizedText('en', 'Halo Dunia', ''), 'Halo Dunia');
  assert.equal(getLocalizedText('en', 'Halo Dunia', '   '), 'Halo Dunia');
  assert.equal(getLocalizedText('en', 'Halo Dunia', 'Hello World'), 'Hello World');
  assert.equal(getLocalizedText('id', 'Halo Dunia', 'Hello World'), 'Halo Dunia');
});

test('getInitials computes clean 1-2 character fallback', () => {
  assert.equal(getInitials('Raka Pratama'), 'RP');
  assert.equal(getInitials('Raka'), 'RA');
  assert.equal(getInitials(''), 'VC');
});

test('safeExternalUrl blocks javascript and data URLs', () => {
  assert.equal(safeExternalUrl('javascript:alert(1)'), null);
  assert.equal(safeExternalUrl('data:text/html,<h1>x</h1>'), null);
  assert.equal(safeExternalUrl('https://github.com/example'), 'https://github.com/example');
  assert.equal(safeExternalUrl('mailto:halo@example.com'), 'mailto:halo@example.com');
});

test('calculateSquareCrop produces centered 1:1 crop box', () => {
  assert.deepEqual(calculateSquareCrop(1200, 800), { sx: 200, sy: 0, size: 800 });
  assert.deepEqual(calculateSquareCrop(600, 1000), { sx: 0, sy: 200, size: 600 });
  assert.deepEqual(calculateSquareCrop(500, 500), { sx: 0, sy: 0, size: 500 });
});

test('slugify sanitizes Indonesian project titles', () => {
  assert.equal(slugify('KasirKilat — Web App Kasir & Stok!'), 'kasirkilat-web-app-kasir-stok');
});

test('filterPublicProjects excludes drafts and filters by category', () => {
  const allPub = filterPublicProjects(SEED_PORTFOLIO.projects, 'all');
  assert.equal(allPub.every((p) => p.is_published), true);
  assert.equal(allPub.length, 3);

  const aiOnly = filterPublicProjects(SEED_PORTFOLIO.projects, 'ai');
  assert.equal(aiOnly.length, 1);
  assert.equal(aiOnly[0].slug, 'draftflow-ai-mvp');
});

test('buildWhatsAppUrl normalizes leading 0 into Indonesia country code', () => {
  const url = buildWhatsAppUrl('0812-3456-7890', 'Halo Raka');
  assert.equal(url, 'https://wa.me/6281234567890?text=Halo%20Raka');
});

test('quickMessageSchema and projectSchema validate inputs strictly', () => {
  const badMsg = quickMessageSchema.safeParse({
    sender_name: 'A',
    sender_contact: 'x',
    body: 'short',
  });
  assert.equal(badMsg.success, false);

  const okMsg = quickMessageSchema.safeParse({
    sender_name: 'Budi Santoso',
    sender_contact: '081234567890',
    body: 'Halo, saya ingin membuat website company profile.',
  });
  assert.equal(okMsg.success, true);

  const badProject = projectSchema.safeParse({
    slug: 'Invalid Slug!',
    sort_order: 1,
    category: 'web',
    is_featured: true,
    is_published: true,
    cover_variant: 'fintech',
    title_id: 'Demo',
    title_en: '',
    summary_id: 'Ringkasan cukup panjang',
    summary_en: '',
    case_study_id: '',
    case_study_en: '',
    metrics_id: '',
    metrics_en: '',
    tech_stack: ['React'],
    live_url: 'javascript:alert(1)',
    repo_url: '',
  });
  assert.equal(badProject.success, false);
});
