// Kullanıcı kimlik doğrulama — Aiven PostgreSQL üzerinde çalışır.
// bcrypt ile şifre hash'i, 32-byte random session token'ı.
// Şifre sıfırlama ve e-posta doğrulama: Gmail SMTP ile 6 haneli kod.
// DATABASE_URL env var'ı gereklidir.

import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { query } from './_db.js';
import { hashToken, resolveToken, guestByToken, isReservedUsername } from './_auth.js';
import { sendMail, resetCodeEmailHtml, verifyCodeEmailHtml } from './_mail.js';
import { checkRateLimit } from './_rateLimit.js';
import { isPasswordPwned } from './_pwned.js';
import { allowOrigin } from './_cors.js';
import { encryptDataKey, unwrapDataKey, ensureDataKey } from './_dataKey.js';

const SESSION_DAYS = 30;
const BCRYPT_ROUNDS = 12;

function cors(req, res) {
    allowOrigin(req, res);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// Vercel gercek istemci IP'sini x-forwarded-for'un ilk degerinde verir
function getClientIp(req) {
    const fwd = req.headers['x-forwarded-for'];
    if (fwd) return String(fwd).split(',')[0].trim();
    return req.socket?.remoteAddress || 'unknown';
}

// Pepper ayarlı değilse sessizce bir sabite düşmek yerine hata ver.
// Tek tüketici hashDeviceId; değiştirilirse mevcut guest_devices satırları
// karşılıksız kalır (misafirler sıfır kotayla yeniden başlar), parola etkilenmez.
function authPepper() {
    const pepper = process.env.AUTH_PEPPER;
    if (!pepper) throw new Error('AUTH_PEPPER tanımlı değil');
    return pepper;
}

function expiresAt() {
    return new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
}

async function sessionRows(token) {
    const stored = await resolveToken(token);
    if (!stored) return [];
    return query('SELECT username FROM sessions WHERE token = $1 AND expires_at > now()', [stored]);
}

let _columnsEnsured = false;
async function ensureAuthColumns() {
    if (_columnsEnsured) return;
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS data_key TEXT');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_hash TEXT');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_expires TIMESTAMPTZ');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_attempts INT DEFAULT 0');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS verify_hash TEXT');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS verify_expires TIMESTAMPTZ');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS verify_attempts INT DEFAULT 0');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_logins INT DEFAULT 0');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS lock_until TIMESTAMPTZ');
    await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS kvkk_accepted_at TIMESTAMPTZ');
    _columnsEnsured = true;
}

function isValidEmail(e) {
    return typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;
}

function maskEmail(e) {
    const [local, domain] = e.split('@');
    return local[0] + '***@' + domain[0] + '***' + domain.slice(domain.lastIndexOf('.'));
}

function genericResetResponse() {
    return {
        ok: true,
        emailMasked: null,
        generic: true
    };
}

// Kullanıcı adı VEYA e-posta ile kullanıcı bul
async function findUserByIdentifier(identifier) {
    const id = String(identifier || '').trim().toLowerCase();
    if (!id) return null;
    const rows = id.includes('@')
        ? await query('SELECT * FROM users WHERE email = $1', [id])
        : await query('SELECT * FROM users WHERE username = $1', [id]);
    return rows[0] || null;
}

async function emailInUse(userEmail, exceptUsername) {
    const rows = await query('SELECT username FROM users WHERE email = $1', [userEmail]);
    return rows.some(r => r.username !== exceptUsername);
}

const CODE_MAX_ATTEMPTS = 5;
// Hesap başına günlük kod tavanı: kod başına 5 deneme × günde 5 kod = 25 tahmin / 1.000.000.
const RESET_CODES_PER_DAY = 5;
const VERIFY_CODES_PER_DAY = 10;
const CODE_COLUMNS = {
    reset: { hash: 'reset_hash', expires: 'reset_expires', attempts: 'reset_attempts' },
    verify: { hash: 'verify_hash', expires: 'verify_expires', attempts: 'verify_attempts' },
};

// Geçerli bir kod varsa deneme hakkını atomik olarak düşer ve hash'i döner;
// hak kalmadıysa ya da kod yoksa/süresi geçtiyse null.
async function claimCodeAttempt(kind, username) {
    const c = CODE_COLUMNS[kind];
    const rows = await query(
        `UPDATE users SET ${c.attempts} = COALESCE(${c.attempts}, 0) + 1
         WHERE username = $1 AND ${c.hash} IS NOT NULL AND ${c.expires} > now()
           AND COALESCE(${c.attempts}, 0) < $2
         RETURNING ${c.hash} AS hash`,
        [username, CODE_MAX_ATTEMPTS]
    );
    return rows[0] || null;
}

const LOGIN_MAX_FAILS = 5;

// Giriş denemesini bcrypt'ten önce atomik olarak sayar. Kilitliyse ya da
// pencere dolduysa (paralel istekler dahil) null döner ve hesabı kilitler.
async function claimLoginAttempt(username) {
    const rows = await query(
        `UPDATE users SET failed_logins = COALESCE(failed_logins, 0) + 1
         WHERE username = $1 AND (lock_until IS NULL OR lock_until <= now())
           AND COALESCE(failed_logins, 0) < $2
         RETURNING failed_logins`,
        [username, LOGIN_MAX_FAILS]
    );
    if (rows.length) return rows[0].failed_logins;
    await lockLogin(username);
    return null;
}

async function lockLogin(username) {
    await query(
        `UPDATE users SET failed_logins = 0, lock_until = now() + interval '15 minutes'
         WHERE username = $1 AND (lock_until IS NULL OR lock_until <= now())`,
        [username]
    );
}

function generateSixDigitCode() {
    return String(crypto.randomInt(100000, 1000000));
}

// data_key şifreleme/çözme ve app_data ENC1 çözme ./_dataKey.js'e taşındı —
// admin.js (okuma yolu) ile tek kaynaktan paylaşılıyor.

// Misafir deneme hakları cihaz kimliğine bağlıdır: Android'de ANDROID_ID
// uygulama silinip yeniden kurulsa da değişmez, bu yüzden hak sıfırlanmaz.
// Ham kimlik saklanmaz, pepper'lı SHA-256 hash'i saklanır.
let _guestTableEnsured = false;
async function ensureGuestTable() {
    if (_guestTableEnsured) return;
    await query(`CREATE TABLE IF NOT EXISTS guest_devices (
        device_hash   TEXT PRIMARY KEY,
        token_hash    TEXT,
        token_expires TIMESTAMPTZ,
        therapy_used  BOOLEAN DEFAULT false,
        obj_used      BOOLEAN DEFAULT false,
        chat_calls    INT DEFAULT 0,
        tts_calls     INT DEFAULT 0,
        photo_calls   INT DEFAULT 0,
        video_calls   INT DEFAULT 0,
        created_at    TIMESTAMPTZ DEFAULT now(),
        last_seen     TIMESTAMPTZ DEFAULT now()
    )`);
    // Ölçüm: misafir öğrenci profilini oluşturdu mu (yalnızca zaman; ad/tanı sunucuya gelmez).
    await query(`ALTER TABLE guest_devices ADD COLUMN IF NOT EXISTS profile_at TIMESTAMPTZ`);
    // Saklama süresi: 1 yıl kullanılmayan misafir cihaz kaydı silinir (KVKK m.7).
    await query(`DELETE FROM guest_devices WHERE last_seen < now() - interval '1 year'`).catch(() => {});
    _guestTableEnsured = true;
}

function hashDeviceId(rawId) {
    return crypto.createHash('sha256').update('guest_device:' + authPepper() + ':' + rawId).digest('hex');
}

// Doğrulama kodu üretir, kaydeder ve e-postayla gönderir (best-effort)
async function sendVerificationCode(username, userEmail) {
    const code = generateSixDigitCode();
    const codeHash = await bcrypt.hash(code, 8);
    await query(
        `UPDATE users SET verify_hash = $1, verify_expires = now() + interval '15 minutes', verify_attempts = 0 WHERE username = $2`,
        [codeHash, username]
    );
    try {
        await sendMail(userEmail, 'YıldızCan e-posta doğrulama kodu', verifyCodeEmailHtml(code));
    } catch (e) {
        // Mail gitmediyse kaydı geri al: yoksa "tekrar gönder" bir dakika boyunca
        // AUTH_RESET_TOO_SOON döner, kullanıcı ne kod alır ne yeniden deneyebilir.
        await query(
            `UPDATE users SET verify_hash = NULL, verify_expires = NULL WHERE username = $1`,
            [username]
        );
        throw e;
    }
}

export default async function handler(req, res) {
    cors(req, res);
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'POST gerekli' });

    const { action, username, password, token, email, identifier } = req.body || {};

    try {
        /* ---- KAYIT OL ---- */
        if (action === 'register') {
            // Okul ve kurumlarda birçok kişi tek IP'yi paylaşır. Her kayıt bir doğrulama
            // e-postası gönderdiği için sınır misafir girişinden düşük tutulur.
            if (!(await checkRateLimit('register_ip:' + getClientIp(req), 30)))
                return res.status(429).json({ error: 'AUTH_RATE_LIMITED' });
            if (!username || !password)
                return res.status(400).json({ error: 'AUTH_FIELDS_REQUIRED' });
            const u = username.trim().toLowerCase();
            if (u.length < 3)
                return res.status(400).json({ error: 'AUTH_USERNAME_TOO_SHORT' });
            if (u.length > 30)
                return res.status(400).json({ error: 'AUTH_USERNAME_TOO_LONG' });
            if (password.length < 8)
                return res.status(400).json({ error: 'AUTH_PASSWORD_TOO_SHORT' });
            if (!/^[a-z0-9][a-z0-9_]*$/.test(u))
                return res.status(400).json({ error: 'AUTH_USERNAME_INVALID_CHARS' });
            if (await isPasswordPwned(password))
                return res.status(400).json({ error: 'AUTH_PASSWORD_PWNED' });

            const existing = await query('SELECT username FROM users WHERE username = $1', [u]);
            if (existing.length > 0)
                return res.status(409).json({ error: 'AUTH_USERNAME_TAKEN' });

            await ensureAuthColumns();
            const userEmail = email && String(email).trim().toLowerCase();
            if (!userEmail)
                return res.status(400).json({ error: 'AUTH_EMAIL_REQUIRED' });
            if (!isValidEmail(userEmail))
                return res.status(400).json({ error: 'AUTH_EMAIL_INVALID' });
            if (await emailInUse(userEmail, u))
                return res.status(409).json({ error: 'AUTH_EMAIL_TAKEN' });

            const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
            const displayName = username.trim();
            const dataKey = crypto.randomBytes(32).toString('hex');
            await query(
                'INSERT INTO users (username, display_name, hash, salt, email, data_key, kvkk_accepted_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                [u, displayName, hash, '', userEmail, encryptDataKey(dataKey), req.body?.kvkkAccepted ? new Date() : null]  // bcrypt hash'i salt içeriyor, ayrı sütun boş
            );

            // Doğrulama kodu gönder — mail hatası kaydı engellemesin
            let emailVerificationPending = false;
            try {
                await sendVerificationCode(u, userEmail);
                emailVerificationPending = true;
            } catch (e) {
                console.error('Doğrulama maili gönderilemedi:', e.message);
            }

            const tok = crypto.randomBytes(32).toString('hex');
            await query(
                'INSERT INTO sessions (token, username, display_name, expires_at) VALUES ($1, $2, $3, $4)',
                [hashToken(tok), u, displayName, expiresAt()]
            );
            return res.json({
                ok: true, token: tok, displayName, dataKey,
                emailVerificationPending,
                emailMasked: userEmail ? maskEmail(userEmail) : null
            });
        }

        /* ---- GİRİŞ YAP ---- */
        if (action === 'login') {
            // Hesap bazlı kilit tek hesabı korur; bu limit aynı IP'den çok
            // sayıda farklı hesaba parola spreylemeyi engeller
            if (!(await checkRateLimit('login_ip:' + getClientIp(req), 100)))
                return res.status(429).json({ error: 'AUTH_RATE_LIMITED' });
            if (!username || !password)
                return res.status(400).json({ error: 'AUTH_FIELDS_REQUIRED' });
            const u = username.trim().toLowerCase();

            await ensureAuthColumns();
            const rows = await query('SELECT * FROM users WHERE username = $1', [u]);
            if (!rows.length)
                return res.status(401).json({ error: 'AUTH_INVALID_CREDENTIALS' });

            const user = rows[0];
            if (user.lock_until && new Date(user.lock_until) > new Date())
                return res.status(429).json({ error: 'AUTH_TOO_MANY_ATTEMPTS' });

            // bcrypt öncesi SHA-256 hesaplar 2026-07-15'te bırakıldı; kalan
            // kayıtlar e-posta ile şifre sıfırlayarak bcrypt'e geçer.
            const attempt = await claimLoginAttempt(u);
            if (attempt === null)
                return res.status(429).json({ error: 'AUTH_TOO_MANY_ATTEMPTS' });

            const valid = user.hash.startsWith('$2')
                && await bcrypt.compare(password, user.hash);

            if (!valid) {
                if (attempt >= LOGIN_MAX_FAILS) {
                    await lockLogin(u);
                    return res.status(429).json({ error: 'AUTH_TOO_MANY_ATTEMPTS' });
                }
                return res.status(401).json({ error: 'AUTH_INVALID_CREDENTIALS' });
            }

            await query('UPDATE users SET failed_logins = 0, lock_until = NULL WHERE username = $1', [u]);

            const tok = crypto.randomBytes(32).toString('hex');
            const dataKey = await unwrapDataKey(u, user.data_key);
            await query(
                'INSERT INTO sessions (token, username, display_name, expires_at) VALUES ($1, $2, $3, $4)',
                [hashToken(tok), u, user.display_name, expiresAt()]
            );
            return res.json({
                ok: true, token: tok, displayName: user.display_name, dataKey,
                hasEmail: !!user.email, email: user.email || '',
                emailVerified: !!user.email_verified
            });
        }

        /* ---- SIFIRLAMA KODU GÖNDER (kullanıcı adı veya e-posta) ---- */
        if (action === 'request_reset') {
            // IP basina: tek bir hesaba deneme sinirinin (reset_expires) yani
            // sira, farkli birçok hesaba e-posta spraylemeyi de engelle
            if (!(await checkRateLimit('reset_ip:' + getClientIp(req), 10)))
                return res.status(429).json({ error: 'AUTH_RATE_LIMITED' });
            const ident = identifier || username;
            if (!ident) return res.status(400).json({ error: 'AUTH_FIELDS_REQUIRED' });
            await ensureAuthColumns();
            const user = await findUserByIdentifier(ident);
            // Hesabın varlığı / e-posta durumu dışarıdan anlaşılamasın.
            if (!user || !user.email) return res.json(genericResetResponse());

            // 60 sn içinde tekrar istenmesin
            if (user.reset_expires && new Date(user.reset_expires).getTime() - Date.now() > 14 * 60 * 1000)
                return res.json(genericResetResponse());
            // Hesap başına günde en fazla RESET_CODES_PER_DAY kod: her yeni kod 5 deneme
            // hakkını sıfırladığı için sınırsız kod, çok IP'yle kodu tahmin etmeye izin verirdi.
            // Yanıt aynı kalır, hesabın varlığı anlaşılmaz.
            if (!(await checkRateLimit('reset_user:' + user.username, RESET_CODES_PER_DAY, { daily: true })))
                return res.json(genericResetResponse());

            const code = generateSixDigitCode();
            const codeHash = await bcrypt.hash(code, 8);
            await query(
                `UPDATE users SET reset_hash = $1, reset_expires = now() + interval '15 minutes', reset_attempts = 0 WHERE username = $2`,
                [codeHash, user.username]
            );
            try {
                await sendMail(user.email, 'YıldızCan şifre sıfırlama kodu', resetCodeEmailHtml(code));
            } catch (e) {
                // Mail gitmediyse kaydı geri al, yoksa 60 sn'lik tekrar isteme kilidi
                // hiç gönderilmemiş bir kod yüzünden kullanıcıyı dışarıda bırakır.
                await query(
                    `UPDATE users SET reset_hash = NULL, reset_expires = NULL WHERE username = $1`,
                    [user.username]
                );
                console.error('Sıfırlama maili gönderilemedi:', e.message);
            }
            return res.json(genericResetResponse());
        }

        /* ---- ŞİFRE SIFIRLA (e-posta koduyla) ---- */
        if (action === 'reset_with_email_code') {
            const { code, newPassword } = req.body || {};
            const ident = identifier || username;
            if (!(await checkRateLimit('reset_code_ip:' + getClientIp(req), 30)))
                return res.status(429).json({ error: 'AUTH_RATE_LIMITED' });
            if (!ident || !code || !newPassword)
                return res.status(400).json({ error: 'AUTH_FIELDS_REQUIRED' });
            if (newPassword.length < 8)
                return res.status(400).json({ error: 'AUTH_PASSWORD_TOO_SHORT' });
            await ensureAuthColumns();
            const user = await findUserByIdentifier(ident);
            if (!user || !user.reset_hash || !user.reset_expires || new Date(user.reset_expires) < new Date())
                return res.status(401).json({ error: 'AUTH_RESET_CODE_INVALID' });

            // Deneme hakkı bcrypt'ten ÖNCE tek sorguda alınır: oku-karşılaştır-artır
            // sırasında paralel istekler aynı sayacı görüp 5 sınırını aşamasın.
            const claim = await claimCodeAttempt('reset', user.username);
            if (!claim) return res.status(429).json({ error: 'AUTH_RESET_CODE_INVALID' });

            const valid = await bcrypt.compare(String(code).trim(), claim.hash);
            if (!valid) return res.status(401).json({ error: 'AUTH_RESET_CODE_INVALID' });
            if (await isPasswordPwned(newPassword))
                return res.status(400).json({ error: 'AUTH_PASSWORD_PWNED' });

            const newHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
            await query(
                `UPDATE users SET hash = $1, salt = $2, reset_hash = NULL, reset_expires = NULL, reset_attempts = 0,
                 failed_logins = 0, lock_until = NULL, email_verified = true WHERE username = $3`,
                [newHash, '', user.username]
            );
            await query('DELETE FROM sessions WHERE username = $1', [user.username]);

            const tok = crypto.randomBytes(32).toString('hex');
            const dataKey = await unwrapDataKey(user.username, user.data_key);
            await query(
                'INSERT INTO sessions (token, username, display_name, expires_at) VALUES ($1, $2, $3, $4)',
                [hashToken(tok), user.username, user.display_name, expiresAt()]
            );
            return res.json({ ok: true, token: tok, displayName: user.display_name, username: user.username, dataKey });
        }

        /* ---- E-POSTA EKLE/GÜNCELLE (oturumlu) ---- */
        if (action === 'set_email') {
            if (!token) return res.status(400).json({ error: 'Token gerekli' });
            const userEmail = email && String(email).trim().toLowerCase();
            if (!isValidEmail(userEmail))
                return res.status(400).json({ error: 'AUTH_EMAIL_INVALID' });
            const rows = await sessionRows(token);
            if (!rows.length) return res.status(401).json({ error: 'Geçersiz oturum' });
            // Bu action herhangi bir e-postaya sahiplik dogrulamasi olmadan
            // dogrulama maili gonderiyor - sinirsiz cagriya izin verilirse
            // herhangi bir hedef adres bombalanabilir
            if (!(await checkRateLimit('set_email:' + rows[0].username, 5)))
                return res.status(429).json({ error: 'AUTH_RATE_LIMITED' });
            await ensureAuthColumns();
            if (await emailInUse(userEmail, rows[0].username))
                return res.status(409).json({ error: 'AUTH_EMAIL_TAKEN' });
            await query('UPDATE users SET email = $1, email_verified = false WHERE username = $2', [userEmail, rows[0].username]);
            let verificationSent = false;
            try {
                await sendVerificationCode(rows[0].username, userEmail);
                verificationSent = true;
            } catch (e) {
                console.error('Doğrulama maili gönderilemedi:', e.message);
            }
            return res.json({ ok: true, emailMasked: maskEmail(userEmail), verificationSent });
        }

        /* ---- E-POSTA DOĞRULAMA KODU TEKRAR GÖNDER (oturumlu) ---- */
        if (action === 'send_email_verification') {
            if (!token) return res.status(400).json({ error: 'Token gerekli' });
            const rows = await sessionRows(token);
            if (!rows.length) return res.status(401).json({ error: 'Geçersiz oturum' });
            await ensureAuthColumns();
            const users = await query('SELECT * FROM users WHERE username = $1', [rows[0].username]);
            const user = users[0];
            if (!user || !user.email) return res.status(400).json({ error: 'AUTH_NO_EMAIL' });
            if (user.verify_expires && new Date(user.verify_expires).getTime() - Date.now() > 14 * 60 * 1000)
                return res.status(429).json({ error: 'AUTH_RESET_TOO_SOON' });
            if (!(await checkRateLimit('verify_user:' + user.username, VERIFY_CODES_PER_DAY, { daily: true })))
                return res.status(429).json({ error: 'AUTH_RATE_LIMITED' });
            try {
                await sendVerificationCode(user.username, user.email);
            } catch (e) {
                // Genel SERVER_ERROR yerine ne olduğunu söyle: kullanıcı boşuna
                // gelen kutusunu beklemesin.
                console.error('Doğrulama maili gönderilemedi:', e.message);
                return res.status(502).json({ error: 'AUTH_MAIL_FAILED' });
            }
            return res.json({ ok: true, emailMasked: maskEmail(user.email) });
        }

        /* ---- E-POSTA DOĞRULA (oturumlu, kodla) ---- */
        if (action === 'verify_email') {
            const { code } = req.body || {};
            if (!token || !code) return res.status(400).json({ error: 'AUTH_FIELDS_REQUIRED' });
            const rows = await sessionRows(token);
            if (!rows.length) return res.status(401).json({ error: 'Geçersiz oturum' });
            await ensureAuthColumns();
            const users = await query('SELECT * FROM users WHERE username = $1', [rows[0].username]);
            const user = users[0];
            if (!user || !user.verify_hash || !user.verify_expires || new Date(user.verify_expires) < new Date())
                return res.status(401).json({ error: 'AUTH_VERIFY_CODE_INVALID' });

            const claim = await claimCodeAttempt('verify', user.username);
            if (!claim) return res.status(429).json({ error: 'AUTH_VERIFY_CODE_INVALID' });

            const valid = await bcrypt.compare(String(code).trim(), claim.hash);
            if (!valid) return res.status(401).json({ error: 'AUTH_VERIFY_CODE_INVALID' });
            await query(
                'UPDATE users SET email_verified = true, verify_hash = NULL, verify_expires = NULL, verify_attempts = 0 WHERE username = $1',
                [user.username]
            );
            return res.json({ ok: true, email: user.email || '' });
        }

        /* ---- OTURUM DOĞRULA ---- */
        if (action === 'verify') {
            const stored = await resolveToken(token);
            if (!stored) return res.json({ valid: false });
            const rows = await query(
                `SELECT s.username, s.display_name, u.email, u.email_verified
                 FROM sessions s
                 JOIN users u ON u.username = s.username
                 WHERE s.token = $1 AND s.expires_at > now()`,
                [stored]
            );
            if (!rows.length) return res.json({ valid: false });
            await query('UPDATE sessions SET expires_at = $1 WHERE token = $2', [expiresAt(), stored]);
            const dataKey = await ensureDataKey(rows[0].username);
            return res.json({
                valid: true,
                username: rows[0].username,
                displayName: rows[0].display_name,
                dataKey,
                hasEmail: !!rows[0].email,
                email: rows[0].email || '',
                emailVerified: !!rows[0].email_verified
            });
        }

        /* ---- MİSAFİR BAŞLAT (cihaz başına kalıcı deneme hakkı) ---- */
        // Okul laboratuvarında bütün bilgisayarlar tek IP'yi paylaşır; 20 sınırı
        // bir sınıfın son öğrencilerini sunucusuz demo moduna düşürüyordu.
        if (action === 'guest_start') {
            if (!(await checkRateLimit('guest_start_ip:' + getClientIp(req), 100)))
                return res.status(429).json({ error: 'AUTH_RATE_LIMITED' });
            const rawId = String(req.body?.deviceId || '').trim();
            if (rawId.length < 8 || rawId.length > 128)
                return res.status(400).json({ error: 'AUTH_FIELDS_REQUIRED' });
            await ensureGuestTable();
            const deviceHash = hashDeviceId(rawId);
            const tok = 'guest_' + crypto.randomBytes(32).toString('hex');
            const rows = await query(
                `INSERT INTO guest_devices (device_hash, token_hash, token_expires)
                 VALUES ($1, $2, now() + interval '7 days')
                 ON CONFLICT (device_hash) DO UPDATE
                 SET token_hash = $2, token_expires = now() + interval '7 days', last_seen = now()
                 RETURNING therapy_used, obj_used`,
                [deviceHash, hashToken(tok)]
            );
            return res.json({
                ok: true, token: tok,
                used: { therapy: !!rows[0].therapy_used, obj: !!rows[0].obj_used }
            });
        }

        /* ---- MİSAFİR HAK KULLANIMI ---- */
        if (action === 'guest_use') {
            const g = await guestByToken(token);
            if (!g) return res.status(401).json({ error: 'Geçersiz oturum' });
            const { kind } = req.body || {};
            if (kind === 'profile') {
                await ensureGuestTable();
                await query(
                    `UPDATE guest_devices SET profile_at = COALESCE(profile_at, now()), last_seen = now() WHERE device_hash = $1`,
                    [g.device_hash]
                );
                return res.json({ ok: true });
            }
            const column = kind === 'therapy' ? 'therapy_used' : (kind === 'obj' ? 'obj_used' : null);
            if (!column) return res.status(400).json({ error: 'Geçersiz istek' });
            await query(
                `UPDATE guest_devices SET ${column} = true, last_seen = now() WHERE device_hash = $1`,
                [g.device_hash]
            );
            return res.json({ ok: true });
        }

        /* ---- ÇIKIŞ ---- */
        if (action === 'logout') {
            if (token) await query('DELETE FROM sessions WHERE token = $1 OR token = $2', [hashToken(token), token]);
            return res.json({ ok: true });
        }

        /* ---- HESAP SİL ---- */
        if (action === 'delete') {
            if (!token) return res.status(400).json({ error: 'Token gerekli' });
            const rows = await sessionRows(token);
            if (!rows.length) return res.status(401).json({ error: 'Geçersiz oturum' });
            const { username: uname } = rows[0];
            if (isReservedUsername(uname)) return res.status(403).json({ error: 'AUTH_RESERVED_USERNAME' });
            // KVKK silme hakkı: hesapla birlikte tüm LMS verileri de gitmeli.
            // split_part kullanılıyor çünkü LIKE'ta '_' joker karakter ve
            // kullanıcı adları '_' içerebiliyor.
            await query("DELETE FROM app_data WHERE split_part(user_key, ':', 1) = $1", [uname]);
            // AI cevap denetim kaydı kullanıcı adıyla tutulur; 30 günü beklemeden silinir.
            // Tablo henüz oluşmamışsa (hiç sohbet yapılmamış) hata yok sayılır.
            await query('DELETE FROM ai_replies WHERE actor = $1', [uname]).catch(() => {});
            await query('DELETE FROM sessions WHERE username = $1', [uname]);
            await query('DELETE FROM users WHERE username = $1', [uname]);
            return res.json({ ok: true });
        }

        return res.status(400).json({ error: 'Geçersiz action' });

    } catch (err) {
        console.error('Auth error:', err);
        return res.status(500).json({ error: 'SERVER_ERROR' });
    }
}
