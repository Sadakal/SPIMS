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

-- Users table
CREATE TABLE IF NOT EXISTS users (
  user_Id INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT NOT NULL,
  name VARCHAR(100),
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  state VARCHAR(50),
  city VARCHAR(50),
  isActive TINYINT(1) DEFAULT 1,
  FOREIGN KEY (role_id) REFERENCES roletable(role_id)
);

-- Suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
  supplier_Id INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT NOT NULL,
  supplier_name VARCHAR(100),
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  state VARCHAR(50),
  city VARCHAR(50),
  isActive TINYINT(1) DEFAULT 1,
  FOREIGN KEY (role_id) REFERENCES roletable(role_id)
);

-- Spare parts table
CREATE TABLE IF NOT EXISTS spareparts (
  sparePart_Id INT AUTO_INCREMENT PRIMARY KEY,
  supplier_id INT NOT NULL,
  sparePartName VARCHAR(200) NOT NULL,
  sparePartType VARCHAR(100),
  quantityInStock INT NOT NULL DEFAULT 0,
  category VARCHAR(100),
  modelType VARCHAR(100),
  brand VARCHAR(100),
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  partImage VARCHAR(255),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_Id)
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  orderId INT AUTO_INCREMENT PRIMARY KEY,
  user_Id INT NOT NULL,
  orderDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('PENDING','APPROVED','REJECTED','COMPLETED') NOT NULL DEFAULT 'PENDING',
  totalAmount DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (user_Id) REFERENCES users(user_Id)
);

-- Order details table
CREATE TABLE IF NOT EXISTS orderdetails (
  orderDetailsID INT AUTO_INCREMENT PRIMARY KEY,
  orderId INT NOT NULL,
  sparePart_Id INT NOT NULL,
  quantity INT NOT NULL,
  pricePerUnit DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (orderId) REFERENCES orders(orderId),
  FOREIGN KEY (sparePart_Id) REFERENCES spareparts(sparePart_Id)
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

-- Insert sample admin user
INSERT IGNORE INTO admin (admin_Id, role_id, admin_name, email, password, phone, isActive) VALUES
  (1, 3, 'System Admin', 'admin@spims.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '1234567890', 1);

-- Insert sample supplier
INSERT IGNORE INTO suppliers (supplier_Id, role_id, supplier_name, email, password, phone, state, city, isActive) VALUES
  (1, 2, 'AutoParts Supplier', 'supplier@autoparts.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '9876543210', 'Maharashtra', 'Mumbai', 1);

-- Insert sample spare parts
INSERT IGNORE INTO spareparts (sparePart_Id, supplier_id, sparePartName, sparePartType, quantityInStock, category, modelType, brand, price, description) VALUES
  (1, 1, 'Brake Shoe', 'Brake Component', 60, 'Braking System', 'Commuter Bikes', 'Honda', 450.00, 'Durable rear brake shoe for commuter bikes'),
  (2, 1, 'Oil Filter', 'Filter', 90, 'Engine', '150cc-250cc', 'Bajaj', 280.00, 'Compact oil filter for 150cc-250cc bikes'),
  (3, 1, 'Air Filter', 'Filter', 100, 'Engine', 'Universal', 'TVS', 320.00, 'High-efficiency air filter for better mileage'),
  (4, 1, 'Clutch Plate Kit', 'Clutch Component', 40, 'Transmission', 'Sport Bikes', 'Yamaha', 850.00, 'Smooth engagement clutch plate kit'),
  (5, 1, 'Spark Plug', 'Ignition', 150, 'Ignition System', 'Universal', 'NGK', 180.00, 'Iridium spark plug for quick ignition'),
  (6, 1, 'Fuel Pump', 'Fuel System', 25, 'Fuel System', '200cc+', 'KTM', 1200.00, 'High-pressure fuel pump for 200cc+ bikes'),
  (7, 1, 'Alternator Coil', 'Electrical', 35, 'Electrical System', 'Universal', 'Bosch', 650.00, 'High output alternator coil');


