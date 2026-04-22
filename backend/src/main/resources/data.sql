-- 数据库初始化脚本
-- 青城山风景区门票预约管理系统

-- 注意：此脚本仅在jpa.hibernate.ddl-auto=create或create-drop时执行
-- 或者您可以手动执行此脚本

-- 创建管理员账户 (密码: admin123)
INSERT INTO users (username, password, real_name, id_card, phone, role, created_at, updated_at)
VALUES ('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5E', '系统管理员', '110101199001011234', '13800138000', 'ROLE_ADMIN', NOW(), NOW())
ON DUPLICATE KEY UPDATE username = username;

-- 创建青城山门票
INSERT INTO tickets (name, description, price, default_stock, active, created_at, updated_at)
SELECT '青城山景区大门票', '青城山景区大门票，包含前山景区游览', 80.00, 200, true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM tickets WHERE name = '青城山景区大门票');

INSERT INTO tickets (name, description, price, default_stock, active, created_at, updated_at)
SELECT '青城山前山索道票', '青城山前山索道单程票', 35.00, 150, true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM tickets WHERE name = '青城山前山索道票');

INSERT INTO tickets (name, description, price, default_stock, active, created_at, updated_at)
SELECT '青城山景区套票', '包含大门票+前山索道往返', 150.00, 100, true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM tickets WHERE name = '青城山景区套票');

-- 注意：时间段数据将通过API动态生成，或在应用启动时自动生成
