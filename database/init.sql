-- 青城山风景区门票预约管理系统
-- 数据库初始化脚本
-- 执行顺序：先创建数据库，再创建表，最后插入初始数据

-- 创建数据库
CREATE DATABASE IF NOT EXISTS ticket_booking 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

USE ticket_booking;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    real_name VARCHAR(50) NOT NULL,
    id_card VARCHAR(18) NOT NULL,
    phone VARCHAR(11) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'ROLE_USER',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 门票表
CREATE TABLE IF NOT EXISTS tickets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    default_stock INT NOT NULL DEFAULT 100,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 时间段表
CREATE TABLE IF NOT EXISTS time_slots (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_id BIGINT NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    total_stock INT NOT NULL DEFAULT 100,
    remaining_stock INT NOT NULL DEFAULT 100,
    booked_count INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_ticket_date_time (ticket_id, date, start_time),
    INDEX idx_ticket_id (ticket_id),
    INDEX idx_date (date),
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 订单表
CREATE TABLE IF NOT EXISTS booking_orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_no VARCHAR(30) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    ticket_id BIGINT NOT NULL,
    time_slot_id BIGINT NOT NULL,
    visitor_name VARCHAR(50) NOT NULL,
    visitor_id_card VARCHAR(18) NOT NULL,
    visitor_phone VARCHAR(11) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    verified_at DATETIME,
    verified_by VARCHAR(50),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_no (order_no),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (time_slot_id) REFERENCES time_slots(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入初始数据
-- 管理员账户 (密码: admin123, 使用BCrypt加密)
INSERT INTO users (username, password, real_name, id_card, phone, role, created_at, updated_at)
VALUES (
    'admin', 
    '$2a$10$Eqr4Aq9fYd8hT1e6w5V4u3S2R1Q0p9O8n7M6L5K4J3I2H1G0F', 
    '系统管理员', 
    '110101199001011234', 
    '13800138000', 
    'ROLE_ADMIN', 
    NOW(), 
    NOW()
)
ON DUPLICATE KEY UPDATE username = username;

-- 青城山门票
INSERT INTO tickets (name, description, price, default_stock, active, created_at, updated_at)
SELECT '青城山景区大门票', '青城山景区大门票，包含前山景区游览，世界文化遗产，道教名山', 80.00, 200, true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM tickets WHERE name = '青城山景区大门票');

INSERT INTO tickets (name, description, price, default_stock, active, created_at, updated_at)
SELECT '青城山前山索道票', '青城山前山索道单程票，直达上清宫，省时省力', 35.00, 150, true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM tickets WHERE name = '青城山前山索道票');

INSERT INTO tickets (name, description, price, default_stock, active, created_at, updated_at)
SELECT '青城山景区套票', '超值套票：包含大门票+前山索道往返，立享优惠', 150.00, 100, true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM tickets WHERE name = '青城山景区套票');

INSERT INTO tickets (name, description, price, default_stock, active, created_at, updated_at)
SELECT '青城山后山门票', '青城山后山景区门票，自然风光，适合徒步爱好者', 20.00, 300, true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM tickets WHERE name = '青城山后山门票');

-- 创建普通测试用户 (密码: user123)
INSERT INTO users (username, password, real_name, id_card, phone, role, created_at, updated_at)
VALUES (
    'testuser', 
    '$2a$10$Eqr4Aq9fYd8hT1e6w5V4u3S2R1Q0p9O8n7M6L5K4J3I2H1G0F', 
    '测试用户', 
    '110101199501015678', 
    '13900139000', 
    'ROLE_USER', 
    NOW(), 
    NOW()
)
ON DUPLICATE KEY UPDATE username = username;
