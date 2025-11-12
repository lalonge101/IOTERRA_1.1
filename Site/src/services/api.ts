import { API_BASE_URL, type ApiResponse, type Leitura, type Dispositivo, type Estatisticas, type EstatisticasDispositivo } from '@/config/api';

/**
 * Classe para fazer requisições à API do backend
 */
class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  /**
   * Método genérico para fazer requisições
   */
  private async request<T>(
    action: string,
    method: 'GET' | 'POST' = 'GET',
    body?: any
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseUrl}?acao=${action}`;
      
      const options: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
      };

      if (body && method === 'POST') {
        options.body = JSON.stringify(body);
      }

      const response = await fetch(url, options);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ApiResponse<T> = await response.json();
      
      if (data.status === 'error') {
        throw new Error(data.message);
      }

      return data;
    } catch (error) {
      console.error('Erro na requisição:', error);
      throw error;
    }
  }

  /**
   * Consultar últimas leituras
   */
  async getLeituras(dispositivo?: string, limite: number = 50): Promise<Leitura[]> {
    try {
      const params = new URLSearchParams();
      if (dispositivo) params.append('dispositivo', dispositivo);
      params.append('limite', limite.toString());
      
      const url = `${this.baseUrl}?acao=consultar_leituras&${params.toString()}`;
      const response = await fetch(url);
      const data: ApiResponse<Leitura[]> = await response.json();
      
      if (data.status === 'error') {
        throw new Error(data.message);
      }

      return data.dados || [];
    } catch (error) {
      console.error('Erro ao buscar leituras:', error);
      throw error;
    }
  }

  /**
   * Consultar dispositivos
   */
  async getDispositivos(): Promise<Dispositivo[]> {
    try {
      const data = await this.request<Dispositivo[]>('consultar_dispositivos', 'GET');
      return data.dados || [];
    } catch (error) {
      console.error('Erro ao buscar dispositivos:', error);
      throw error;
    }
  }

  /**
   * Obter estatísticas gerais
   */
  async getEstatisticas(): Promise<Estatisticas> {
    try {
      const data = await this.request<Estatisticas>('estatisticas', 'GET');
      return data.dados as Estatisticas;
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      throw error;
    }
  }

  /**
   * Obter estatísticas de um dispositivo específico
   */
  async getEstatisticasDispositivo(idDispositivo: string): Promise<EstatisticasDispositivo> {
    try {
      const url = `${this.baseUrl}?acao=estatisticas_dispositivo&dispositivo=${encodeURIComponent(idDispositivo)}`;
      const response = await fetch(url);
      const data: ApiResponse<EstatisticasDispositivo> = await response.json();
      
      if (data.status === 'error') {
        throw new Error(data.message);
      }

      return data.dados as EstatisticasDispositivo;
    } catch (error) {
      console.error('Erro ao buscar estatísticas do dispositivo:', error);
      throw error;
    }
  }

  /**
   * Testar conexão com a API
   */
  async testarConexao(): Promise<boolean> {
    try {
      const data = await this.request<any>('testar', 'GET');
      return data.status === 'success';
    } catch (error) {
      console.error('Erro ao testar conexão:', error);
      return false;
    }
  }

  /**
   * Calcular porcentagem de umidade baseado no valor do sensor
   * (mesma lógica do Arduino)
   */
  calcularPorcentagemUmidade(valor: number): number {
    const VALOR_MUITO_UMIDO = 1650;
    const VALOR_UMIDO = 2000;
    const VALOR_RAZOAVEL = 2700;
    const VALOR_SECO = 3600;
    const VALOR_MAXIMO_SENSOR = 4095;

    let porcentagem: number;

    if (valor <= VALOR_MUITO_UMIDO) {
      // 0 a 1650 → 100% a 80%
      porcentagem = 100.0 - (valor / VALOR_MUITO_UMIDO) * 20.0;
    } else if (valor <= VALOR_UMIDO) {
      // 1651 a 2000 → 80% a 60%
      porcentagem = 80.0 - ((valor - VALOR_MUITO_UMIDO) / (VALOR_UMIDO - VALOR_MUITO_UMIDO)) * 20.0;
    } else if (valor <= VALOR_RAZOAVEL) {
      // 2001 a 2700 → 60% a 40%
      porcentagem = 60.0 - ((valor - VALOR_UMIDO) / (VALOR_RAZOAVEL - VALOR_UMIDO)) * 20.0;
    } else if (valor <= VALOR_SECO) {
      // 2701 a 3600 → 40% a 20%
      porcentagem = 40.0 - ((valor - VALOR_RAZOAVEL) / (VALOR_SECO - VALOR_RAZOAVEL)) * 20.0;
    } else {
      // 3601 a 4095 → 20% a 0%
      porcentagem = 20.0 - ((valor - VALOR_SECO) / (VALOR_MAXIMO_SENSOR - VALOR_SECO)) * 20.0;
    }

    // Garantir que está entre 0 e 100
    if (porcentagem < 0) porcentagem = 0;
    if (porcentagem > 100) porcentagem = 100;

    return Math.round(porcentagem * 10) / 10; // Arredondar para 1 casa decimal
  }

  /**
   * Classificar umidade baseado na porcentagem
   */
  classificarUmidade(porcentagem: number): string {
    if (porcentagem >= 80) return 'Muito úmido';
    else if (porcentagem >= 60) return 'Úmido';
    else if (porcentagem >= 40) return 'Razoável';
    else if (porcentagem >= 20) return 'Seco';
    else return 'Muito seco';
  }
}

// Exportar instância singleton
export const apiService = new ApiService();

