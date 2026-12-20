<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');

$pdo = getDbConnection();
requireAdmin($pdo);

$stmt = $pdo->prepare(
    "SELECT u.id, u.name, u.email, u.role, u.created_at,
            COUNT(o.id) AS orders_count,
            COALESCE(SUM(CASE WHEN o.status != 'Cancelled' THEN o.total ELSE 0 END), 0) AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     WHERE u.role = 'user'
     GROUP BY u.id, u.name, u.email, u.role, u.created_at
     ORDER BY u.created_at DESC, u.id DESC"
);
$stmt->execute();

$users = array_map(static function (array $row): array {
    return [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'email' => $row['email'],
        'role' => $row['role'],
        'orders_count' => (int) $row['orders_count'],
        'total_spent' => round((float) $row['total_spent'], 2),
        'created_at' => $row['created_at'],
    ];
}, $stmt->fetchAll());

jsonResponse(['users' => $users]);
