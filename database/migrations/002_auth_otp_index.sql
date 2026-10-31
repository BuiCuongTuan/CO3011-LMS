-- Apply this migration to databases created before A5.
CREATE INDEX IF NOT EXISTS otp_codes_email_created_idx
  ON otp_codes (email, created_at DESC);
