<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');

$data = getJsonBody();
$name = trim((string) ($data['name'] ?? ''));
$email = strtolower(trim((string) ($data['email'] ?? '')));
$password = (string) ($data['password'] ?? '');

if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
    jsonResponse(['error' => 'Name must be between 2 and 100 characters.'], 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) {
    jsonResponse(['error' => 'Please enter a valid email address.'], 422);
}

if (strlen($password) < 6) {
    jsonResponse(['error' => 'Password must be at least 6 characters long.'], 422);
}

$pdo = getDbConnection();

// Ensure email is unique
$checkStmt = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
$checkStmt->execute([':email' => $email]);
if ($checkStmt->fetch()) {
    jsonResponse(['error' => 'An account with this email already exists.'], 409);
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$token = bin2hex(random_bytes(32));

$insertStmt = $pdo->prepare(
    'INSERT INTO users (name, email, password, role, token) VALUES (:name, :email, :password, :role, :token)'
);
$insertStmt->execute([
    ':name' => $name,
    ':email' => $email,
    ':password' => $passwordHash,
    ':role' => 'user',
    ':token' => $token,
]);

$userId = (int) $pdo->lastInsertId();

jsonResponse([
    'message' => 'Account created successfully.',
    'token' => $token,
    'user' => [
        'id' => $userId,
        'name' => $name,
        'email' => $email,
        'role' => 'user',
    ],
], 201);
