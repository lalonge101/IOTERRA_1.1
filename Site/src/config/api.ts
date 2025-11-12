// Configuração da API
// Altere esta URL para o endereço do seu servidor PHP
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/ioterra_api_arduino.php';

// Tipos de resposta da API
export interface ApiResponse<T> {
  status: 'success' | 'error';
  message: string;
  timestamp: string;
  dados: T;
}

// Tipos de dados
export interface Leitura {
  id: number;
  id_dispositivo: string;
  valor_umidade: number;
  porcentagem_umidade?: number;
  categoria: string;
  data_leitura: string;
  ip_origem?: string;
}

export interface Dispositivo {
  id: number;
  id_dispositivo: string;
  nome: string;
  tipo_sensor: string;
  localizacao: string | null;
  status: 'online' | 'offline' | 'manutencao';
  data_cadastro: string;
  ultima_conexao: string | null;
}

export interface EstatisticasCategoria {
  categoria: string;
  total: number;
  media_valor: number;
  menor_valor: number;
  maior_valor: number;
}

export interface Estatisticas {
  total_dispositivos: number;
  dispositivos_online: number;
  total_leituras: number;
  ultima_leitura: string | null;
  estatisticas_por_categoria: EstatisticasCategoria[];
}

export interface EstatisticasDispositivo {
  total_leituras: number;
  media_umidade: number;
  menor_umidade: number;
  maior_umidade: number;
  primeira_leitura: string | null;
  ultima_leitura: string | null;
  leituras_por_categoria: Array<{
    categoria: string;
    total: number;
  }>;
}

