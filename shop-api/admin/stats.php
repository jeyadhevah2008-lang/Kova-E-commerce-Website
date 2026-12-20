<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');

$pdo = getDbConnection();
requireAdmin($pdo);

$totalProducts = (int) $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn();
$totalOrders = (int) $pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn();
$totalUsersStmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE role = 'user'");
$totalUsersStmt->execute();
$totalUsers = (int) $totalUsersStmt->fetchColumn();

$revenueStmt = $pdo->prepare(
    "SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != 'Cancelled'"
);
$revenueStmt->execute();
$totalRevenue = round((float) $revenueStmt->fetchColumn(), 2);

$latestStmt = $pdo->prepare(
    'SELECT o.id, o.user_id, u.name AS customer_name, u.email AS customer_email,
            o.total, o.status, o.name, o.created_at
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC, o.id DESC
     LIMIT 5'
);
$latestStmt->execute();

$latestOrders = array_map(static function (array $row): array {
    return [
        'id' => (int) $row['id'],
        'customer_name' => $row['customer_name'],
        'customer_email' => $row['customer_email'],
        'name' => $row['name'],
        'total' => (float) $row['total'],
        'status' => $row['status'],
        'created_at' => $row['created_at'],
    ];
}, $latestStmt->fetchAll());

// Last 7 days daily sales for lightweight revenue chart
$salesStmt = $pdo->prepare(
    "SELECT DATE(created_at) AS sale_date, COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS orders_count
     FROM orders
     WHERE status != 'Cancelled' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE(created_at)
     ORDER BY sale_date ASC"
);
$salesStmt->execute();
$salesRows = [];
foreach ($salesStmt->fetchAll() as $row) {
    $salesRows[$row['sale_date']] = [
        'revenue' => round((float) $row['revenue'], 2),
        'orders_count' => (int) $row['orders_count'],
    ];
}

$dailySales = [];
for ($i = 6; $i >= 0; $i--) {
    $dateKey = date('Y-m-d', strtotime("-{$i} days"));
    $dailySales[] = [
        'date' => $dateKey,
        'label' => date('D', strtotime($dateKey)),
        'revenue' => $salesRows[$dateKey]['revenue'] ?? 0.0,
        'orders_count' => $salesRows[$dateKey]['orders_count'] ?? 0,
    ];
}

jsonResponse([
    'stats' => [
        'total_products' => $totalProducts,
        'total_orders' => $totalOrders,
        'total_users' => $totalUsers,
        'total_revenue' => $totalRevenue,
    ],
    'latest_orders' => $latestOrders,
    'daily_sales' => $dailySales,
]);
