<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');

$pdo = getDbConnection();

$categoryParam = trim((string) ($_GET['category'] ?? ''));
$searchParam = trim((string) ($_GET['search'] ?? ''));
$sortParam = trim((string) ($_GET['sort'] ?? 'newest'));
$limitRaw = $_GET['limit'] ?? null;

$where = [];
$params = [];

if ($categoryParam !== '' && strtolower($categoryParam) !== 'all') {
    if (ctype_digit($categoryParam)) {
        $where[] = 'p.category_id = :category_id';
        $params[':category_id'] = (int) $categoryParam;
    } else {
        $where[] = 'LOWER(c.name) = LOWER(:category_name)';
        $params[':category_name'] = $categoryParam;
    }
}

if ($searchParam !== '') {
    $where[] = '(p.name LIKE :search_name OR p.description LIKE :search_desc)';
    $like = '%' . $searchParam . '%';
    $params[':search_name'] = $like;
    $params[':search_desc'] = $like;
}

// Strict allowlist for ORDER BY (never concatenate raw user input into SQL)
$sortMap = [
    'newest' => 'p.created_at DESC, p.id DESC',
    'price_asc' => 'p.price ASC, p.id DESC',
    'price_desc' => 'p.price DESC, p.id DESC',
    'name_asc' => 'p.name ASC, p.id DESC',
];
$orderBy = $sortMap[$sortParam] ?? $sortMap['newest'];

$sql = 'SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description,
               p.price, p.stock, p.image, p.created_at
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id';

if (!empty($where)) {
    $sql .= ' WHERE ' . implode(' AND ', $where);
}

$sql .= " ORDER BY {$orderBy}";

if ($limitRaw !== null && $limitRaw !== '' && ctype_digit((string) $limitRaw)) {
    $limit = max(1, min(100, (int) $limitRaw));
    $sql .= ' LIMIT :limit';
} else {
    $limit = null;
}

$stmt = $pdo->prepare($sql);
foreach ($params as $key => $val) {
    $type = is_int($val) ? PDO::PARAM_INT : PDO::PARAM_STR;
    $stmt->bindValue($key, $val, $type);
}
if ($limit !== null) {
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
}
$stmt->execute();

$products = array_map(static function (array $row): array {
    return [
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
}, $stmt->fetchAll());

jsonResponse(['products' => $products]);
