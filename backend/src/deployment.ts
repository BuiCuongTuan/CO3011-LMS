import { storageDriver, supabaseStorageConfig } from './storage/file-storage';

export function validateDeployment(): void {
  const driver = storageDriver();
  if (driver === 'supabase') supabaseStorageConfig();
  if (process.env.NODE_ENV !== 'production') return;
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required in production');
  if (!['smtp', 'http', 'brevo'].includes(process.env.MAIL_DRIVER || '')) {
    throw new Error('Configure MAIL_DRIVER=smtp, http or brevo in production');
  }
  if (!process.env.MAIL_FROM) throw new Error('MAIL_FROM is required');
  if (process.env.MAIL_DRIVER === 'brevo' && !process.env.BREVO_API_KEY) throw new Error('BREVO_API_KEY is required');
  if (process.env.RENDER === 'true' && (driver !== 'supabase' || process.env.MAIL_DRIVER !== 'brevo')) {
    throw new Error('Render deployment requires STORAGE_DRIVER=supabase and MAIL_DRIVER=brevo');
  }
}
