-- Roles table
CREATE TABLE IF NOT EXISTS roletable (
  role_id INT AUTO_INCREMENT PRIMARY KEY,
  role_name VARCHAR(50) NOT NULL UNIQUE
);

INSERT IGNORE INTO roletable (role_id, role_name) VALUES
  (1, 'USER'),
  (2, 'SUPPLIER'),
  (3, 'ADMIN');

-- Admins table
CREATE TABLE IF NOT EXISTS admin (
  admin_Id INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT NOT NULL,
  admin_name VARCHAR(100),
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  isActive TINYINT(1) DEFAULT 1,
  FOREIGN KEY (role_id) REFERENCES roletable(role_id)
);

-- Inventory management transactions
CREATE TABLE IF NOT EXISTS inventorymanagement (
  transactionID INT AUTO_INCREMENT PRIMARY KEY,
  orderDetailsID INT NULL,
  sparePart_id INT NOT NULL,
  remainingStock INT NOT NULL,
  updatedAt DATETIME NOT NULL,
  transactionType ENUM('INCREASE','DECREASE','MANUAL_ADJUST') NOT NULL
);

-- Requests from admin to supplier for spare parts
CREATE TABLE IF NOT EXISTS requests (
  request_id INT AUTO_INCREMENT PRIMARY KEY,
  sparePart_id INT NOT NULL,
  supplier_id INT NOT NULL,
  admin_id INT NOT NULL,
  requested_quantity INT NOT NULL,
  request_date DATETIME NOT NULL,
  status ENUM('PENDING','ACCEPTED','REJECTED') NOT NULL DEFAULT 'PENDING',
  remarks VARCHAR(255) NULL,
  expected_delivery_date DATE NULL,
  response_date DATETIME NULL
);


