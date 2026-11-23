-- Apply this migration to existing databases before A11/notifications.
CREATE INDEX IF NOT EXISTS idx_notifications_user_read_created
    ON notifications (user_id, is_read, created_at DESC, id DESC);
