#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* ssid = "Galaxy S9e03a";
const char* password = "jujuamo21";

WebServer server(80);
const int sensorPin = 34;

// CONFIGURAÇÕES ATUALIZADAS - URL ÚNICA
const char* serverURL = "http://seu-servidor.com/ioterra_api.php?acao=salvar_umidade";
const char* idDispositivo = "ESP32_UMIDADE";

// Constantes para conversão
// Range do ADC do ESP32: 0-4095
// Valores de referência baseados na classificação original:
const int VALOR_MUITO_UMIDO = 1650;    // <= 1650 = Muito úmido
const int VALOR_UMIDO = 2000;          // <= 2000 = Úmido
const int VALOR_RAZOAVEL = 2700;       // <= 2700 = Razoável
const int VALOR_SECO = 3600;           // <= 3600 = Seco
const int VALOR_MAXIMO_SENSOR = 4095;  // > 3600 = Muito seco

// Função para converter valor do sensor para porcentagem (0-100%)
// Porcentagem representa o nível de umidade do solo
// Baseado nos valores de referência do código original
float calcularPorcentagemUmidade(int valor) {
  float porcentagem;
  
  // Mapear linearmente baseado nos valores de referência
  // Valores baixos = mais úmido = porcentagem alta
  if (valor <= VALOR_MUITO_UMIDO) {
    // 0 a 1650 → 100% a 80%
    porcentagem = 100.0 - ((float)valor / VALOR_MUITO_UMIDO) * 20.0;
  } else if (valor <= VALOR_UMIDO) {
    // 1651 a 2000 → 80% a 60%
    porcentagem = 80.0 - ((float)(valor - VALOR_MUITO_UMIDO) / (VALOR_UMIDO - VALOR_MUITO_UMIDO)) * 20.0;
  } else if (valor <= VALOR_RAZOAVEL) {
    // 2001 a 2700 → 60% a 40%
    porcentagem = 60.0 - ((float)(valor - VALOR_UMIDO) / (VALOR_RAZOAVEL - VALOR_UMIDO)) * 20.0;
  } else if (valor <= VALOR_SECO) {
    // 2701 a 3600 → 40% a 20%
    porcentagem = 40.0 - ((float)(valor - VALOR_RAZOAVEL) / (VALOR_SECO - VALOR_RAZOAVEL)) * 20.0;
  } else {
    // 3601 a 4095 → 20% a 0%
    porcentagem = 20.0 - ((float)(valor - VALOR_SECO) / (VALOR_MAXIMO_SENSOR - VALOR_SECO)) * 20.0;
  }
  
  // Garantir que está entre 0 e 100
  if (porcentagem < 0) porcentagem = 0;
  if (porcentagem > 100) porcentagem = 100;
  
  return porcentagem;
}

// Classificar umidade baseado na porcentagem
String classificarUmidade(float porcentagem) {
  if (porcentagem >= 80) return "Muito úmido";
  else if (porcentagem >= 60) return "Úmido";
  else if (porcentagem >= 40) return "Razoável";
  else if (porcentagem >= 20) return "Seco";
  else return "Muito seco";
}

void enviarParaBancoDados(int valor, float porcentagem, String categoria) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
    DynamicJsonDocument doc(1024);
    doc["id_dispositivo"] = idDispositivo;
    doc["valor_umidade"] = valor;
    doc["porcentagem_umidade"] = porcentagem;
    doc["categoria"] = categoria;
    
    String jsonString;
    serializeJson(doc, jsonString);
    
    // URL ÚNICA - usando o mesmo arquivo PHP
    http.begin(serverURL);
    http.addHeader("Content-Type", "application/json");
    
    int httpResponseCode = http.POST(jsonString);
    
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("✅ Dados enviados: " + String(httpResponseCode));
      Serial.println("📊 Resposta: " + response);
    } else {
      Serial.println("❌ Erro ao enviar: " + String(httpResponseCode));
    }
    
    http.end();
  }
}

void handleRoot() {
  String html = "<!DOCTYPE html><html><head><meta charset='UTF-8'>";
  html += "<title>Sensor de Umidade - IoTerra</title>";
  html += "<meta name='viewport' content='width=device-width, initial-scale=1'>";
  html += "<style>";
  html += "body { font-family: Arial, sans-serif; text-align: center; margin: 20px; background: #f0f8ff; }";
  html += ".container { background: white; padding: 30px; border-radius: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); max-width: 500px; margin: 0 auto; }";
  html += ".valor { font-size: 4em; color: #2c3e50; margin: 20px 0; font-weight: bold; }";
  html += ".porcentagem { font-size: 1.2em; color: #7f8c8d; margin: 5px 0; }";
  html += ".categoria { font-size: 1.8em; font-weight: bold; padding: 15px; border-radius: 10px; margin: 10px 0; }";
  html += ".muito-umido { background: #3498db; color: white; }";
  html += ".umido { background: #2ecc71; color: white; }";
  html += ".razoavel { background: #f39c12; color: white; }";
  html += ".seco { background: #e67e22; color: white; }";
  html += ".muito-seco { background: #e74c3c; color: white; }";
  html += ".status { color: #666; margin: 10px 0; }";
  html += ".barra-umidade { width: 100%; height: 30px; background: #ecf0f1; border-radius: 15px; margin: 15px 0; overflow: hidden; }";
  html += ".barra-preenchimento { height: 100%; background: linear-gradient(90deg, #3498db, #2ecc71); transition: width 0.5s; border-radius: 15px; }";
  html += "</style>";
  html += "<script>";
  html += "function atualizarDados() {";
  html += "fetch('/umidade').then(r => r.json()).then(data => {";
  html += "const porcentagem = data.porcentagem.toFixed(1);";
  html += "document.getElementById('porcentagem').innerText = porcentagem + '%';";
  html += "document.getElementById('barra').style.width = porcentagem + '%';";
  html += "const catElem = document.getElementById('categoria');";
  html += "catElem.innerText = data.categoria;";
  html += "catElem.className = 'categoria ' + data.categoria.toLowerCase().replace(/ /g, '-');";
  html += "document.getElementById('hora').innerText = new Date().toLocaleString();";
  html += "});";
  html += "}";
  html += "setInterval(atualizarDados, 2000);";
  html += "atualizarDados();";
  html += "</script></head><body>";
  html += "<div class='container'>";
  html += "<h1>🌱 IoTerra - Monitoramento</h1>";
  html += "<p class='status'>Dispositivo: <strong>" + String(idDispositivo) + "</strong></p>";
  html += "<p class='status'>IP: " + WiFi.localIP().toString() + "</p>";
  html += "<div class='valor' id='porcentagem'>---%</div>";
  html += "<div class='barra-umidade'><div class='barra-preenchimento' id='barra' style='width: 0%'></div></div>";
  html += "<div id='categoria' class='categoria'>Carregando...</div>";
  html += "<p class='status'>Última atualização: <span id='hora'>--:--:--</span></p>";
  html += "<p class='status'>✅ Dados sendo salvos no banco</p>";
  html += "</div></body></html>";

  server.send(200, "text/html", html);
}

void handleUmidade() {
  int valor = analogRead(sensorPin);
  float porcentagem = calcularPorcentagemUmidade(valor);
  String categoria = classificarUmidade(porcentagem);
  
  // Enviar para banco
  enviarParaBancoDados(valor, porcentagem, categoria);
  
  // Retornar JSON com porcentagem
  String json = "{\"valor\":" + String(valor) + ",\"porcentagem\":" + String(porcentagem, 1) + ",\"categoria\":\"" + categoria + "\"}";
  server.send(200, "application/json", json);
}

void setup() {
  Serial.begin(115200);
  pinMode(sensorPin, INPUT);

  Serial.println("🚀 Iniciando IoTerra...");
  Serial.print("📡 Conectando ao WiFi");
  
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println("\n✅ WiFi conectado!");
  Serial.print("📱 IP: ");
  Serial.println(WiFi.localIP());

  server.on("/", handleRoot);
  server.on("/umidade", handleUmidade);
  server.begin();
  
  Serial.println("🌐 Servidor web iniciado!");
  Serial.println("📊 Enviando dados para: " + String(serverURL));
}

void loop() {
  server.handleClient();
  
  static unsigned long ultimoEnvio = 0;
  if (millis() - ultimoEnvio >= 30000) {
    int valor = analogRead(sensorPin);
    float porcentagem = calcularPorcentagemUmidade(valor);
    String categoria = classificarUmidade(porcentagem);
    enviarParaBancoDados(valor, porcentagem, categoria);
    ultimoEnvio = millis();
    
    Serial.println("🔄 Envio automático - Valor bruto: " + String(valor) + " | Porcentagem: " + String(porcentagem, 1) + "% | " + categoria);
  }
}
// Adicione estas bibliotecas no início se não existirem
#include <WebSocketsClient.h>
#include <SocketIOclient.h>

WebSocketsClient webSocket;

// Configuração do WebSocket (adicionar no setup)
void setupWebSocket() {
  webSocket.begin("seu-servidor.com", 8080, "/");
  webSocket.onEvent(webSocketEvent);
  webSocket.setReconnectInterval(5000);
}

void webSocketEvent(WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      Serial.println("WebSocket desconectado");
      break;
    case WStype_CONNECTED:
      Serial.println("WebSocket conectado");
      break;
    case WStype_TEXT:
      Serial.printf("Mensagem recebida: %s\n", payload);
      break;
  }
}

// Modifique a função enviarParaBancoDados para enviar via WebSocket também
void enviarParaBancoDados(int valor, float porcentagem, String categoria) {
  // Enviar via HTTP (existente)
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    // ... código existente ...
  }
  
  // Enviar via WebSocket em tempo real
  if (webSocket.isConnected()) {
    DynamicJsonDocument doc(256);
    doc["acao"] = "leitura_tempo_real";
    doc["id_dispositivo"] = idDispositivo;
    doc["valor_umidade"] = valor;
    doc["porcentagem_umidade"] = porcentagem;
    doc["categoria"] = categoria;
    
    String jsonString;
    serializeJson(doc, jsonString);
    webSocket.sendTXT(jsonString);
  }
}

// No loop(), adicione:
void loop() {
  webSocket.loop();
  // ... código existente ...
}
#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* ssid = "Galaxy S9e03a";
const char* password = "jujuamo21";

WebServer server(80);
const int sensorPin = 34;

// CONFIGURAÇÕES ATUALIZADAS - URL ÚNICA
const char* serverURL = "http://%s/ioterra_api_arduino.php"; // <- replace %s with your server host or IP at compile time
const char* idDispositivo = "ESP32_UMIDADE";

// Constantes para conversão
// Range do ADC do ESP32: 0-4095
// Valores de referência baseados na classificação original:
const int VALOR_MUITO_UMIDO = 1650;    // <= 1650 = Muito úmido
const int VALOR_UMIDO = 2000;          // <= 2000 = Úmido
const int VALOR_RAZOAVEL = 2700;       // <= 2700 = Razoável
const int VALOR_SECO = 3600;           // <= 3600 = Seco
const int VALOR_MAXIMO_SENSOR = 4095;  // > 3600 = Muito seco

// Função para converter valor do sensor para porcentagem (0-100%)
// Porcentagem representa o nível de umidade do solo
// Baseado nos valores de referência do código original
float calcularPorcentagemUmidade(int valor) {
  float porcentagem;
  
  // Mapear linearmente baseado nos valores de referência
  // Valores baixos = mais úmido = porcentagem alta
  if (valor <= VALOR_MUITO_UMIDO) {
    // 0 a 1650 → 100% a 80%
    porcentagem = 100.0 - ((float)valor / VALOR_MUITO_UMIDO) * 20.0;
  } else if (valor <= VALOR_UMIDO) {
    // 1651 a 2000 → 80% a 60%
    porcentagem = 80.0 - ((float)(valor - VALOR_MUITO_UMIDO) / (VALOR_UMIDO - VALOR_MUITO_UMIDO)) * 20.0;
  } else if (valor <= VALOR_RAZOAVEL) {
    // 2001 a 2700 → 60% a 40%
    porcentagem = 60.0 - ((float)(valor - VALOR_UMIDO) / (VALOR_RAZOAVEL - VALOR_UMIDO)) * 20.0;
  } else if (valor <= VALOR_SECO) {
    // 2701 a 3600 → 40% a 20%
    porcentagem = 40.0 - ((float)(valor - VALOR_RAZOAVEL) / (VALOR_SECO - VALOR_RAZOAVEL)) * 20.0;
  } else {
    // 3601 a 4095 → 20% a 0%
    porcentagem = 20.0 - ((float)(valor - VALOR_SECO) / (VALOR_MAXIMO_SENSOR - VALOR_SECO)) * 20.0;
  }
  
  // Garantir que está entre 0 e 100
  if (porcentagem < 0) porcentagem = 0;
  if (porcentagem > 100) porcentagem = 100;
  
  return porcentagem;
}

// Classificar umidade baseado na porcentagem
String classificarUmidade(float porcentagem) {
  if (porcentagem >= 80) return "Muito úmido";
  else if (porcentagem >= 60) return "Úmido";
  else if (porcentagem >= 40) return "Razoável";
  else if (porcentagem >= 20) return "Seco";
  else return "Muito seco";
}

void enviarParaBancoDados(int valor, float porcentagem, String categoria) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
    DynamicJsonDocument doc(1024);
    doc["id_dispositivo"] = idDispositivo;
    doc["valor_umidade"] = valor;
    doc["porcentagem_umidade"] = porcentagem;
    doc["categoria"] = categoria;
    
    String jsonString;
    serializeJson(doc, jsonString);
    
    // URL ÚNICA - usando o mesmo arquivo PHP
    http.begin(serverURL);
    http.addHeader("Content-Type", "application/json");
    
    int httpResponseCode = http.POST(jsonString);
    
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("✅ Dados enviados: " + String(httpResponseCode));
      Serial.println("📊 Resposta: " + response);
    } else {
      Serial.println("❌ Erro ao enviar: " + String(httpResponseCode));
    }
    
    http.end();
  }
}

void handleRoot() {
  String html = "<!DOCTYPE html><html><head><meta charset='UTF-8'>";
  html += "<title>Sensor de Umidade - IoTerra</title>";
  html += "<meta name='viewport' content='width=device-width, initial-scale=1'>";
  html += "<style>";
  html += "body { font-family: Arial, sans-serif; text-align: center; margin: 20px; background: #f0f8ff; }";
  html += ".container { background: white; padding: 30px; border-radius: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); max-width: 500px; margin: 0 auto; }";
  html += ".valor { font-size: 4em; color: #2c3e50; margin: 20px 0; font-weight: bold; }";
  html += ".porcentagem { font-size: 1.2em; color: #7f8c8d; margin: 5px 0; }";
  html += ".categoria { font-size: 1.8em; font-weight: bold; padding: 15px; border-radius: 10px; margin: 10px 0; }";
  html += ".muito-umido { background: #3498db; color: white; }";
  html += ".umido { background: #2ecc71; color: white; }";
  html += ".razoavel { background: #f39c12; color: white; }";
  html += ".seco { background: #e67e22; color: white; }";
  html += ".muito-seco { background: #e74c3c; color: white; }";
  html += ".status { color: #666; margin: 10px 0; }";
  html += ".barra-umidade { width: 100%; height: 30px; background: #ecf0f1; border-radius: 15px; margin: 15px 0; overflow: hidden; }";
  html += ".barra-preenchimento { height: 100%; background: linear-gradient(90deg, #3498db, #2ecc71); transition: width 0.5s; border-radius: 15px; }";
  html += "</style>";
  html += "<script>";
  html += "function atualizarDados() {";
  html += "fetch('/umidade').then(r => r.json()).then(data => {";
  html += "const porcentagem = data.porcentagem.toFixed(1);";
  html += "document.getElementById('porcentagem').innerText = porcentagem + '%';";
  html += "document.getElementById('barra').style.width = porcentagem + '%';";
  html += "const catElem = document.getElementById('categoria');";
  html += "catElem.innerText = data.categoria;";
  html += "catElem.className = 'categoria ' + data.categoria.toLowerCase().replace(/ /g, '-');";
  html += "document.getElementById('hora').innerText = new Date().toLocaleString();";
  html += "});";
  html += "}";
  html += "setInterval(atualizarDados, 2000);";
  html += "atualizarDados();";
  html += "</script></head><body>";
  html += "<div class='container'>";
  html += "<h1>🌱 IoTerra - Monitoramento</h1>";
  html += "<p class='status'>Dispositivo: <strong>" + String(idDispositivo) + "</strong></p>";
  html += "<p class='status'>IP: " + WiFi.localIP().toString() + "</p>";
  html += "<div class='valor' id='porcentagem'>---%</div>";
  html += "<div class='barra-umidade'><div class='barra-preenchimento' id='barra' style='width: 0%'></div></div>";
  html += "<div id='categoria' class='categoria'>Carregando...</div>";
  html += "<p class='status'>Última atualização: <span id='hora'>--:--:--</span></p>";
  html += "<p class='status'>✅ Dados sendo salvos no banco</p>";
  html += "</div></body></html>";

  server.send(200, "text/html", html);
}

void handleUmidade() {
  int valor = analogRead(sensorPin);
  float porcentagem = calcularPorcentagemUmidade(valor);
  String categoria = classificarUmidade(porcentagem);
  
  // Enviar para banco
  enviarParaBancoDados(valor, porcentagem, categoria);
  
  // Retornar JSON com porcentagem
  String json = "{\"valor\":" + String(valor) + ",\"porcentagem\":" + String(porcentagem, 1) + ",\"categoria\":\"" + categoria + "\"}";
  server.send(200, "application/json", json);
}

void setup() {
  Serial.begin(115200);
  pinMode(sensorPin, INPUT);

  Serial.println("🚀 Iniciando IoTerra...");
  Serial.print("📡 Conectando ao WiFi");
  
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println("\n✅ WiFi conectado!");
  Serial.print("📱 IP: ");
  Serial.println(WiFi.localIP());

  server.on("/", handleRoot);
  server.on("/umidade", handleUmidade);
  server.begin();
  
  Serial.println("🌐 Servidor web iniciado!");
  Serial.println("📊 Enviando dados para: " + String(serverURL));
}

void loop() {
  server.handleClient();
  
  static unsigned long ultimoEnvio = 0;
  if (millis() - ultimoEnvio >= 30000) {
    int valor = analogRead(sensorPin);
    float porcentagem = calcularPorcentagemUmidade(valor);
    String categoria = classificarUmidade(porcentagem);
    enviarParaBancoDados(valor, porcentagem, categoria);
    ultimoEnvio = millis();
    
    Serial.println("🔄 Envio automático - Valor bruto: " + String(valor) + " | Porcentagem: " + String(porcentagem, 1) + "% | " + categoria);
  }
}
// Adicione estas bibliotecas no início se não existirem
#include <WebSocketsClient.h>
#include <SocketIOclient.h>

WebSocketsClient webSocket;

// Configuração do WebSocket (adicionar no setup)
void setupWebSocket() {
  webSocket.begin("seu-servidor.com", 8080, "/");
  webSocket.onEvent(webSocketEvent);
  webSocket.setReconnectInterval(5000);
}

void webSocketEvent(WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      Serial.println("WebSocket desconectado");
      break;
    case WStype_CONNECTED:
      Serial.println("WebSocket conectado");
      break;
    case WStype_TEXT:
      Serial.printf("Mensagem recebida: %s\n", payload);
      break;
  }
}

// Modifique a função enviarParaBancoDados para enviar via WebSocket também
void enviarParaBancoDados(int valor, float porcentagem, String categoria) {
  // Enviar via HTTP (existente)
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    // ... código existente ...
  }
  
  // Enviar via WebSocket em tempo real
  if (webSocket.isConnected()) {
    DynamicJsonDocument doc(256);
    doc["acao"] = "leitura_tempo_real";
    doc["id_dispositivo"] = idDispositivo;
    doc["valor_umidade"] = valor;
    doc["porcentagem_umidade"] = porcentagem;
    doc["categoria"] = categoria;
    
    String jsonString;
    serializeJson(doc, jsonString);
    webSocket.sendTXT(jsonString);
  }
}

// No loop(), adicione:
void loop() {
  webSocket.loop();
  // ... código existente ...
}

// Helper: envia leitura ao servidor (HTTP POST JSON)
void enviarLeituraAoServidor(const String &idDispositivo, float valor, float porcentagem, const String &categoria) {
  if ((WiFi.status() == WL_CONNECTED)) {
    HTTPClient http;
    String url = String(serverURL); // ensure serverURL points to endpoint (without ?acao)
    http.begin(url);
    http.addHeader("Content-Type", "application/json");
    StaticJsonDocument<200> doc;
    doc["id_dispositivo"] = idDispositivo;
    doc["valor_umidade"] = valor;
    doc["porcentagem_umidade"] = porcentagem;
    doc["categoria"] = categoria;
    String payload;
    serializeJson(doc, payload);
    int httpCode = http.POST(payload);
    if (httpCode > 0) {
      String resp = http.getString();
      Serial.print("POST resposta:"); Serial.println(resp);
    } else {
      Serial.print("Erro HTTP: "); Serial.println(httpCode);
    }
    http.end();
  } else {
    Serial.println("WiFi não conectado - não foi possível enviar leitura");
  }
}
