<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');

$idRaw = $_GET['id'] ?? '';
if (!ctype_digit((string) $idRaw) || (int) $idRaw <= 0) {
    jsonResponse(['error' => 'A valid product ID is required.'], 400);
}
$id = (int) $idRaw;

$pdo = getDbConnection();

$stmt = $pdo->prepare(
    'SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description,
            p.price, p.stock, p.image, p.created_at
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = :id
     LIMIT 1'
);
$stmt->execute([':id' => $id]);
$row = $stmt->fetch();

if (!$row) {
    jsonResponse(['error' => 'Product not found.'], 404);
}

$product = [
    'id' => (int) $row['id'],
    'category_id' => (int) $row['category_id'],
    'category_name' => $row['category_name'],
    'name' => $row['name'],
    'description' => $row['description'],
    'price' => (float) $row['price'],
    'stock' => (int) $row['stock'],
    'image' => $row['image'],
    'image_url' => buildImageUrl($row['image']),
    'created_at' => $row['created_at'],
];

// Fetch up to 4 related products in the same category
$relStmt = $pdo->prepare(
    'SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description,
            p.price, p.stock, p.image, p.created_at
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.category_id = :category_id AND p.id != :id
     ORDER BY p.created_at DESC, p.id DESC
     LIMIT 4'
);
$relStmt->execute([
    ':category_id' => (int) $row['category_id'],
    ':id' => $id,
]);

$related = array_map(static function (array $r): array {
    return [
        'id' => (int) $r['id'],
        'category_id' => (int) $r['category_id'],
        'category_name' => $r['category_name'],
        'name' => $r['name'],
        'description' => $r['description'],
        'price' => (float) $r['price'],
        'stock' => (int) $r['stock'],
        'image' => $r['image'],
        'image_url' => buildImageUrl($r['image']),
        'created_at' => $r['created_at'],
    ];
}, $relStmt->fetchAll());

jsonResponse([
    'product' => $product,
    'related' => $related,
]);
