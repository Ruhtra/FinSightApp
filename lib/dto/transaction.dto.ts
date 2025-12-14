// /lib/dto/transaction.dto.ts

// DTO de entrada para criação/atualização (futuro)
export interface CreateTransactionDTO {
  tipo: "ENTRADA" | "SAIDA";
  valor: number;
  data: Date | string;
  descricao: string;
  categoria: string;
  tipoPagamento: string;
  parcelada?: boolean;
  parcelaAtual?: number | null;
  totalParcelas?: number | null;
  recorrente?: boolean;
  origem?: string | null;
}

// DTO de resposta para listagem
export interface TransactionResponseDTO {
  id: string;
  tipo: "ENTRADA" | "SAIDA";
  valor: number;
  data: string; // ISO string
  descricao: string;
  categoria: string;
  tipoPagamento: string;
  parcelada: boolean;
  parcelaAtual: number | null;
  totalParcelas: number | null;
  recorrente: boolean;
  origem: string | null;
  createdAt: string;
  updatedAt: string;
}

// DTO para filtros (futuro)
export interface TransactionFiltersDTO {
  tipo?: "ENTRADA" | "SAIDA" | "TODOS";
  categoria?: string;
  dataInicio?: string;
  dataFim?: string;
  recorrente?: boolean;
  parcelada?: boolean;
  busca?: string;
  mes?: number;
  ano?: number;
  page?: number;
  limit?: number;
}

// DTO para resposta paginada (futuro)
export interface PaginatedResponseDTO<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
