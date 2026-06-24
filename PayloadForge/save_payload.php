<?php
// =============================================================================
// save_payload.php — Save a Payload Suite and Return a Shareable Link
// =============================================================================
// Endpoint : POST /PayloadForge/save_payload.php
// Body     : JSON  { "data_type": "strings", "payload_content": "..." }
// Response : JSON  { "success": true, "hash": "aB3xZ9", "url": "..." }
// =============================================================================

declare(strict_types=1);

require_once __DIR__ . '/db.php';

// ── CORS Headers ─────────────────────────────────────────────────────────────
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle pre-flight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ── Method Guard ──────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method Not Allowed. Use POST.']);
    exit;
}

// ── Rate Limiting ─────────────────────────────────────────────────────────────
// Allow a maximum of 5 save requests per IP per 60-second window.
const RATE_LIMIT_MAX      = 5;
const RATE_LIMIT_WINDOW   = 60; // seconds

/**
 * Returns the real client IP, accounting for common proxy headers.
 */
function getClientIP(): string
{
    $headers = [
        'HTTP_CF_CONNECTING_IP',  // Cloudflare
        'HTTP_X_FORWARDED_FOR',   // Load balancers / proxies
        'HTTP_X_REAL_IP',
        'REMOTE_ADDR',
    ];

    foreach ($headers as $header) {
        if (!empty($_SERVER[$header])) {
            // X-Forwarded-For may contain a comma-separated list; take the first
            $ip = trim(explode(',', $_SERVER[$header])[0]);
            if (filter_var($ip, FILTER_VALIDATE_IP)) {
                return $ip;
            }
        }
    }

    return '0.0.0.0';
}

function checkRateLimit(PDO $pdo, string $ip): bool
{
    // Purge stale rate-limit records older than the window first
    $purge = $pdo->prepare(
        'DELETE FROM rate_limits WHERE request_time < DATE_SUB(NOW(), INTERVAL :window SECOND)'
    );
    $purge->execute([':window' => RATE_LIMIT_WINDOW]);

    // Count recent requests from this IP within the window
    $count = $pdo->prepare(
        'SELECT COUNT(*) FROM rate_limits
         WHERE ip_address = :ip
           AND request_time >= DATE_SUB(NOW(), INTERVAL :window SECOND)'
    );
    $count->execute([':ip' => $ip, ':window' => RATE_LIMIT_WINDOW]);

    return (int) $count->fetchColumn() < RATE_LIMIT_MAX;
}

function recordRequest(PDO $pdo, string $ip): void
{
    $stmt = $pdo->prepare(
        'INSERT INTO rate_limits (ip_address) VALUES (:ip)'
    );
    $stmt->execute([':ip' => $ip]);
}

// ── Input Parsing ─────────────────────────────────────────────────────────────
$rawBody = file_get_contents('php://input');
$input   = json_decode($rawBody, true);

if (json_last_error() !== JSON_ERROR_NONE || !is_array($input)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid JSON body.']);
    exit;
}

$dataType      = trim((string)($input['data_type']      ?? ''));
$payloadContent = trim((string)($input['payload_content'] ?? ''));

if ($dataType === '' || $payloadContent === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Fields data_type and payload_content are required.']);
    exit;
}

// Sanitise data_type to only allowed slugs
$allowedTypes = ['strings', 'numbers', 'files', 'custom'];
$dataType = in_array(strtolower($dataType), $allowedTypes, true) ? strtolower($dataType) : 'custom';

// ── Database Operations ───────────────────────────────────────────────────────
try {
    $pdo = getDB();
    $ip  = getClientIP();

    // Enforce rate limit
    if (!checkRateLimit($pdo, $ip)) {
        http_response_code(429);
        echo json_encode([
            'success' => false,
            'error'   => 'Rate limit exceeded. Maximum 5 saves per minute. Please wait and try again.',
        ]);
        exit;
    }

    // Generate a unique 6-character alphanumeric hash
    $hash = '';
    $chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    $maxAttempts = 10;
    for ($attempt = 0; $attempt < $maxAttempts; $attempt++) {
        $candidate = '';
        for ($i = 0; $i < 6; $i++) {
            $candidate .= $chars[random_int(0, strlen($chars) - 1)];
        }

        // Ensure uniqueness in the database
        $check = $pdo->prepare('SELECT id FROM generated_payloads WHERE hash = :hash');
        $check->execute([':hash' => $candidate]);
        if (!$check->fetch()) {
            $hash = $candidate;
            break;
        }
    }

    if ($hash === '') {
        throw new RuntimeException('Failed to generate a unique hash. Please try again.');
    }

    // Insert the payload record
    $insert = $pdo->prepare(
        'INSERT INTO generated_payloads (hash, data_type, payload_content)
         VALUES (:hash, :data_type, :payload_content)'
    );
    $insert->execute([
        ':hash'            => $hash,
        ':data_type'       => $dataType,
        ':payload_content' => $payloadContent,
    ]);

    // Record this request for rate-limiting
    recordRequest($pdo, $ip);

    // Build the shareable URL dynamically
    $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host     = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $path     = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\');
    $shareUrl = "{$protocol}://{$host}{$path}/index.php?hash={$hash}";

    echo json_encode([
        'success' => true,
        'hash'    => $hash,
        'url'     => $shareUrl,
    ]);

} catch (PDOException $e) {
    // Log internally — never expose raw DB errors to the client
    error_log('[PayloadForge][DB Error] ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error. Check server logs.']);
} catch (RuntimeException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
