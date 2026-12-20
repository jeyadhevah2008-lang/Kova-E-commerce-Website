<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');

$pdo = getDbConnection();
$user = getAuthenticatedUser($pdo);

if ($user !== null) {
    $stmt = $pdo->prepare('UPDATE users SET token = NULL WHERE id = :id');
    $stmt->execute([':id' => (int) $user['id']]);
}

jsonResponse(['message' => 'Logged out successfully.']);
