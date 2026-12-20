<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');

$data = getJsonBody();
$email = strtolower(trim((string) ($data['email'] ?? '')));
$password = (string) ($data['password'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    jsonResponse(['error' => 'Please enter a valid email and password.'], 422);
}

$pdo = getDbConnection();

$stmt = $pdo->prepare(
    'SELECT id, name, email, password, role, created_at FROM users WHERE email = :email LIMIT 1'
);
$stmt->execute([':email' => $email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, (string) $user['password'])) {
    jsonResponse(['error' => 'Invalid email or password.'], 401);
}

$token = bin2hex(random_bytes(32));
$updateStmt = $pdo->prepare('UPDATE users SET token = :token WHERE id = :id');
$updateStmt->execute([
    ':token' => $token,
    ':id' => (int) $user['id'],
]);

jsonResponse([
    'message' => 'Login successful.',
    'token' => $token,
    'user' => [
        'id' => (int) $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'created_at' => $user['created_at'],
    ],
]);
