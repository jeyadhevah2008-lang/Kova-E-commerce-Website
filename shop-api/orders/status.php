<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');

$pdo = getDbConnection();
requireAdmin($pdo);

$data = getJsonBody();
$orderIdRaw = $data['id'] ?? ($data['order_id'] ?? '');
$status = trim((string) ($data['status'] ?? ''));

$allowedStatuses = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];

if (!is_numeric($orderIdRaw) || (int) $orderIdRaw <= 0) {
    jsonResponse(['error' => 'A valid order ID is required.'], 422);
}
$orderId = (int) $orderIdRaw;

if (!in_array($status, $allowedStatuses, true)) {
    jsonResponse(['error' => 'Invalid status. Allowed: Pending, Shipped, Delivered, Cancelled.'], 422);
}

$checkStmt = $pdo->prepare('SELECT id FROM orders WHERE id = :id LIMIT 1');
$checkStmt->execute([':id' => $orderId]);
if (!$checkStmt->fetch()) {
    jsonResponse(['error' => 'Order not found.'], 404);
}

$updateStmt = $pdo->prepare('UPDATE orders SET status = :status WHERE id = :id');
$updateStmt->execute([
    ':status' => $status,
    ':id' => $orderId,
]);

jsonResponse([
    'message' => 'Order status updated.',
    'order' => [
        'id' => $orderId,
        'status' => $status,
    ],
]);
