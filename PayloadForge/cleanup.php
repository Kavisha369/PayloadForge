<?php
// =============================================================================
// cleanup.php — Maintenance Script: Remove Expired Payloads (> 48 hours)
// =============================================================================
// USAGE:
//   • Browser : http://localhost/PayloadForge/cleanup.php
//   • CLI     : php cleanup.php
//   • CRON    : 0 * * * * php /path/to/htdocs/PayloadForge/cleanup.php >> /dev/null
// =============================================================================

declare(strict_types=1);

require_once __DIR__ . '/db.php';

// Determine if running from CLI or browser
$isCli = PHP_SAPI === 'cli';

if (!$isCli) {
    header('Content-Type: application/json; charset=utf-8');
}

// ── Optional: Protect browser access with a secret token ─────────────────────
// Uncomment and set CLEANUP_TOKEN in db.php or here to restrict access.
// define('CLEANUP_TOKEN', 'change-me-to-a-secret-value');
// if (!$isCli && ($_GET['token'] ?? '') !== CLEANUP_TOKEN) {
//     http_response_code(403);
//     echo json_encode(['success' => false, 'error' => 'Forbidden.']);
//     exit;
// }

const PAYLOAD_TTL_HOURS = 48;

try {
    $pdo = getDB();

    // ── Delete expired payload records ────────────────────────────────────────
    $deletePayloads = $pdo->prepare(
        'DELETE FROM generated_payloads
         WHERE created_at < DATE_SUB(NOW(), INTERVAL :hours HOUR)'
    );
    $deletePayloads->execute([':hours' => PAYLOAD_TTL_HOURS]);
    $deletedPayloads = $deletePayloads->rowCount();

    // ── Delete stale rate-limit records older than 24 hours ───────────────────
    $deleteRateLimits = $pdo->prepare(
        'DELETE FROM rate_limits
         WHERE request_time < DATE_SUB(NOW(), INTERVAL 24 HOUR)'
    );
    $deleteRateLimits->execute();
    $deletedRateLimits = $deleteRateLimits->rowCount();

    $result = [
        'success'               => true,
        'executed_at'           => date('Y-m-d H:i:s'),
        'deleted_payloads'      => $deletedPayloads,
        'deleted_rate_limits'   => $deletedRateLimits,
        'message'               => "Cleanup complete. Removed {$deletedPayloads} expired payload(s) and {$deletedRateLimits} stale rate-limit record(s).",
    ];

    if ($isCli) {
        echo $result['message'] . PHP_EOL;
    } else {
        echo json_encode($result, JSON_PRETTY_PRINT);
    }

} catch (PDOException $e) {
    error_log('[PayloadForge][Cleanup Error] ' . $e->getMessage());

    $errResult = ['success' => false, 'error' => 'Database error during cleanup. Check server logs.'];

    if ($isCli) {
        fwrite(STDERR, 'Cleanup failed: ' . $e->getMessage() . PHP_EOL);
        exit(1);
    } else {
        http_response_code(500);
        echo json_encode($errResult);
    }
}
