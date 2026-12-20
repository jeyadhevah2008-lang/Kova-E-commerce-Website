<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');

$pdo = getDbConnection();
$user = requireAuth($pdo);

$data = getJsonBody();
$name = trim((string) ($data['name'] ?? ''));
$phone = trim((string) ($data['phone'] ?? ''));
$address = trim((string) ($data['address'] ?? ''));
$rawItems = $data['items'] ?? null;

if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
    jsonResponse(['error' => 'Please enter a valid recipient name.'], 422);
}

if (mb_strlen($phone) < 7 || mb_strlen($phone) > 30) {
    jsonResponse(['error' => 'Please enter a valid phone number.'], 422);
}

if (mb_strlen($address) < 8 || mb_strlen($address) > 500) {
    jsonResponse(['error' => 'Please enter a complete delivery address.'], 422);
}

if (!is_array($rawItems) || count($rawItems) === 0) {
    jsonResponse(['error' => 'Your cart is empty.'], 422);
}

// Merge duplicate product IDs cleanly
$requested = [];
foreach ($rawItems as $item) {
    if (!is_array($item)) {
        jsonResponse(['error' => 'Invalid cart item format.'], 422);
    }
    $productId = isset($item['product_id']) ? (int) $item['product_id'] : (int) ($item['id'] ?? 0);
    $qty = isset($item['qty']) ? (int) $item['qty'] : 0;

    if ($productId <= 0 || $qty <= 0 || $qty > 999) {
        jsonResponse(['error' => 'Invalid product or quantity in cart.'], 422);
    }

    $requested[$productId] = ($requested[$productId] ?? 0) + $qty;
}

try {
    $pdo->beginTransaction();

    $selectProduct = $pdo->prepare(
        'SELECT id, name, price, stock FROM products WHERE id = :id FOR UPDATE'
    );
    $updateStock = $pdo->prepare(
        'UPDATE products SET stock = stock - :qty WHERE id = :id'
    );

    $total = 0.0;
    $verifiedItems = [];

    foreach ($requested as $productId => $qty) {
        $selectProduct->execute([':id' => $productId]);
        $product = $selectProduct->fetch();

        if (!$product) {
            $pdo->rollBack();
            jsonResponse(['error' => "Product #{$productId} is no longer available."], 404);
        }

        $available = (int) $product['stock'];
        if ($qty > $available) {
            $pdo->rollBack();
            jsonResponse([
                'error' => "Only {$available} unit(s) of \"{$product['name']}\" left in stock.",
            ], 409);
        }

        // Always use the authoritative price from the database
        $unitPrice = round((float) $product['price'], 2);
        $lineTotal = round($unitPrice * $qty, 2);
        $total = round($total + $lineTotal, 2);

        $verifiedItems[] = [
            'product_id' => $productId,
            'name' => $product['name'],
            'qty' => $qty,
            'price' => $unitPrice,
        ];
    }

    $orderStmt = $pdo->prepare(
        'INSERT INTO orders (user_id, total, status, name, phone, address)
         VALUES (:user_id, :total, :status, :name, :phone, :address)'
    );
    $orderStmt->execute([
        ':user_id' => (int) $user['id'],
        ':total' => $total,
        ':status' => 'Pending',
        ':name' => $name,
        ':phone' => $phone,
        ':address' => $address,
    ]);
    $orderId = (int) $pdo->lastInsertId();

    $itemStmt = $pdo->prepare(
        'INSERT INTO order_items (order_id, product_id, qty, price)
         VALUES (:order_id, :product_id, :qty, :price)'
    );

    foreach ($verifiedItems as $vItem) {
        $itemStmt->execute([
            ':order_id' => $orderId,
            ':product_id' => $vItem['product_id'],
            ':qty' => $vItem['qty'],
            ':price' => $vItem['price'],
        ]);

        $updateStock->execute([
            ':qty' => $vItem['qty'],
            ':id' => $vItem['product_id'],
        ]);
    }

    $pdo->commit();

    jsonResponse([
        'message' => 'Order placed successfully.',
        'order' => [
            'id' => $orderId,
            'total' => $total,
            'status' => 'Pending',
            'name' => $name,
            'phone' => $phone,
            'address' => $address,
            'items' => $verifiedItems,
        ],
    ], 201);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    jsonResponse(['error' => 'Failed to place order. Please try again.'], 500);
}
