import React, { useState, useEffect, useCallback } from "react";
// Importações de ícones Lucide mantidas, mas usando a sintaxe React
import { LogOut, Droplets, Wifi, WifiOff, MapPin, Clock, RefreshCw, AlertCircle } from "lucide-react";

// --- INÍCIO: MOCKS e TIPOS PARA TORNAR O CÓDIGO AUTOCONTIDO ---

// Definição interna dos tipos
interface User {
  name?: string;
  email: string;
}
interface Leitura {
  id: string;
  id_dispositivo: string;
  valor_umidade: number;
  categoria: 'Muito úmido' | 'Úmido' | 'Razoável' | 'Seco' | 'Muito seco' | string;
  data_leitura: string;
  porcentagem_umidade?: number;
}
interface Dispositivo {
  id: string;
  id_dispositivo: string;
  nome: string;
  localizacao: string;
  status: 'online' | 'offline';
  ultima_conexao: string;
}
interface EstatisticasCategoria {
  categoria: string;
  total: number;
  media_valor: number;
}
interface Estatisticas {
  total_dispositivos: number;
  dispositivos_online: number;
  total_leituras: number;
  ultima_leitura: string;
  estatisticas_por_categoria: EstatisticasCategoria[];
}

// Mock do hook useToast
const useToast = () => ({
  toast: ({ title, description, variant }: any) => {
    console.log(`[TOAST - ${variant?.toUpperCase() || 'INFO'}]: ${title} - ${description}`);
  },
});

// Mock do hook useNavigate
const useNavigate = () => (path: string) => {
  console.log(`NAVIGATING TO: ${path}`);
  // Em um ambiente real, faria a navegação.
};

// Mock do apiService (Simulando o backend)
const mockApiService = {
  calcularPorcentagemUmidade: (valor: number) => {
    // Conversão de 0-4095 (onde 0 é mais úmido e 4095 mais seco) para porcentagem (0% seco, 100% úmido)
    const maxVal = 4095;
    const minVal = 0;
    const percentage = 100 - Math.min(100, Math.max(0, ((valor - minVal) / (maxVal - minVal)) * 100));
    return percentage;
  },
  getLeituras: async (deviceId: string | undefined, limit: number): Promise<Leitura[]> => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simula delay da API
    const now = new Date();
    const mockData = [
      { id: 'l1', id_dispositivo: 'ESP-001', valor_umidade: 1200, categoria: 'Úmido', data_leitura: new Date(now.getTime() - 10000).toISOString() },
      { id: 'l2', id_dispositivo: 'ESP-002', valor_umidade: 3500, categoria: 'Muito seco', data_leitura: new Date(now.getTime() - 60000).toISOString() },
      { id: 'l3', id_dispositivo: 'ESP-001', valor_umidade: 2500, categoria: 'Razoável', data_leitura: new Date(now.getTime() - 120000).toISOString() },
      { id: 'l4', id_dispositivo: 'ESP-003', valor_umidade: 500, categoria: 'Muito úmido', data_leitura: new Date(now.getTime() - 180000).toISOString() },
      { id: 'l5', id_dispositivo: 'ESP-001', valor_umidade: 1800, categoria: 'Úmido', data_leitura: new Date(now.getTime() - 240000).toISOString() },
    ].map(l => ({
      ...l,
      porcentagem_umidade: mockApiService.calcularPorcentagemUmidade(l.valor_umidade),
    }));
    return mockData.slice(0, limit);
  },
  getDispositivos: async (): Promise<Dispositivo[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const now = new Date();
    return [
      { id: 'd1', id_dispositivo: 'ESP-001', nome: 'Horta Fundos', localizacao: 'Lat: -23.5, Lon: -46.6', status: 'online', ultima_conexao: new Date(now.getTime() - 5000).toISOString() },
      { id: 'd2', id_dispositivo: 'ESP-002', nome: 'Jardim Entrada', localizacao: 'Lat: -23.4, Lon: -46.5', status: 'online', ultima_conexao: new Date(now.getTime() - 30000).toISOString() },
      { id: 'd3', id_dispositivo: 'ESP-003', nome: 'Planta Sala', localizacao: 'Varanda', status: 'offline', ultima_conexao: new Date(now.getTime() - 3600000).toISOString() },
    ];
  },
  getEstatisticas: async (): Promise<Estatisticas> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      total_dispositivos: 3,
      dispositivos_online: 2,
      total_leituras: 1542,
      ultima_leitura: new Date().toISOString(),
      estatisticas_por_categoria: [
        { categoria: 'Muito úmido', total: 400, media_valor: 400 },
        { categoria: 'Úmido', total: 600, media_valor: 1500 },
        { categoria: 'Razoável', total: 300, media_valor: 2500 },
        { categoria: 'Seco', total: 150, media_valor: 3200 },
        { categoria: 'Muito seco', total: 92, media_valor: 3800 },
      ],
    };
  },
};
const apiService = mockApiService;

// Mockups dos componentes Shadcn/ui com Tailwind puro
const Button = ({ variant = 'default', size = 'default', onClick, disabled, className, children }: any) => {
    const baseStyle = "inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none shadow-md";
    let style = "";

    switch (variant) {
        case 'outline':
            style = "border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-800 dark:text-white";
            break;
        case 'secondary':
            style = "bg-red-500 text-white hover:bg-red-600";
            break;
        case 'default':
        default:
            style = "bg-blue-600 text-white hover:bg-blue-700";
            break;
    }

    let padding = "h-10 py-2 px-4";
    if (size === 'sm') {
        padding = "h-9 px-3";
    }

    return (
        <button
            className={`${baseStyle} ${style} ${padding} ${className}`}
            onClick={onClick}
            disabled={disabled}
        >
            {children}
        </button>
    );
};

const Card = ({ className, children }: any) => (
    <div className={`rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-lg ${className}`}>
        {children}
    </div>
);
const CardHeader = ({ children }: any) => <div className="flex flex-col space-y-1.5 p-6">{children}</div>;
const CardTitle = ({ className, children }: any) => <h3 className={`text-xl font-bold leading-none tracking-tight ${className}`}>{children}</h3>;
const CardContent = ({ className, children }: any) => <div className={`p-6 pt-0 ${className}`}>{children}</div>;
const Badge = ({ className, children }: any) => {
    // Usamos o className para cores dinâmicas
    const baseStyle = "inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold transition-colors shadow-sm";
    return (
        <div className={`${baseStyle} ${className}`}>
            {children}
        </div>
    );
};
// --- FIM: MOCKS e TIPOS ---


const App = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [currentReading, setCurrentReading] = useState<Leitura | null>(null);
  const [lastReadings, setLastReadings] = useState<Leitura[]>([]);
  const [devices, setDevices] = useState<Dispositivo[]>([]);
  const [categoryStats, setCategoryStats] = useState<EstatisticasCategoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [estatisticas, setEstatisticas] = useState<Estatisticas | null>(null);
  // Estado para a funcionalidade de "Tempo Real" solicitada no snippet
  const [isRealTime, setIsRealTime] = useState(true);

  // Intervalo de atualização: 10s se Tempo Real, 30s caso contrário
  const getIntervalTime = useCallback(() => (isRealTime ? 10000 : 30000), [isRealTime]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Carregar dados em paralelo
      const [leituras, dispositivos, stats] = await Promise.all([
        apiService.getLeituras(undefined, 5), // Mocka 5 leituras, mais gerenciável
        apiService.getDispositivos(),
        apiService.getEstatisticas(),
      ]);

      // Atualizar leituras
      if (leituras.length > 0) {
        const ultimaLeitura = leituras[0];
        // Garantir que a porcentagem_umidade exista
        if (ultimaLeitura.porcentagem_umidade === undefined) {
          ultimaLeitura.porcentagem_umidade = apiService.calcularPorcentagemUmidade(ultimaLeitura.valor_umidade);
        }
        setCurrentReading(ultimaLeitura);
        setLastReadings(leituras);
      } else {
         setCurrentReading(null);
         setLastReadings([]);
      }

      // Atualizar dispositivos
      setDevices(dispositivos);

      // Atualizar estatísticas
      setEstatisticas(stats);
      setCategoryStats(stats.estatisticas_por_categoria || []);

      setLoading(false);
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      setError('Erro ao carregar dados. Verifique a conexão com o servidor (ou o mock data).');
      setLoading(false);
      const errorMessage = err instanceof Error ? err.message : "Não foi possível conectar ao servidor";
      toast({
        title: "Erro ao carregar dados",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [toast]); 

  useEffect(() => {
    // Simulação de login para ambiente de arquivo único
    const userData = localStorage.getItem("user");
    if (!userData) {
      const mockUser = { name: "Usuário Mock", email: "mock.user@ioterra.com.br" };
      localStorage.setItem("user", JSON.stringify(mockUser));
      setUser(mockUser);
    } else {
        setUser(JSON.parse(userData));
    }

    loadData();
  }, [loadData]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    const setupInterval = () => {
        clearInterval(interval);
        if (isRealTime) {
            interval = setInterval(() => {
                loadData();
            }, getIntervalTime());
        }
    };

    setupInterval();
    
    return () => clearInterval(interval);
  }, [loadData, getIntervalTime, isRealTime]); // Recalcula o intervalo se a lógica de tempo real mudar

  const toggleRealTime = () => {
    setIsRealTime(prev => {
        const newState = !prev;
        toast({
            title: newState ? "Tempo Real Ativado" : "Tempo Real Desativado",
            description: newState ? "Atualização automática a cada 10 segundos." : "Atualização manual ou a cada 30 segundos (se o interval for mantido).",
        });
        return newState;
    });
  };

  const handleRefresh = () => {
    loadData();
    toast({
      title: "Atualizando dados",
      description: "Buscando informações mais recentes...",
    });
  };

  const getCategoryColor = (categoria: string) => {
    switch (categoria) {
      case "Muito úmido":
        return "bg-blue-600 text-white";
      case "Úmido":
        return "bg-green-600 text-white";
      case "Razoável":
        return "bg-yellow-500 text-black";
      case "Seco":
        return "bg-orange-600 text-white";
      case "Muito seco":
        return "bg-red-600 text-white";
      default:
        return "bg-gray-200 text-gray-800";
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    toast({
      title: "Logout realizado",
      description: "Até logo!",
    });
    navigate("/");
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        return date.toLocaleString("pt-BR", {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    } catch {
        return dateString;
    }
  };

  if (!user) return null;

  // Calcular porcentagem total para estatísticas
  const totalLeiturasCategoria = categoryStats.reduce((acc, stat) => acc + stat.total, 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans">
        {/* Configurações Tailwind/Shadcn para cores e responsividade */}
        <script src="https://cdn.tailwindcss.com"></script>
        <style>{`
            :root {
                --background: 210 40% 96.1%;
                --foreground: 222.2 47.4% 11.2%;
                --card: 0 0% 100%;
                --primary: 221.2 83.2% 53.3%;
            }
            @media (prefers-color-scheme: dark) {
                :root {
                    --background: 224 71% 4%;
                    --foreground: 213 31% 91%;
                    --card: 224 71% 4%;
                    --primary: 217.2 91.2% 59.8%;
                }
            }
            .container { max-width: 1200px; }
        `}</style>

      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-xl sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center">
          <div className="flex items-center gap-3 mb-4 sm:mb-0">
            <Droplets className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">IoTerra</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Monitoramento de Umidade do Solo</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-4">
            
            {/* Botão de Tempo Real (corrigido e integrado) */}
            <Button 
                variant={isRealTime ? "default" : "outline"} 
                onClick={toggleRealTime}
                className={`flex items-center gap-2 ${isRealTime ? 'bg-green-500 hover:bg-green-600 text-white' : 'border-gray-300 hover:bg-gray-100'}`}
                size="sm"
            >
              {isRealTime ? (
                <>
                  <Wifi className="w-4 h-4" />
                  Tempo Real Ativo
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4" />
                  Ativar Tempo Real
                </>
              )}
            </Button>

            {/* Botão Atualizar */}
            <Button variant="outline" size="sm" onClick={handleRefresh} disabled={loading} className="border-gray-300 hover:bg-gray-100">
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
            
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name || user.email}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Usuário logado</p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleLogout} className="bg-red-500 text-white hover:bg-red-600">
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {error && (
          <Card className="mb-6 border-red-500 dark:border-red-600 bg-red-50 dark:bg-red-900/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                <AlertCircle className="w-5 h-5" />
                <p>{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Leitura Atual */}
          <Card className="lg:col-span-1 md:col-span-2 bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-blue-900/30 shadow-2xl border-blue-400 dark:border-blue-600">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <Droplets className="w-6 h-6" />
                Umidade Atual
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading && !currentReading ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">Carregando dados...</p>
                </div>
              ) : currentReading ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-7xl font-extrabold text-blue-800 dark:text-blue-200 mb-2">
                      {currentReading.porcentagem_umidade?.toFixed(1) || apiService.calcularPorcentagemUmidade(currentReading.valor_umidade).toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                      Valor do sensor (ADC): <span className="font-semibold">{currentReading.valor_umidade}</span> (0-4095)
                    </div>
                    <Badge className={`text-lg py-2 px-6 shadow-md ${getCategoryColor(currentReading.categoria)}`}>
                      {currentReading.categoria}
                    </Badge>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-gray-500 dark:text-gray-400 border-t pt-4 mt-4">
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>{formatDate(currentReading.data_leitura)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span>|</span>
                        Dispositivo: <span className="font-mono text-xs">{currentReading.id_dispositivo}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  Nenhuma leitura disponível
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Estatísticas Gerais */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Estatísticas do Sistema</CardTitle>
            </CardHeader>
            <CardContent>
                {loading && !estatisticas ? (
                    <div className="text-center py-8">
                        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-gray-400" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">Carregando estatísticas...</p>
                    </div>
                ) : estatisticas ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-gray-100 dark:bg-gray-700 rounded-xl shadow-inner">
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{estatisticas.total_dispositivos}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Dispositivos</p>
                      </div>
                      <div className="text-center p-4 bg-gray-100 dark:bg-gray-700 rounded-xl shadow-inner">
                        <p className="text-3xl font-bold text-green-600 dark:text-green-400">{estatisticas.dispositivos_online}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Online</p>
                      </div>
                      <div className="text-center p-4 bg-gray-100 dark:bg-gray-700 rounded-xl shadow-inner">
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{estatisticas.total_leituras}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Leituras</p>
                      </div>
                      <div className="text-center p-4 bg-gray-100 dark:bg-gray-700 rounded-xl shadow-inner">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {estatisticas.ultima_leitura ? formatDate(estatisticas.ultima_leitura) : 'N/A'}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Última Leitura</p>
                      </div>
                    </div>
                ) : (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        Nenhuma estatística geral disponível
                    </div>
                )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Últimas 10 Leituras */}
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Leituras (Top 5 Mock)</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && lastReadings.length === 0 ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">Carregando leituras...</p>
                </div>
              ) : lastReadings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300 rounded-tl-lg">ID Dispositivo</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300">Umidade (%)</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300">Valor Sensor</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300">Categoria</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300 rounded-tr-lg">Data/Hora</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lastReadings.map((reading) => {
                        const porcentagem = reading.porcentagem_umidade || apiService.calcularPorcentagemUmidade(reading.valor_umidade);
                        return (
                          <tr key={reading.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                            <td className="py-3 px-4 text-sm font-mono text-gray-500 dark:text-gray-400">{reading.id_dispositivo}</td>
                            <td className="py-3 px-4 text-sm font-bold">{porcentagem.toFixed(1)}%</td>
                            <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-300">{reading.valor_umidade}</td>
                            <td className="py-3 px-4">
                              <Badge className={getCategoryColor(reading.categoria)}>
                                {reading.categoria}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-400">
                              {formatDate(reading.data_leitura)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  Nenhuma leitura disponível
                </div>
              )}
            </CardContent>
          </Card>

          {/* Estatísticas por Categoria */}
          <Card>
            <CardHeader>
              <CardTitle>Leituras por Categoria</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && categoryStats.length === 0 ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">Carregando estatísticas...</p>
                </div>
              ) : categoryStats.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300 rounded-tl-lg">Categoria</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300">Total</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300">Percentual</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300 rounded-tr-lg">Média Valor</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categoryStats.sort((a, b) => b.total - a.total).map((stat) => {
                        const percentage = totalLeiturasCategoria > 0
                          ? ((stat.total / totalLeiturasCategoria) * 100).toFixed(1)
                          : '0.0';
                        return (
                          <tr key={stat.categoria} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                            <td className="py-3 px-4">
                              <Badge className={getCategoryColor(stat.categoria)}>
                                {stat.categoria}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-sm text-right font-medium text-gray-900 dark:text-white">{stat.total}</td>
                            <td className="py-3 px-4 text-sm text-right text-gray-600 dark:text-gray-400">{percentage}%</td>
                            <td className="py-3 px-4 text-sm text-right font-mono text-gray-600 dark:text-gray-400">
                              {stat.media_valor ? stat.media_valor.toFixed(0) : 'N/A'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-gray-300 dark:border-gray-600 font-semibold bg-gray-50 dark:bg-gray-700/50">
                        <td className="py-3 px-4">Total</td>
                        <td className="py-3 px-4 text-right">{totalLeiturasCategoria}</td>
                        <td className="py-3 px-4 text-right">100%</td>
                        <td className="py-3 px-4 text-right text-gray-500 dark:text-gray-400">-</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  Nenhuma estatística disponível
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dispositivos */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Dispositivos Cadastrados ({devices.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && devices.length === 0 ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">Carregando dispositivos...</p>
                </div>
              ) : devices.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px] border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300 rounded-tl-lg">ID</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300">Nome</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300">Localização</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300">Status</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300 rounded-tr-lg">Última Conexão</th>
                      </tr>
                    </thead>
                    <tbody>
                      {devices.map((device) => (
                        <tr key={device.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                          <td className="py-3 px-4 text-sm font-mono text-gray-500 dark:text-gray-400">{device.id_dispositivo}</td>
                          <td className="py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">{device.nome || device.id_dispositivo}</td>
                          <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                            {device.localizacao ? (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-blue-500" />
                                {device.localizacao}
                              </div>
                            ) : (
                              <span className="text-gray-400 dark:text-gray-500">Não especificado</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <Badge
                              className={`flex items-center gap-1 w-fit ${device.status === "online" ? 'bg-green-100 text-green-700 border-green-300 dark:bg-green-900/50 dark:text-green-400' : 'bg-red-100 text-red-700 border-red-300 dark:bg-red-900/50 dark:text-red-400'}`}
                            >
                              {device.status === "online" ? (
                                <Wifi className="w-3 h-3" />
                              ) : (
                                <WifiOff className="w-3 h-3" />
                              )}
                              <span className="capitalize">{device.status}</span>
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(device.ultima_conexao || '')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  Nenhum dispositivo cadastrado
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="container mx-auto px-4 py-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} IoTerra - Sistema de Monitoramento de Umidade do Solo
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Desenvolvido com React, TypeScript e Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;