-- Kova Shop E-commerce Database Schema & Seed Data
-- Target: MySQL / MariaDB on XAMPP (phpMyAdmin)
-- Database: shop_db

CREATE DATABASE IF NOT EXISTS `shop_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `shop_db`;

-- Drop tables in reverse FK order if re-importing
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `users`;

-- 1. Users table
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  `token` VARCHAR(128) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_token` (`token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Categories table
CREATE TABLE `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(80) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Products table
CREATE TABLE `products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `stock` INT UNSIGNED NOT NULL DEFAULT 0,
  `image` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_products_category` (`category_id`),
  KEY `idx_products_created` (`created_at`),
  CONSTRAINT `fk_products_category`
    FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Orders table
CREATE TABLE `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `total` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('Pending', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
  `name` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `address` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_orders_user` (`user_id`),
  KEY `idx_orders_status` (`status`),
  KEY `idx_orders_created` (`created_at`),
  CONSTRAINT `fk_orders_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Order items table
CREATE TABLE `order_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `qty` INT UNSIGNED NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order` (`order_id`),
  KEY `idx_order_items_product` (`product_id`),
  CONSTRAINT `fk_order_items_order`
    FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_order_items_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Admin & Demo Customer Accounts
-- Admin login:    admin@shop.local / Admin@123
-- Customer login: alex@shop.local  / Customer@123
-- (Passwords hashed with PHP password_hash(..., PASSWORD_DEFAULT))
INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`) VALUES
  (1, 'Shop Admin', 'admin@shop.local', '$2y$10$XK37s5.GL0Nn1Yo.GKnTU.C5XS1CIaUfvGvIRTy/qPNzqLxDdve7q', 'admin'),
  (2, 'Alex Morgan', 'alex@shop.local', '$2y$10$i28.DunCxF/VnTHdJ.lqiuI9twBrz2mG7Q2c9nYAEUa.mVbk9pooG', 'user');

-- Seed Categories
INSERT INTO `categories` (`id`, `name`) VALUES
  (1, 'Electronics'),
  (2, 'Apparel'),
  (3, 'Home & Living'),
  (4, 'Accessories');

-- Seed 10 Products
INSERT INTO `products` (`id`, `category_id`, `name`, `description`, `price`, `stock`, `image`, `created_at`) VALUES
  (1, 1, 'Wireless Noise-Canceling Headphones', 'Over-ear matte black wireless headphones with adaptive active noise cancellation, 36-hour battery life, plush memory-foam ear cushions, and USB-C fast charging.', 149.99, 24, 'product-headphones.jpg', DATE_SUB(NOW(), INTERVAL 10 DAY)),
  (2, 1, 'Mechanical Compact Keyboard', '75% compact wireless mechanical keyboard featuring tactile switches, double-shot PBT keycaps, machined aluminum frame, and hot-swappable PCB.', 89.50, 18, 'product-keyboard.jpg', DATE_SUB(NOW(), INTERVAL 9 DAY)),
  (3, 1, 'USB-C Fast Charging Dock', 'Sleek anodized aluminum charging stand delivering 65W PD power, dual USB-C ports, and integrated cable routing to keep your desk uncluttered.', 54.00, 32, 'product-dock.jpg', DATE_SUB(NOW(), INTERVAL 8 DAY)),
  (4, 2, 'Minimalist Cotton Hoodie', 'Mid-to-heavyweight 420gsm organic brushed cotton pullover hoodie in heather charcoal. Relaxed drop-shoulder fit built for everyday warmth.', 64.00, 40, 'product-hoodie.jpg', DATE_SUB(NOW(), INTERVAL 7 DAY)),
  (5, 2, 'Heavyweight Relaxed Tee', 'Soft 260gsm combed cotton t-shirt in warm off-white with a thick ribbed collar, structured drape, and garment-dyed matte finish.', 29.99, 55, 'product-tee.jpg', DATE_SUB(NOW(), INTERVAL 6 DAY)),
  (6, 3, 'Ceramic Pour-Over Coffee Set', 'Hand-glazed matte cream stoneware dripper paired with a 600ml carafe for clean, balanced morning brews. Dishwasher safe and heat retentive.', 48.00, 16, 'product-coffee-set.jpg', DATE_SUB(NOW(), INTERVAL 5 DAY)),
  (7, 3, 'Matte Desk Lamp', 'Architectural adjustable LED desk lamp with warm-to-neutral stepless dimming, weighted matte base, and glare-free diffused illumination.', 72.00, 14, 'product-desk-lamp.jpg', DATE_SUB(NOW(), INTERVAL 4 DAY)),
  (8, 3, 'Insulated Steel Tumbler', 'Double-wall vacuum-insulated 470ml stainless steel tumbler in slate blue. Keeps coffee hot for 6 hours and water cold for 14 hours.', 34.50, 38, 'product-tumbler.jpg', DATE_SUB(NOW(), INTERVAL 3 DAY)),
  (9, 4, 'Canvas Everyday Tote', 'Structured 16oz organic cotton canvas tote bag with reinforced dark charcoal webbing handles, interior laptop sleeve, and hidden zip pocket.', 39.00, 28, 'product-tote.jpg', DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (10, 4, 'Leather Card Wallet', 'Slim full-grain vegetable-tanned cognac leather wallet holding up to 8 cards and folded bills. Develops a rich natural patina with daily use.', 42.00, 30, 'product-wallet.jpg', DATE_SUB(NOW(), INTERVAL 1 DAY));

-- Seed 3 realistic sample orders so the Admin Dashboard & revenue chart have initial data
INSERT INTO `orders` (`id`, `user_id`, `total`, `status`, `name`, `phone`, `address`, `created_at`) VALUES
  (1, 2, 184.49, 'Delivered', 'Alex Morgan', '+1 555 204 8812', '412 Maple Street, Apt 4B, Portland, OR 97205', DATE_SUB(NOW(), INTERVAL 5 DAY)),
  (2, 2, 128.50, 'Shipped', 'Alex Morgan', '+1 555 204 8812', '412 Maple Street, Apt 4B, Portland, OR 97205', DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (3, 2, 72.00, 'Pending', 'Alex Morgan', '+1 555 204 8812', '412 Maple Street, Apt 4B, Portland, OR 97205', DATE_SUB(NOW(), INTERVAL 4 HOUR));

INSERT INTO `order_items` (`order_id`, `product_id`, `qty`, `price`) VALUES
  (1, 1, 1, 149.99),
  (1, 8, 1, 34.50),
  (2, 2, 1, 89.50),
  (2, 9, 1, 39.00),
  (3, 7, 1, 72.00);
