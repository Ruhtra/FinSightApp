// /lib/utils/transaction-converter.ts

import { Transaction } from "@/app/generated/prisma/browser";
import { TransactionResponseDTO } from "@/lib/dto/transaction.dto";

/**
 * Converte uma transação do Prisma para o DTO de resposta
 */
export function toTransactionResponseDTO(
  transaction: Transaction
): TransactionResponseDTO {
  return {
    id: transaction.id,
    tipo: transaction.tipo,
    valor: transaction.valor.toNumber(), // Converte Decimal para number
    data: transaction.data.toISOString(),
    descricao: transaction.descricao,
    categoria: transaction.categoria,
    tipoPagamento: transaction.tipoPagamento,
    parcelada: transaction.parcelada,
    parcelaAtual: transaction.parcelaAtual,
    totalParcelas: transaction.totalParcelas,
    recorrente: transaction.recorrente,
    origem: transaction.origem,
    createdAt: transaction.createdAt.toISOString(),
    updatedAt: transaction.updatedAt.toISOString(),
  };
}

/**
 * Converte múltiplas transações
 */
export function toTransactionResponseDTOArray(
  transactions: Transaction[]
): TransactionResponseDTO[] {
  return transactions.map(toTransactionResponseDTO);
}

/**
 * Formata datas para o frontend (opcional)
 */
export function formatTransactionForFrontend(
  dto: TransactionResponseDTO
): TransactionResponseDTO {
  // Você pode adicionar formatações específicas aqui
  // Ex: converter data para formato brasileiro se necessário
  return {
    ...dto,
    // data: new Date(dto.data).toLocaleDateString('pt-BR') // Se quiser formatar
  };
}
