<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');

$pdo = getDbConnection();
requireAdmin($pdo);

$name = trim((string) ($_POST['name'] ?? ''));
$categoryIdRaw = $_POST['category_id'] ?? '';
$description = trim((string) ($_POST['description'] ?? ''));
$priceRaw = $_POST['price'] ?? '';
$stockRaw = $_POST['stock'] ?? '';

if (mb_strlen($name) < 2 || mb_strlen($name) > 150) {
    jsonResponse(['error' => 'Product name must be between 2 and 150 characters.'], 422);
}

if (!ctype_digit((string) $categoryIdRaw) || (int) $categoryIdRaw <= 0) {
    jsonResponse(['error' => 'Please select a valid category.'], 422);
}
$categoryId = (int) $categoryIdRaw;

if (mb_strlen($description) < 5) {
    jsonResponse(['error' => 'Description must be at least 5 characters.'], 422);
}

if (!is_numeric($priceRaw) || (float) $priceRaw <= 0) {
    jsonResponse(['error' => 'Price must be a positive number.'], 422);
}
$price = round((float) $priceRaw, 2);

if (!is_numeric($stockRaw) || (int) $stockRaw < 0 || (string) (int) $stockRaw !== trim((string) $stockRaw)) {
    jsonResponse(['error' => 'Stock must be a non-negative whole number.'], 422);
}
$stock = (int) $stockRaw;

// Confirm category exists
$catStmt = $pdo->prepare('SELECT id, name FROM categories WHERE id = :id LIMIT 1');
$catStmt->execute([':id' => $categoryId]);
$category = $catStmt->fetch();
if (!$category) {
    jsonResponse(['error' => 'Selected category does not exist.'], 422);
}

if (!isset($_FILES['image'])) {
    jsonResponse(['error' => 'Product image is required (JPG, PNG, or WEBP, max 2 MB).'], 422);
}

$imageFilename = handleProductImageUpload($_FILES['image']);

$stmt = $pdo->prepare(
    'INSERT INTO products (category_id, name, description, price, stock, image)
     VALUES (:category_id, :name, :description, :price, :stock, :image)'
);
$stmt->execute([
    ':category_id' => $categoryId,
    ':name' => $name,
    ':description' => $description,
    ':price' => $price,
    ':stock' => $stock,
    ':image' => $imageFilename,
]);

$productId = (int) $pdo->lastInsertId();

jsonResponse([
    'message' => 'Product created successfully.',
    'product' => [
        'id' => $productId,
        'category_id' => $categoryId,
        'category_name' => $category['name'],
        'name' => $name,
        'description' => $description,
        'price' => $price,
        'stock' => $stock,
        'image' => $imageFilename,
        'image_url' => buildImageUrl($imageFilename),
    ],
], 201);
