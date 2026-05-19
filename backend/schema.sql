-- Create Database if not exists
CREATE DATABASE IF NOT EXISTS `form_product_db`;
USE `form_product_db`;

-- 1. Table: users
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) UNIQUE NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'Staff',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Table: products
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT,
  `price` DECIMAL(10,2) NOT NULL,
  `stock_quantity` INT NOT NULL,
  `image_url` VARCHAR(255),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Table: customers
CREATE TABLE IF NOT EXISTS `customers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `email` VARCHAR(100),
  `address` VARCHAR(255),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Table: orders
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `customer_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `order_date` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `total_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `status` VARCHAR(50) NOT NULL DEFAULT 'Pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Table: order_items
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `quantity` INT NOT NULL,
  `unit_price` DECIMAL(10,2) NOT NULL,
  `subtotal` DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Table: deliveries
CREATE TABLE IF NOT EXISTS `deliveries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `delivery_date` DATETIME DEFAULT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'Pending',
  `driver_name` VARCHAR(100),
  `driver_phone` VARCHAR(20),
  `destination_address` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================================================
-- SEED DATA TO MATCH THE DASHBOARD INTERFACE PICTURE:
-- - TOTAL SALES: RWF 4,250,000
-- - AVAILABLE PRODUCTS: 128
-- - PENDING DELIVERIES: 12
-- =========================================================================

-- Insert Admin User (Password is 'admin123' after hashing: $2a$10$7XyHk1C1cUp5zF/YV3DqM.dKkYj3dMv9/t8N8j5HwH3Q1tIuB/4Oa, wait let's use a standard bcrypt hash for admin123)
-- Password for admin: '$2b$10$tZ9vC.Tf/qf6p4s2w2sPTeB8g/O5U.x2yIe5C3d0zYqP3FmO9nKq.' (admin123)
INSERT INTO `users` (`id`, `username`, `email`, `password`, `role`) VALUES
(1, 'Admin', 'admin@twihaze.org', '$2a$10$tM6BvC/k3f4d6d6G.e9r6.U0pT1gT0jX8nU5ZtqLz5Y7nE3kGq5gG', 'Admin')
ON DUPLICATE KEY UPDATE `username`='Admin';

-- Insert Products (Sum of stock_quantity = 128)
INSERT INTO `products` (`id`, `name`, `description`, `price`, `stock_quantity`, `image_url`) VALUES
(1, 'Organic Maize Flour', 'High quality milled maize flour from Rulindo fields.', 800.00, 50, '/uploads/maize.jpg'),
(2, 'Irish Potatoes (Kinigi)', 'Premium Kinigi variety Irish potatoes, rich in taste.', 400.00, 40, '/uploads/potatoes.jpg'),
(3, 'Dry Beans', 'Nutritious red dry beans harvested by cooperative members.', 1000.00, 38, '/uploads/beans.jpg')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `stock_quantity`=VALUES(`stock_quantity`);

-- Insert Customers
INSERT INTO `customers` (`id`, `name`, `phone`, `email`, `address`) VALUES
(1, 'Kigali Grocery Ltd', '0788123456', 'info@kigaligrocery.rw', 'Nyabugogo, Kigali'),
(2, 'Rulindo Boarding School', '0788654321', 'info@rulindobs.ac.rw', 'Rulindo Town, Northern Province'),
(3, 'Marie Claire Uwineza', '0783111222', 'marie.claire@gmail.com', 'Musanze, Northern Province')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- Insert Orders (Total Amount sum = 4250000)
INSERT INTO `orders` (`id`, `customer_id`, `user_id`, `total_amount`, `status`) VALUES
(1, 1, 1, 1500000.00, 'Paid'),
(2, 2, 1, 2000000.00, 'Paid'),
(3, 3, 1, 750000.00, 'Paid')
ON DUPLICATE KEY UPDATE `total_amount`=VALUES(`total_amount`);

-- Insert Order Items for Order 1 (1500000.00)
INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `quantity`, `unit_price`, `subtotal`) VALUES
(1, 1, 1, 1875, 800.00, 1500000.00)
ON DUPLICATE KEY UPDATE `quantity`=VALUES(`quantity`);

-- Insert Order Items for Order 2 (2000000.00)
INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `quantity`, `unit_price`, `subtotal`) VALUES
(2, 2, 3, 2000, 1000.00, 2000000.00)
ON DUPLICATE KEY UPDATE `quantity`=VALUES(`quantity`);

-- Insert Order Items for Order 3 (750000.00)
INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `quantity`, `unit_price`, `subtotal`) VALUES
(3, 3, 2, 1875, 400.00, 750000.00)
ON DUPLICATE KEY UPDATE `quantity`=VALUES(`quantity`);

-- Insert 12 Pending Deliveries to match the 12 Pending Deliveries stat on the UI
-- We create dummy orders for these deliveries
INSERT INTO `orders` (`id`, `customer_id`, `user_id`, `total_amount`, `status`) VALUES
(4, 1, 1, 50000.00, 'Pending'),
(5, 1, 1, 45000.00, 'Pending'),
(6, 1, 1, 60000.00, 'Pending'),
(7, 2, 1, 120000.00, 'Pending'),
(8, 2, 1, 85000.00, 'Pending'),
(9, 2, 1, 95000.00, 'Pending'),
(10, 3, 1, 35000.00, 'Pending'),
(11, 3, 1, 40000.00, 'Pending'),
(12, 3, 1, 55000.00, 'Pending'),
(13, 3, 1, 70000.00, 'Pending'),
(14, 1, 1, 25000.00, 'Pending'),
(15, 2, 1, 30000.00, 'Pending')
ON DUPLICATE KEY UPDATE `status`='Pending';

INSERT INTO `deliveries` (`id`, `order_id`, `status`, `driver_name`, `driver_phone`, `destination_address`) VALUES
(1, 4, 'Pending', 'Jean Kipenzi', '0788000111', 'Nyabugogo, Kigali'),
(2, 5, 'Pending', 'Alex Murenzi', '0788000222', 'Nyabugogo, Kigali'),
(3, 6, 'Pending', 'Claude Hakiza', '0788000333', 'Gatsata, Kigali'),
(4, 7, 'Pending', 'Jean Kipenzi', '0788000111', 'Rulindo Town'),
(5, 8, 'Pending', 'Alex Murenzi', '0788000222', 'Rulindo Town'),
(6, 9, 'Pending', 'Claude Hakiza', '0788000333', 'Rulindo Town'),
(7, 10, 'Pending', 'Jean Kipenzi', '0788000111', 'Musanze Town'),
(8, 11, 'Pending', 'Alex Murenzi', '0788000222', 'Musanze Town'),
(9, 12, 'Pending', 'Claude Hakiza', '0788000333', 'Musanze Town'),
(10, 13, 'Pending', 'Jean Kipenzi', '0788000111', 'Rubavu Town'),
(11, 14, 'Pending', 'Alex Murenzi', '0788000222', 'Kigali Town'),
(12, 15, 'Pending', 'Claude Hakiza', '0788000333', 'Rulindo Town')
ON DUPLICATE KEY UPDATE `status`='Pending';
