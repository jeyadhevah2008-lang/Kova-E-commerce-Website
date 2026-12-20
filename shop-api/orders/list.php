<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');

$pdo = getDbConnection();
requireAdmin($pdo);

$allowedStatuses = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];
$statusFilter = trim((string) ($_GET['status'] ?? ''));

$sql = 'SELECT o.id, o.user_id, u.name AS customer_name, u.email AS customer_email,
               o.total, o.status, o.name, o.phone, o.address, o.created_at,
               COALESCE(SUM(oi.qty), 0) AS item_count
        FROM orders o
        INNER JOIN users u ON u.id = o.user_id
        LEFT JOIN order_items oi ON oi.order_id = o.id';

$params = [];
if ($statusFilter !== '' && strtolower($statusFilter) !== 'all') {
    if (!in_array($statusFilter, $allowedStatuses, true)) {
        jsonResponse(['error' => 'Invalid order status filter.'], 422);
    }
    $sql .= ' WHERE o.status = :status';
    $params[':status'] = $statusFilter;
}

$sql .= ' GROUP BY o.id, o.user_id, u.name, u.email, o.total, o.status, o.name, o.phone, o.address, o.created_at
          ORDER BY o.created_at DESC, o.id DESC';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);

$orders = array_map(static function (array $row): array {
    return [
        'id' => (int) $row['id'],
        'user_id' => (int) $row['user_id'],
        'customer_name' => $row['customer_name'],
        'customer_email' => $row['customer_email'],
        'total' => (float) $row['total'],
        'status' => $row['status'],
        'name' => $row['name'],
        'phone' => $row['phone'],
        'address' => $row['address'],
        'item_count' => (int) $row['item_count'],
        'created_at' => $row['created_at'],
    ];
}, $stmt->fetchAll());

jsonResponse(['orders' => $orders]);
