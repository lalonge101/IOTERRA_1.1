-- ============================================================
-- BANCO DE DADOS IoTerra - Versão para phpMyAdmin
-- ============================================================
-- Estrutura otimizada para receber dados do sensor de umidade
-- Dispositivo: ESP32 com sensor YL-69
-- Compatível com phpMyAdmin - Sem DELIMITER
-- ============================================================

-- Criar banco de dados
CREATE DATABASE IF NOT EXISTS `Ioterra` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Selecionar o banco
USE `Ioterra`;
-- ============================================================


-- ============================================================
-- PERMISSÕES DE USUÁRIO (OPCIONAL)
-- ============================================================
-- NOTA: Estes comandos requerem privilégios de administrador
-- Se você não tem permissão, pode ignorar esta seção
-- O banco de dados funcionará normalmente sem estas permissões
-- ============================================================
-- 
-- Para conceder permissões, descomente as linhas abaixo:
-- 
-- GRANT ALL PRIVILEGES ON `Ioterra`.* TO 'ifa_a0193143'@'localhost';
-- GRANT ALL PRIVILEGES ON `Ioterra`.* TO 'if0_40193148'@'192.168.%';
-- FLUSH PRIVILEGES;
-- 
-- ============================================================

-- ============================================================
-- TABELA: dispositivos
-- Armazena informações dos dispositivos IoT (ESP32)
-- ============================================================
CREATE TABLE IF NOT EXISTS `dispositivos` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `id_dispositivo` VARCHAR(50) NOT NULL COMMENT 'ID único do dispositivo (ex: ESP32_UMIDADE)',
    `nome` VARCHAR(100) DEFAULT NULL COMMENT 'Nome descritivo do dispositivo',
    `tipo_sensor` VARCHAR(50) DEFAULT 'YL-69' COMMENT 'Tipo de sensor utilizado',
    `localizacao` VARCHAR(100) DEFAULT NULL COMMENT 'Local onde o dispositivo está instalado',
    `status` ENUM('online', 'offline', 'manutencao') DEFAULT 'offline' COMMENT 'Status do dispositivo',
    `data_cadastro` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Data de cadastro do dispositivo',
    `ultima_conexao` TIMESTAMP NULL DEFAULT NULL COMMENT 'Última vez que o dispositivo se conectou',
    `observacoes` TEXT DEFAULT NULL COMMENT 'Observações adicionais sobre o dispositivo',
    PRIMARY KEY (`id`),
    UNIQUE KEY `id_dispositivo` (`id_dispositivo`),
    KEY `idx_status` (`status`),
    KEY `idx_ultima_conexao` (`ultima_conexao`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabela de dispositivos IoT';

-- ============================================================
-- TABELA: leituras_umidade
-- Armazena as leituras do sensor de umidade do solo
-- ============================================================
CREATE TABLE IF NOT EXISTS `leituras_umidade` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `id_dispositivo` VARCHAR(50) NOT NULL COMMENT 'ID do dispositivo que realizou a leitura',
    `valor_umidade` INT(11) NOT NULL COMMENT 'Valor lido do sensor (0-4095 para ESP32)',
    `categoria` VARCHAR(20) NOT NULL COMMENT 'Categoria: Muito úmido, Úmido, Razoável, Seco, Muito seco',
    `data_leitura` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Data e hora da leitura',
    `ip_origem` VARCHAR(45) DEFAULT NULL COMMENT 'IP de origem da leitura',
    PRIMARY KEY (`id`),
    KEY `idx_dispositivo` (`id_dispositivo`),
    KEY `idx_data_leitura` (`data_leitura`),
    KEY `idx_categoria` (`categoria`),
    KEY `idx_valor` (`valor_umidade`),
    CONSTRAINT `fk_leituras_dispositivo` FOREIGN KEY (`id_dispositivo`) 
        REFERENCES `dispositivos` (`id_dispositivo`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabela de leituras de umidade do solo';

-- ============================================================
-- DADOS INICIAIS
-- ============================================================

-- Inserir dispositivo padrão do código Arduino
INSERT INTO `dispositivos` (`id_dispositivo`, `nome`, `tipo_sensor`, `localizacao`, `status`, `observacoes`) 
VALUES ('ESP32_UMIDADE', 'ESP32 Sensor de Umidade', 'YL-69', 'Local padrão', 'offline', 'Dispositivo padrão configurado no código Arduino')
ON DUPLICATE KEY UPDATE `nome` = `nome`;

-- ============================================================
-- DADOS DE EXEMPLO
-- ============================================================

-- Inserir algumas leituras de exemplo
INSERT INTO `leituras_umidade` (`id_dispositivo`, `valor_umidade`, `categoria`, `ip_origem`) VALUES 
('ESP32_UMIDADE', 1500, 'Muito úmido', '192.168.1.100'),
('ESP32_UMIDADE', 1800, 'Úmido', '192.168.1.100'),
('ESP32_UMIDADE', 2500, 'Razoável', '192.168.1.100'),
('ESP32_UMIDADE', 3000, 'Seco', '192.168.1.100'),
('ESP32_UMIDADE', 4000, 'Muito seco', '192.168.1.100');

-- ============================================================
-- VIEWS ÚTEIS
-- ============================================================

-- View: Últimas leituras com informações do dispositivo
CREATE OR REPLACE VIEW `vw_ultimas_leituras` AS
SELECT 
    l.id,
    l.id_dispositivo,
    d.nome as nome_dispositivo,
    d.localizacao,
    l.valor_umidade,
    l.categoria,
    l.data_leitura,
    l.ip_origem,
    d.status as status_dispositivo
FROM leituras_umidade l
LEFT JOIN dispositivos d ON l.id_dispositivo = d.id_dispositivo
ORDER BY l.data_leitura DESC;

-- View: Estatísticas por dispositivo
CREATE OR REPLACE VIEW `vw_estatisticas_dispositivos` AS
SELECT 
    d.id_dispositivo,
    d.nome,
    d.localizacao,
    d.status,
    COUNT(l.id) as total_leituras,
    MIN(l.valor_umidade) as menor_valor,
    MAX(l.valor_umidade) as maior_valor,
    AVG(l.valor_umidade) as media_valor,
    MAX(l.data_leitura) as ultima_leitura,
    d.ultima_conexao
FROM dispositivos d
LEFT JOIN leituras_umidade l ON d.id_dispositivo = l.id_dispositivo
GROUP BY d.id_dispositivo, d.nome, d.localizacao, d.status, d.ultima_conexao;

-- View: Leituras por categoria
CREATE OR REPLACE VIEW `vw_leituras_por_categoria` AS
SELECT 
    categoria,
    COUNT(*) as total,
    MIN(valor_umidade) as valor_minimo,
    MAX(valor_umidade) as valor_maximo,
    AVG(valor_umidade) as valor_medio
FROM leituras_umidade
GROUP BY categoria
ORDER BY valor_medio;

-- ============================================================
-- BANCO DE DADOS CRIADO COM SUCESSO!
-- ============================================================
-- ============================================================
-- TABELA: usuarios
-- ============================================================
CREATE TABLE IF NOT EXISTS usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    perfil ENUM('admin', 'usuario', 'tecnico') DEFAULT 'usuario',
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_login TIMESTAMP NULL,
    ativo BOOLEAN DEFAULT TRUE,
    INDEX idx_email (email),
    INDEX idx_perfil (perfil)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;