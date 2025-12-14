// /app/api/transactions/route.ts
import { NextRequest, NextResponse } from "next/server";
import { toTransactionResponseDTOArray } from "@/lib/utils/transaction-converter";
import prisma from "@/lib/prisma/client";

// Mock de autenticação
const MOCK_USER_ID = "cmj66ocph0000zcw6hhskcpib";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Parâmetros de filtro com valores padrão
    const tipo = searchParams.get("tipo") || "TODOS";
    const categoria = searchParams.get("categoria") || "todas";
    const mes = searchParams.get("mes");
    const ano = searchParams.get("ano");
    const recorrente = searchParams.get("recorrente");
    const parcelada = searchParams.get("parcelada");
    const busca = searchParams.get("busca") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "100");

    // Construir filtros WHERE de forma mais simples
    const where: any = {
      userId: MOCK_USER_ID,
    };

    // Aplica filtros apenas se não for "TODOS" ou "todas"
    if (tipo !== "TODOS") {
      where.tipo = tipo;
    }

    if (categoria !== "todas") {
      where.categoria = categoria.toUpperCase();
    }

    // Filtro por mês/ano (funcionalidade principal da sua tela)
    if (mes && ano) {
      const startDate = new Date(parseInt(ano), parseInt(mes) - 1, 1);
      const endDate = new Date(parseInt(ano), parseInt(mes), 0, 23, 59, 59);

      where.data = {
        gte: startDate,
        lte: endDate,
      };
    }

    // Filtros booleanos
    if (recorrente !== null) {
      where.recorrente = recorrente === "true";
    }

    if (parcelada !== null) {
      where.parcelada = parcelada === "true";
    }

    // Busca textual
    if (busca) {
      where.OR = [
        { descricao: { contains: busca, mode: "insensitive" } },
        { origem: { contains: busca, mode: "insensitive" } },
      ];
    }

    // Buscar transações
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { data: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ]);

    // Converter para DTO
    const transactionsDTO = toTransactionResponseDTOArray(transactions);

    // Calcular totais de forma mais simples
    const totalEntradas = transactionsDTO
      .filter((t) => t.tipo === "ENTRADA")
      .reduce((sum, t) => sum + t.valor, 0);

    const totalSaidas = transactionsDTO
      .filter((t) => t.tipo === "SAIDA")
      .reduce((sum, t) => sum + t.valor, 0);

    // Retornar DTO diretamente no body (simplificado)
    return NextResponse.json(
      {
        transactions: transactionsDTO,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1,
        },
        summary: {
          totalTransactions: total,
          totalEntradas,
          totalSaidas,
          saldo: totalEntradas - totalSaidas,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro ao buscar transações:", error);

    return NextResponse.json(
      {
        transactions: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 100,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
        summary: {
          totalTransactions: 0,
          totalEntradas: 0,
          totalSaidas: 0,
          saldo: 0,
        },
      },
      { status: 500 }
    );
  }
}
