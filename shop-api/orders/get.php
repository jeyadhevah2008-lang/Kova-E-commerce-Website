<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');

$pdo = getDbConnection();
$user = requireAuth($pdo);

$idRaw = $_GET['id'] ?? '';
if (!ctype_digit((string) $idRaw) || (int) $idRaw <= 0) {
    jsonResponse(['error' => 'A valid order ID is required.'], 400);
}
$orderId = (int) $idRaw;

$orderStmt = $pdo->prepare(
    'SELECT o.id, o.user_id, u.name AS customer_name, u.email AS customer_email,
            o.total, o.status, o.name, o.phone, o.address, o.created_at
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     WHERE o.id = :id
     LIMIT 1'
);
$orderStmt->execute([':id' => $orderId]);
$order = $orderStmt->fetch();

if (!$order) {
    jsonResponse(['error' => 'Order not found.'], 404);
}

// Users can only view their own orders; admins can view any order
if (($user['role'] ?? '') !== 'admin' && (int) $order['user_id'] !== (int) $user['id']) {
    jsonResponse(['error' => 'Forbidden. You do not have access to this order.'], 403);
}

$itemStmt = $pdo->prepare(
    'SELECT oi.id, oi.product_id, oi.qty, oi.price, p.name AS product_name, p.image
     FROM order_items oi
     LEFT JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = :order_id
     ORDER BY oi.id ASC'
);
$itemStmt->execute([':order_id' => $orderId]);

$items = array_map(static function (array $row): array {
    return [
        'id' => (int) $row['id'],
        'product_id' => (int) $row['product_id'],
        'product_name' => $row['product_name'] ?? 'Removed product',
        'qty' => (int) $row['qty'],
        'price' => (float) $row['price'],
        'subtotal' => round((float) $row['price'] * (int) $row['qty'], 2),
        'image_url' => buildImageUrl($row['image']),
    ];
}, $itemStmt->fetchAll());

jsonResponse([
    'order' => [
        'id' => (int) $order['id'],
        'user_id' => (int) $order['user_id'],
        'customer_name' => $order['customer_name'],
        'customer_email' => $order['customer_email'],
        'total' => (float) $order['total'],
        'status' => $order['status'],
        'name' => $order['name'],
        'phone' => $order['phone'],
        'address' => $order['address'],
        'created_at' => $order['created_at'],
        'items' => $items,
    ],
]);
