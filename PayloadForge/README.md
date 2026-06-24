# PayloadForge — Setup & Installation Guide

> **EdgeCaseIO.com** · QA Payload Generation Utility  
> Stack: XAMPP · Apache · MySQL · PHP 8+ · Vanilla JS

---

## 📁 File Structure

```
htdocs/
└── PayloadForge/
    ├── index.html          ← Main frontend application
    ├── db.php              ← PDO database connection (never access directly)
    ├── save_payload.php    ← POST endpoint: save payload + get share link
    ├── fetch_payload.php   ← GET  endpoint: retrieve payload by hash
    ├── cleanup.php         ← Maintenance: purge records older than 48h
    ├── schema.sql          ← Database migration script
    ├── .htaccess           ← Apache security rules
    └── README.md           ← This file
```

---

## 🚀 Quick Setup

### Step 1 — Copy Files to XAMPP
Copy the entire `PayloadForge/` folder to your XAMPP htdocs directory:

```
C:\xampp\htdocs\PayloadForge\
```

### Step 2 — Start XAMPP Services
Open the **XAMPP Control Panel** and start:
- ✅ **Apache**
- ✅ **MySQL**

### Step 3 — Run the Database Migration
1. Open your browser and go to: `http://localhost/phpmyadmin`
2. Click the **SQL** tab at the top navigation bar
3. Open the file `schema.sql` from this folder, copy its entire contents
4. Paste into the phpMyAdmin SQL editor
5. Click **Go** ▶

This will create the `payloadforge_db` database and all required tables.

### Step 4 — Configure Database Credentials
Open `db.php` and update these constants if needed:

```php
define('DB_HOST', '127.0.0.1'); // usually unchanged for XAMPP
define('DB_USER', 'root');      // default XAMPP user
define('DB_PASS', '');          // default XAMPP password (blank)
```

### Step 5 — Launch the App
Open: `http://localhost/PayloadForge/index.html`

---

## 🔌 API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `save_payload.php` | `POST` | Save payload suite, returns `{ hash, url }` |
| `fetch_payload.php?hash=XXXXXX` | `GET` | Retrieve payload by 6-char hash |
| `cleanup.php` | `GET` / CLI | Delete records older than 48 hours |

### Rate Limiting
- `save_payload.php` enforces **5 requests per minute per IP**
- Excess requests receive HTTP `429 Too Many Requests`

---

## 🧹 Scheduled Cleanup

Run `cleanup.php` periodically to remove expired payloads:

**Browser**: `http://localhost/PayloadForge/cleanup.php`

**CLI** (from XAMPP shell):
```bash
php C:\xampp\htdocs\PayloadForge\cleanup.php
```

**Windows Task Scheduler** (recommended):
- Action: `C:\xampp\php\php.exe C:\xampp\htdocs\PayloadForge\cleanup.php`
- Schedule: Every 6 hours

---

## 🛡️ Security Notes

- `db.php` is blocked from direct browser access via `.htaccess`
- `schema.sql` is blocked from browser access via `.htaccess`
- All database queries use **PDO prepared statements** — no raw SQL interpolation
- The `data_type` field is validated against an allowlist of values
- Hash parameters are validated with a strict regex before any DB query
- Rate limiting is enforced at the application level per IP

---

## 🎯 Payload Categories

### Strings / Injections
| Type | Examples |
|---|---|
| SQL Injection (Classic) | `' OR '1'='1`, `admin'--` |
| SQL Injection (Advanced) | UNION, SLEEP(), xp_cmdshell |
| XSS Basic | `<script>alert(1)</script>`, `onerror` handlers |
| XSS Bypasses | Encoded, obfuscated, mixed-case |
| Command Injection | `;`, `&&`, `\|`, backtick execution |
| Long Strings | 10K–22.5K character buffers |
| Whitespace & Invisible | Zero-width, BOM, non-breaking spaces |
| Special Characters | Null bytes, quotes, path separators |
| Path Traversal | `../../../etc/passwd` variants |

### Numbers / Boundaries
| Type | Examples |
|---|---|
| Integer Limits | INT32/64 min, max, +1, -1 |
| Extreme Floats | NaN, Infinity, 1.7e+308 |
| Negative Inputs | -0, -1, -2147483648 |
| Zero Boundaries | 0, -0, 0.0, 1/0 |
| Hex/Octal/Binary | 0xFF, 0o777, 0b11111111 |

### Files / Payloads
| Type | Examples |
|---|---|
| Size Violations | 1 byte over 2MB/5MB/10MB/50MB |
| Missing Extensions | No ext, `.php.jpg`, null-byte bypass |
| MIME Mismatches | Content-Type spoofing |
| Archive Edge Cases | ZIP bombs, path traversal in TAR |

---

## 📦 Dependencies (CDN — no npm required)

- **Google Fonts**: Inter + JetBrains Mono
- **Prism.js v1.29**: Syntax highlighting (Okaidia dark theme)

All dependencies load from CDN; no build step required.

---

## 💡 Tips

- **Offline use**: The payload generation is **100% client-side JavaScript** — works without a database. Only "Save/Share Link" requires the backend.
- **Sharing**: Click "Save / Share Link" → copy the generated URL → send to a colleague. Links expire in 48 hours.
- **Custom payloads**: You can extend `PAYLOAD_LIBRARY` in `index.html` to add your own payload categories.
