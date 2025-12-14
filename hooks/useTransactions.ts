// /hooks/useTransactions.ts - Versão ultra simplificada
import { useQuery } from "@tanstack/react-query";
import { TransactionResponseDTO } from "@/lib/dto/transaction.dto";

interface FetchTransactionsParams {
  mes?: number;
  ano?: number;
  tipo?: "ENTRADA" | "SAIDA";
  categoria?: string;
  busca?: string;
}

export function useTransactions(params: FetchTransactionsParams = {}) {
  const queryKey = ["transactions", params];

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      // Adiciona apenas os parâmetros fornecidos
      if (params.mes) queryParams.append("mes", params.mes.toString());
      if (params.ano) queryParams.append("ano", params.ano.toString());
      if (params.tipo) queryParams.append("tipo", params.tipo);
      if (params.categoria) queryParams.append("categoria", params.categoria);
      if (params.busca) queryParams.append("busca", params.busca);

      const url = `/api/transactions?${queryParams.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Erro ao buscar transações");
      }

      return response.json();
    },
    staleTime: 60000, // 1 minuto
  });

  const transactions: TransactionResponseDTO[] = query.data?.transactions || [];
  const summary = query.data?.summary;

  return {
    // Dados
    transactions,
    summary,

    // Estados
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,

    // Utilitários
    isEmpty: !query.isLoading && transactions.length === 0,
    refetch: query.refetch,
  };
}

// Hook para mês atual (sua necessidade principal)
export function useCurrentMonthTransactions() {
  const today = new Date();
  return useTransactions({
    mes: today.getMonth() + 1,
    ano: today.getFullYear(),
  });
}
