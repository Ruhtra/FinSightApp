// /app/api/transactions/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { toTransactionResponseDTO } from "@/lib/utils/transaction-converter";
import prisma from "@/lib/prisma/client";
import { updateTransactionSchema } from "@/lib/schemas/transaction.schema";

// Mock de autenticação
const MOCK_USER_ID = "cmj66ocph0000zcw6hhskcpib";

// IMPORTANTE: Next.js 13+ requer essa exportação
export const dynamic = 'force-dynamic';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = await params;

        if (!id) {
            return NextResponse.json(
                { error: "ID da transação é obrigatório" },
                { status: 400 }
            );
        }

        const transaction = await prisma.transaction.findUnique({
            where: {
                id: id,
                userId: MOCK_USER_ID,
            },
        });

        if (!transaction) {
            return NextResponse.json(
                { error: "Transação não encontrada" },
                { status: 404 }
            );
        }

        const transactionDTO = toTransactionResponseDTO(transaction);

        return NextResponse.json(
            {
                transaction: transactionDTO,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Erro ao buscar transação:", error);

        return NextResponse.json(
            {
                error: "Erro ao buscar transação",
                message: error instanceof Error ? error.message : "Erro desconhecido",
            },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = await params;

        if (!id) {
            return NextResponse.json(
                { error: "ID da transação é obrigatório" },
                { status: 400 }
            );
        }

        const body = await request.json();

        // Validar com Zod
        const validationResult = updateTransactionSchema.safeParse(body);

        if (!validationResult.success) {
            return NextResponse.json(
                {
                    error: "Dados inválidos",
                    details: validationResult.error.format(),
                },
                { status: 400 }
            );
        }

        const data = validationResult.data;

        // Verificar se a transação existe
        const existingTransaction = await prisma.transaction.findUnique({
            where: {
                id: id,
                userId: MOCK_USER_ID,
            },
        });

        if (!existingTransaction) {
            return NextResponse.json(
                { error: "Transação não encontrada" },
                { status: 404 }
            );
        }

        // Preparar dados para atualização
        const updateData: any = {};

        // Adicionar apenas os campos que foram fornecidos
        if (data.tipo !== undefined) updateData.tipo = data.tipo;
        if (data.valor !== undefined) updateData.valor = data.valor;

        if (data.data !== undefined) {
            updateData.data = typeof data.data === "string" ? new Date(data.data) : data.data;
        }

        if (data.descricao !== undefined) updateData.descricao = data.descricao;
        if (data.categoria !== undefined) updateData.categoria = data.categoria;
        if (data.tipoPagamento !== undefined) updateData.tipoPagamento = data.tipoPagamento;
        if (data.parcelada !== undefined) updateData.parcelada = data.parcelada;
        if (data.totalParcelas !== undefined) updateData.totalParcelas = data.totalParcelas;
        if (data.parcelaAtual !== undefined) updateData.parcelaAtual = data.parcelaAtual;
        if (data.recorrente !== undefined) updateData.recorrente = data.recorrente;
        if (data.origem !== undefined) updateData.origem = data.origem;

        // Atualizar transação no banco
        const transaction = await prisma.transaction.update({
            where: {
                id: id,
                userId: MOCK_USER_ID,
            },
            data: updateData,
        });

        // Converter para DTO
        const transactionDTO = toTransactionResponseDTO(transaction);

        return NextResponse.json(
            {
                transaction: transactionDTO,
                message: "Transação atualizada com sucesso",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("[v0] Erro ao atualizar transação:", error);

        return NextResponse.json(
            {
                error: "Erro ao atualizar transação",
                message: error instanceof Error ? error.message : "Erro desconhecido",
            },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;

        if (!id) {
            return NextResponse.json(
                { error: "ID da transação é obrigatório" },
                { status: 400 }
            );
        }

        // Verificar se a transação existe
        const existingTransaction = await prisma.transaction.findUnique({
            where: {
                id: id,
                userId: MOCK_USER_ID,
            },
        });

        if (!existingTransaction) {
            return NextResponse.json(
                { error: "Transação não encontrada" },
                { status: 404 }
            );
        }

        // Deletar transação
        await prisma.transaction.delete({
            where: {
                id: id,
                userId: MOCK_USER_ID,
            },
        });

        return NextResponse.json(
            {
                message: "Transação deletada com sucesso",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("[v0] Erro ao deletar transação:", error);

        return NextResponse.json(
            {
                error: "Erro ao deletar transação",
                message: error instanceof Error ? error.message : "Erro desconhecido",
            },
            { status: 500 }
        );
    }
}