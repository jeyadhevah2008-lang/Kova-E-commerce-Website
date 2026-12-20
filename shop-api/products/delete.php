<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');

$pdo = getDbConnection();
requireAdmin($pdo);

$data = getJsonBody();
$idRaw = $data['id'] ?? ($_POST['id'] ?? '');
if (!is_numeric($idRaw) || (int) $idRaw <= 0) {
    jsonResponse(['error' => 'A valid product ID is required.'], 422);
}
$id = (int) $idRaw;

$stmt = $pdo->prepare('SELECT id, image FROM products WHERE id = :id LIMIT 1');
$stmt->execute([':id' => $id]);
$product = $stmt->fetch();

if (!$product) {
    jsonResponse(['error' => 'Product not found.'], 404);
}

// Prevent breaking historical order items
$orderCheck = $pdo->prepare('SELECT COUNT(*) FROM order_items WHERE product_id = :id');
$orderCheck->execute([':id' => $id]);
if ((int) $orderCheck->fetchColumn() > 0) {
    jsonResponse([
        'error' => 'Cannot delete this product because it is referenced in existing orders. You can set its stock to 0 instead.',
    ], 409);
}

$deleteStmt = $pdo->prepare('DELETE FROM products WHERE id = :id');
$deleteStmt->execute([':id' => $id]);

deleteLocalUpload($product['image']);

jsonResponse(['message' => 'Product deleted successfully.']);
