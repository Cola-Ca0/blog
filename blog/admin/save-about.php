<?php
/**
 * Admin: Save about-content.json
 * Only accessible by logged-in admin users
 */
require __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/json-store.php';

if (!$isAdmin) { http_response_code(403); echo json_encode(['error' => 'Forbidden']); exit; }

// 宪法 3.1: 写操作只认 POST (2026-12-03 审计修复：此前非 POST 也能触发落盘)
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); echo json_encode(['error' => 'Method Not Allowed']); exit;
}

// CSRF check
if (!hash_equals($_SESSION['csrf_token'] ?? '', $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) {
    http_response_code(403); echo json_encode(['error' => 'Invalid CSRF token']); exit;
}

$input = file_get_contents('php://input');
$data = json_decode($input, true);
if (!is_array($data)) { http_response_code(400); echo json_encode(['error' => 'Invalid JSON']); exit; }

$targetFile = __DIR__ . '/../about-content.json';
// 2026-12-03 审计: 原子写 —— 与 save-skills 并发时不再互相覆盖
$result = jsonUpdate($targetFile, function (array &$current) use ($data) { return $data; });

if ($result === false) { http_response_code(500); echo json_encode(['error' => 'Write failed']); exit; }

echo json_encode(['ok' => true, 'bytes' => (int)@filesize($targetFile)]);
