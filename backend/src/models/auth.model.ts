import { pool } from "./db";
import { authSecret, createOtp, hashOtp, matchesOtp, positiveLimit } from "./otp";
import { sendOtp } from "./mail.service";
import { AuthUser } from "../middleware/role.middleware";

const userFields = 'id, email, full_name AS "fullName", student_code AS "studentCode", role, status';

export async function requestOtp(email: string): Promise<void> {
  const secret = authSecret("OTP_SECRET");
  const client = await pool.connect();
  let otpId: string | undefined;
  let code: string | undefined;
  try {
    await client.query("BEGIN");
    // Lock per email so simultaneous requests cannot evade the hourly limit.
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [email]);
    const user = await client.query("SELECT status FROM users WHERE email = $1", [email]);
    if (user.rows.length && user.rows[0].status !== "DISABLED") {
      const count = await client.query(
        "SELECT COUNT(*)::int AS count FROM otp_codes WHERE email = $1 AND created_at > NOW() - INTERVAL '1 hour'",
        [email],
      );
      if (count.rows[0].count < positiveLimit("OTP_MAX_REQUESTS_PER_HOUR", 5)) {
        code = createOtp();
        await client.query("UPDATE otp_codes SET used_at = NOW() WHERE email = $1 AND used_at IS NULL", [email]);
        const inserted = await client.query(
          "INSERT INTO otp_codes (email, code_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL '5 minutes') RETURNING id",
          [email, hashOtp(email, code, secret)],
        );
        otpId = inserted.rows[0].id;
      }
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  if (code && otpId) {
    try {
      await sendOtp(email, code);
    } catch (error) {
      // A delivery failure must not leave a usable code or reveal the account.
      try {
        await pool.query("UPDATE otp_codes SET used_at = NOW() WHERE id = $1 AND used_at IS NULL", [otpId]);
      } catch (revokeError) {
        console.error("[Auth] Failed to revoke undelivered OTP", revokeError);
      }
      console.error("[Auth] OTP delivery failed", error);
    }
  }
}

export async function verifyOtp(email: string, code: string): Promise<AuthUser | null> {
  const secret = authSecret("OTP_SECRET");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // The newest code always wins, including when it has expired or was consumed.
    const otp = await client.query(
      "SELECT id, code_hash, attempts, expires_at, used_at FROM otp_codes WHERE email = $1 ORDER BY id DESC LIMIT 1 FOR UPDATE",
      [email],
    );
    const record = otp.rows[0];
    const maxAttempts = positiveLimit("OTP_MAX_ATTEMPTS", 5);
    if (!record || record.used_at || new Date(record.expires_at).getTime() <= Date.now() || record.attempts >= maxAttempts) {
      await client.query("COMMIT");
      return null;
    }
    if (!matchesOtp(email, code, record.code_hash, secret)) {
      await client.query(
        "UPDATE otp_codes SET attempts = attempts + 1, used_at = CASE WHEN attempts + 1 >= $2 THEN NOW() ELSE used_at END WHERE id = $1",
        [record.id, maxAttempts],
      );
      await client.query("COMMIT");
      return null;
    }
    const user = await client.query(
      `UPDATE users SET status = 'ACTIVE', last_login_at = NOW()
       WHERE email = $1 AND status IN ('ACTIVE', 'INVITED') RETURNING ${userFields}`,
      [email],
    );
    if (!user.rows.length) {
      await client.query("COMMIT");
      return null;
    }
    await client.query("UPDATE otp_codes SET used_at = NOW() WHERE id = $1", [record.id]);
    await client.query("COMMIT");
    return { ...user.rows[0], id: Number(user.rows[0].id) } as AuthUser;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
