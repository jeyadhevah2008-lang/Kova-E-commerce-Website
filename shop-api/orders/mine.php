<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');

$pdo = getDbConnection();
$user = requireAuth($pdo);

$orderStmt = $pdo->prepare(
    'SELECT id, user_id, total, status, name, phone, address, created_at
     FROM orders
     WHERE user_id = :user_id
     ORDER BY created_at DESC, id DESC'
);
$orderStmt->execute([':user_id' => (int) $user['id']]);
$orders = $orderStmt->fetchAll();

if (empty($orders)) {
    jsonResponse(['orders' => []]);
}

$orderIds = array_map(static fn (array $o): int => (int) $o['id'], $orders);
$placeholders = implode(',', array_fill(0, count($orderIds), '?'));

$itemStmt = $pdo->prepare(
    "SELECT oi.order_id, oi.product_id, oi.qty, oi.price, p.name AS product_name, p.image
     FROM order_items oi
     LEFT JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id IN ({$placeholders})
     ORDER BY oi.id ASC"
);
$itemStmt->execute($orderIds);

$itemsByOrder = [];
foreach ($itemStmt->fetchAll() as $row) {
    $oid = (int) $row['order_id'];
    $itemsByOrder[$oid][] = [
        'product_id' => (int) $row['product_id'],
        'product_name' => $row['product_name'] ?? 'Removed product',
        'qty' => (int) $row['qty'],
        'price' => (float) $row['price'],
        'image_url' => buildImageUrl($row['image']),
    ];
}

$result = array_map(static function (array $order) use ($itemsByOrder): array {
    $oid = (int) $order['id'];
    $items = $itemsByOrder[$oid] ?? [];
    return [
        'id' => $oid,
        'total' => (float) $order['total'],
        'status' => $order['status'],
        'name' => $order['name'],
        'phone' => $order['phone'],
        'address' => $order['address'],
        'created_at' => $order['created_at'],
        'item_count' => array_sum(array_column($items, 'qty')),
        'items' => $items,
    ];
}, $orders);

jsonResponse(['orders' => $result]);
