<?php
// Simple IoTerra API for Arduino POSTing humidity readings
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Database configuration - CHANGE THESE to your actual values
define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'Ioterra');
define('DB_USER', 'root');
define('DB_PASS', '');

// Create PDO connection
function getPDO() {
    $dsn = 'mysql:host='.DB_HOST.';dbname='.DB_NAME.';charset=utf8mb4';
    $options = [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES=>false];
    return new PDO($dsn, DB_USER, DB_PASS, $options);
}

function enviarResposta($status, $message, $dados=null) {
    echo json_encode(['status'=>$status,'message'=>$message,'timestamp'=>date('c'),'dados'=>$dados]);
    exit;
}

// Read action
$acao = isset($_REQUEST['acao']) ? $_REQUEST['acao'] : null;

try {
    if ($acao === 'salvar_umidade' || $_SERVER['REQUEST_METHOD'] === 'POST') {
        // Accept JSON body or form fields
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input) {
            // try POST fields
            $input = $_POST;
        }
        $id_dispositivo = isset($input['id_dispositivo']) ? $input['id_dispositivo'] : (isset($_REQUEST['id_dispositivo'])?$_REQUEST['id_dispositivo']:'ESP32_UMIDADE');
        $valor = isset($input['valor_umidade']) ? floatval($input['valor_umidade']) : (isset($_REQUEST['valor_umidade'])?floatval($_REQUEST['valor_umidade']):null);
        $porcentagem = isset($input['porcentagem_umidade']) ? floatval($input['porcentagem_umidade']) : (isset($_REQUEST['porcentagem_umidade'])?floatval($_REQUEST['porcentagem_umidade']):null);
        $categoria = isset($input['categoria']) ? $input['categoria'] : (isset($_REQUEST['categoria'])?$_REQUEST['categoria']:null);
        $created_at = date('Y-m-d H:i:s');

        if ($valor === null || $porcentagem === null) {
            enviarResposta('error','Parâmetros insuficientes. Envie valor_umidade e porcentagem_umidade');
        }

        $pdo = getPDO();
        // Ensure table exists
        $pdo->exec("CREATE TABLE IF NOT EXISTS leituras_umidade (
            id INT AUTO_INCREMENT PRIMARY KEY,
            id_dispositivo VARCHAR(100) NOT NULL,
            valor_umidade DOUBLE NOT NULL,
            porcentagem_umidade DOUBLE NOT NULL,
            categoria VARCHAR(50) DEFAULT NULL,
            created_at DATETIME NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

        $stmt = $pdo->prepare('INSERT INTO leituras_umidade (id_dispositivo, valor_umidade, porcentagem_umidade, categoria, created_at) VALUES (:id_dispositivo, :valor, :porcentagem, :categoria, :created_at)');
        $stmt->execute([
            ':id_dispositivo'=>$id_dispositivo,
            ':valor'=>$valor,
            ':porcentagem'=>$porcentagem,
            ':categoria'=>$categoria,
            ':created_at'=>$created_at
        ]);
        $insertId = $pdo->lastInsertId();
        enviarResposta('success','Leitura salva com sucesso', ['id'=>$insertId,'created_at'=>$created_at]);
    }

    if ($acao === 'consultar_leituras') {
        $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 20;
        $pdo = getPDO();
        $stmt = $pdo->prepare('SELECT * FROM leituras_umidade ORDER BY created_at DESC LIMIT :lim');
        $stmt->bindValue(':lim',$limit,PDO::PARAM_INT);
        $stmt->execute();
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        enviarResposta('success','OK',$rows);
    }

    // Default response
    enviarResposta('error','Ação inválida');

} catch (Exception $e) {
    enviarResposta('error','Exceção: '.$e->getMessage());
}
?>
