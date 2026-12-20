<?php
declare(strict_types=1);

/**
 * Send a JSON response and terminate execution.
 */
function jsonResponse(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Require a specific HTTP method.
 */
function requireMethod(string $method): void
{
    $actual = strtoupper($_SERVER['REQUEST_METHOD'] ?? '');
    if ($actual !== strtoupper($method)) {
        jsonResponse(['error' => "Method {$actual} not allowed. Use {$method}."], 405);
    }
}

/**
 * Decode JSON request body safely into an associative array.
 */
function getJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        jsonResponse(['error' => 'Invalid JSON request body.'], 400);
    }

    return $decoded;
}

/**
 * Build an absolute URL for an uploaded image filename (or return full URL as-is).
 */
function buildImageUrl(?string $image): ?string
{
    if ($image === null || trim($image) === '') {
        return null;
    }

    $image = trim($image);
    if (preg_match('#^https?://#i', $image) === 1) {
        return $image;
    }

    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['SERVER_PORT'] ?? '') === '443');
    $scheme = $isHttps ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';

    // Determine base path of shop-api (e.g. /shop-api on XAMPP, or '' when served as docroot)
    $scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '');
    $parts = explode('/', trim($scriptName, '/'));
    $basePath = '';
    if (count($parts) >= 3) {
        // e.g. shop-api/products/list.php -> /shop-api
        $basePath = '/' . implode('/', array_slice($parts, 0, count($parts) - 2));
    }

    return "{$scheme}://{$host}{$basePath}/uploads/" . rawurlencode(basename($image));
}

/**
 * Extract Bearer token from Authorization header across Apache/XAMPP configs.
 */
function getBearerToken(): ?string
{
    $header = '';

    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        $header = (string) $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $header = (string) $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('getallheaders')) {
        $headers = getallheaders();
        if (is_array($headers)) {
            foreach ($headers as $key => $value) {
                if (strcasecmp((string) $key, 'Authorization') === 0) {
                    $header = (string) $value;
                    break;
                }
            }
        }
    }

    if (trim($header) === '') {
        return null;
    }

    if (preg_match('/^\s*Bearer\s+(.+)\s*$/i', $header, $matches) === 1) {
        $token = trim($matches[1]);
        return $token !== '' ? $token : null;
    }

    return null;
}

/**
 * Authenticate the current request by looking up the Bearer token in users.
 * Returns sanitized user array (no password/token) or null if unauthenticated.
 */
function getAuthenticatedUser(PDO $pdo): ?array
{
    $token = getBearerToken();
    if ($token === null) {
        return null;
    }

    $stmt = $pdo->prepare(
        'SELECT id, name, email, role, created_at FROM users WHERE token = :token LIMIT 1'
    );
    $stmt->execute([':token' => $token]);
    $user = $stmt->fetch();

    return $user ?: null;
}

/**
 * Require any logged-in user (role 'user' or 'admin').
 */
function requireAuth(PDO $pdo): array
{
    $user = getAuthenticatedUser($pdo);
    if ($user === null) {
        jsonResponse(['error' => 'Authentication required. Please log in.'], 401);
    }

    return $user;
}

/**
 * Require an authenticated admin user (role === 'admin').
 * Protects every admin API endpoint directly on the server.
 */
function requireAdmin(PDO $pdo): array
{
    $user = requireAuth($pdo);
    if (($user['role'] ?? '') !== 'admin') {
        jsonResponse(['error' => 'Forbidden. Admin access required.'], 403);
    }

    return $user;
}

/**
 * Validate and store an uploaded product image (jpg/png/webp, max 2 MB).
 * Returns the newly generated filename saved in shop-api/uploads/.
 */
function handleProductImageUpload(array $file): string
{
    $maxBytes = 2 * 1024 * 1024; // 2 MB
    $allowedMimeToExt = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    $allowedExts = ['jpg', 'jpeg', 'png', 'webp'];

    $errorCode = $file['error'] ?? UPLOAD_ERR_NO_FILE;
    if ($errorCode !== UPLOAD_ERR_OK) {
        $messages = [
            UPLOAD_ERR_INI_SIZE => 'Image exceeds server upload size limit.',
            UPLOAD_ERR_FORM_SIZE => 'Image exceeds maximum size of 2 MB.',
            UPLOAD_ERR_PARTIAL => 'Image upload was incomplete. Please try again.',
            UPLOAD_ERR_NO_FILE => 'Please select a product image to upload.',
        ];
        jsonResponse(['error' => $messages[$errorCode] ?? 'Image upload failed.'], 400);
    }

    $size = (int) ($file['size'] ?? 0);
    if ($size <= 0 || $size > $maxBytes) {
        jsonResponse(['error' => 'Image must be a non-empty file up to 2 MB.'], 400);
    }

    $tmpPath = (string) ($file['tmp_name'] ?? '');
    if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
        jsonResponse(['error' => 'Invalid uploaded image file.'], 400);
    }

    $originalExt = strtolower(pathinfo((string) ($file['name'] ?? ''), PATHINFO_EXTENSION));
    if (!in_array($originalExt, $allowedExts, true)) {
        jsonResponse(['error' => 'Only JPG, PNG, and WEBP images are allowed.'], 400);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($tmpPath);
    if ($mime === false || !isset($allowedMimeToExt[$mime])) {
        jsonResponse(['error' => 'Invalid image content. Only JPG, PNG, and WEBP are allowed.'], 400);
    }

    if (@getimagesize($tmpPath) === false) {
        jsonResponse(['error' => 'Uploaded file is not a valid image.'], 400);
    }

    $uploadsDir = __DIR__ . '/../uploads';
    if (!is_dir($uploadsDir) && !mkdir($uploadsDir, 0755, true)) {
        jsonResponse(['error' => 'Server failed to prepare uploads directory.'], 500);
    }

    $ext = $allowedMimeToExt[$mime];
    $newFilename = 'product-' . date('YmdHis') . '-' . bin2hex(random_bytes(8)) . '.' . $ext;
    $targetPath = $uploadsDir . '/' . $newFilename;

    if (!move_uploaded_file($tmpPath, $targetPath)) {
        jsonResponse(['error' => 'Failed to save uploaded image.'], 500);
    }

    return $newFilename;
}

/**
 * Safely delete an uploaded product image if it is a local file inside uploads/.
 */
function deleteLocalUpload(?string $filename): void
{
    if ($filename === null || trim($filename) === '') {
        return;
    }

    if (preg_match('#^https?://#i', $filename) === 1) {
        return;
    }

    $safeName = basename($filename);
    // Keep seeded demo images safe if referenced anywhere else; only delete uploaded generated names
    if (preg_match('/^product-\d{14}-[a-f0-9]{16}\.(jpg|png|webp)$/i', $safeName) !== 1) {
        return;
    }

    $path = __DIR__ . '/../uploads/' . $safeName;
    if (is_file($path)) {
        @unlink($path);
    }
}
