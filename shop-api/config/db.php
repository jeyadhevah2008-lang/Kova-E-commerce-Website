<?php
declare(strict_types=1);

/**
 * PDO database connection for MySQL on XAMPP (shop_db).
 * Update DB credentials here if your local MySQL setup differs.
 */
function getDbConnection(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = getenv('SHOP_DB_HOST') ?: '127.0.0.1';
    $port = getenv('SHOP_DB_PORT') ?: '3306';
    $dbname = getenv('SHOP_DB_NAME') ?: 'shop_db';
    $user = getenv('SHOP_DB_USER') ?: 'root';
    $pass = getenv('SHOP_DB_PASS') !== false ? (string) getenv('SHOP_DB_PASS') : '';

    $dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4";

    try {
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'error' => 'Database connection failed. Ensure MySQL is running and shop_db is imported.',
        ]);
        exit;
    }

    return $pdo;
}
