<?php
// =============================================================================
// db.php — Secure PDO Database Connection Handler
// =============================================================================
// Place this file in: htdocs/PayloadForge/db.php
// This file is included by other backend scripts and NEVER called directly.
// =============================================================================

// Prevent direct access to this file
if (basename(__FILE__) === basename($_SERVER['SCRIPT_FILENAME'] ?? '')) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

// ── Database Credentials ─────────────────────────────────────────────────────
// Change these to match your XAMPP / local MySQL configuration.
define('DB_HOST', '127.0.0.1');
define('DB_PORT', '3306');
define('DB_NAME', 'payloadforge_db');
define('DB_USER', 'root');          // Default XAMPP username
define('DB_PASS', '');              // Default XAMPP password (blank)
define('DB_CHARSET', 'utf8mb4');

/**
 * Returns a singleton PDO connection instance.
 * Throws a PDOException on connection failure (caught by callers).
 *
 * @return PDO
 */
function getDB(): PDO
{
    static $pdo = null;

    if ($pdo === null) {
        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=%s',
            DB_HOST,
            DB_PORT,
            DB_NAME,
            DB_CHARSET
        );

        $options = [
            // Throw exceptions on errors instead of silent failures
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            // Return rows as associative arrays by default
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            // Use real prepared statements (not emulated)
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    }

    return $pdo;
}
