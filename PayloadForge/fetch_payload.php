<?php
// =============================================================================
// fetch_payload.php — Retrieve a Saved Payload by Hash
// =============================================================================
// Endpoint : GET /PayloadForge/fetch_payload.php?hash=aB3xZ9
// Response : JSON  { "success": true, "data_type": "...", "payload_content": "..." }
//          : JSON  { "success": false, "error": "..." }
// =============================================================================

declare(strict_types=1);

require_once __DIR__ . '/db.php';

// ── CORS & Response Headers ───────────────────────────────────────────────────
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle pre-flight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ── Method Guard ──────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method Not Allowed. Use GET.']);
    exit;
}

// ── Input Validation ──────────────────────────────────────────────────────────
$hash = trim((string)($_GET['hash'] ?? ''));

// Hash must be exactly 6 alphanumeric characters
if ($hash === '' || !preg_match('/^[a-zA-Z0-9]{6}$/', $hash)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid or missing hash parameter.']);
    exit;
}

// ── Database Query ────────────────────────────────────────────────────────────
try {
    $pdo = getDB();

    $stmt = $pdo->prepare(
        'SELECT data_type, payload_content, created_at
         FROM generated_payloads
         WHERE hash = :hash
         LIMIT 1'
    );
    $stmt->execute([':hash' => $hash]);
    $row = $stmt->fetch();

    if (!$row) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error'   => 'Payload not found. It may have expired (48-hour TTL) or the link is invalid.',
        ]);
        exit;
    }

    echo json_encode([
        'success'         => true,
        'hash'            => $hash,
        'data_type'       => $row['data_type'],
        'payload_content' => $row['payload_content'],
        'created_at'      => $row['created_at'],
    ]);

} catch (PDOException $e) {
    error_log('[PayloadForge][DB Error] ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error. Check server logs.']);
}
