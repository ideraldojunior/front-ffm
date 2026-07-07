import axios, { AxiosError } from 'axios';

/**
 * Cliente de API para comunicação com o backend Spring Boot, usando Axios.
 *
 * ⚠️ AJUSTE AQUI:
 * - Troque BASE_URL pelo endereço real do seu backend (IP da máquina na rede
 *   local, já que o emulador/celular/Expo Web não enxerga "localhost" do
 *   backend se ele rodar em outra máquina/processo).
 *   Ex: 'http://192.168.0.10:8080/api'
 * - Se os nomes dos campos que o backend devolve forem diferentes dos usados
 *   aqui (nome, email, avaliacao, especializacoes, fotoUrl), ajuste a
 *   interface `Prestador` e os pontos onde ela é usada nas telas.
 * - Lembre-se de habilitar CORS no Spring Boot (@CrossOrigin ou uma
 *   configuração global), senão o navegador vai bloquear as requisições.
 */

export const BASE_URL = 'http://192.168.0.10:8080/api';

/**
 * 🧪 MODO MOCK
 * Deixe true para testar a busca/filtro/navegação sem precisar do backend
 * rodando. Agora que a integração real está pronta, o padrão é false —
 * mude para true de novo se precisar simular o banco em algum momento.
 */
export const USE_MOCK = false;

const MOCK_DELAY_MS = 500; // simula latência de rede

export interface Prestador {
  id: number | string;
  nome: string;
  email: string;
  avaliacao: number; // ex: 4.5
  especializacoes: string[];
  fotoUrl?: string; // URL da foto de perfil (se não vier, usamos um placeholder)
}

export interface EnvioServicoPayload {
  prestadorId: number | string;
  descricao: string;
  valor: number;
}

const MOCK_PRESTADORES: Prestador[] = [
  {
    id: 1,
    nome: 'Cleber Santana',
    email: 'cleber@gmail.com',
    avaliacao: 4.5,
    especializacoes: ['Azulejista', 'Pintor'],
    fotoUrl: 'https://i.pravatar.cc/150?img=12',
  },
  {
    id: 2,
    nome: 'Marcos Oliveira',
    email: 'marcos.oliveira@gmail.com',
    avaliacao: 4.8,
    especializacoes: ['Pintor', 'Gesseiro'],
    fotoUrl: 'https://i.pravatar.cc/150?img=13',
  },
  {
    id: 3,
    nome: 'Ana Paula Ferreira',
    email: 'ana.ferreira@gmail.com',
    avaliacao: 4.2,
    especializacoes: ['Eletricista'],
    fotoUrl: 'https://i.pravatar.cc/150?img=45',
  },
  {
    id: 4,
    nome: 'João Pereira',
    email: 'joao.pereira@gmail.com',
    avaliacao: 3.9,
    especializacoes: ['Encanador', 'Azulejista'],
    fotoUrl: 'https://i.pravatar.cc/150?img=33',
  },
  {
    id: 5,
    nome: 'Roberta Lima',
    email: 'roberta.lima@gmail.com',
    avaliacao: 5,
    especializacoes: ['Marceneiro'],
    fotoUrl: 'https://i.pravatar.cc/150?img=48',
  },
];

function simularDelay<T>(valor: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(valor), MOCK_DELAY_MS));
}

// Instância do Axios já configurada com a URL base do backend.
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Traduz um erro do Axios para uma mensagem mais legível, mantendo o erro
 * original no console para debug.
 */
function tratarErroAxios(erro: unknown, mensagemPadrao: string): Error {
  if (axios.isAxiosError(erro)) {
    const axiosError = erro as AxiosError;

    if (axiosError.response) {
      // O backend respondeu, mas com status de erro (400, 404, 500...).
      console.log('Erro de resposta da API:', axiosError.response.status, axiosError.response.data);
      return new Error(`${mensagemPadrao} (status ${axiosError.response.status})`);
    }

    if (axiosError.request) {
      // A requisição foi feita mas não teve resposta (backend fora do ar,
      // IP errado, CORS bloqueando, sem internet...).
      console.log('Sem resposta do backend:', axiosError.message);
      return new Error(`${mensagemPadrao}: não foi possível conectar ao servidor.`);
    }
  }

  console.log('Erro inesperado:', erro);
  return new Error(mensagemPadrao);
}

/**
 * Busca prestadores filtrando por especialização.
 * Se `especializacao` vier vazio, o backend pode optar por devolver todos
 * (ajuste essa regra no controller do Spring conforme preferir).
 */
export async function buscarPrestadores(especializacao: string): Promise<Prestador[]> {
  if (USE_MOCK) {
    const termo = especializacao.trim().toLowerCase();

    const filtrados = !termo
      ? MOCK_PRESTADORES
      : MOCK_PRESTADORES.filter((p) =>
          p.especializacoes.some((esp) => esp.toLowerCase().includes(termo))
        );

    return simularDelay(filtrados);
  }

  try {
    const response = await api.get<Prestador[]>('/prestadores', {
      params: { especializacao },
    });
    return response.data;
  } catch (erro) {
    throw tratarErroAxios(erro, 'Erro ao buscar prestadores');
  }
}

/**
 * Busca os detalhes de um único prestador pelo id.
 */
export async function buscarPrestadorPorId(id: string | number): Promise<Prestador> {
  if (USE_MOCK) {
    const encontrado = MOCK_PRESTADORES.find((p) => String(p.id) === String(id));

    if (!encontrado) {
      throw new Error(`Prestador com id ${id} não encontrado (mock)`);
    }

    return simularDelay(encontrado);
  }

  try {
    const response = await api.get<Prestador>(`/prestadores/${id}`);
    return response.data;
  } catch (erro) {
    throw tratarErroAxios(erro, 'Erro ao buscar prestador');
  }
}

/**
 * Envia a solicitação de serviço (descrição + valor) para um prestador.
 */
export async function enviarServico(payload: EnvioServicoPayload): Promise<void> {
  if (USE_MOCK) {
    console.log('[MOCK] Serviço "enviado":', payload);
    await simularDelay(null);
    return;
  }

  try {
    await api.post('/servicos', payload);
  } catch (erro) {
    throw tratarErroAxios(erro, 'Erro ao enviar serviço');
  }
}