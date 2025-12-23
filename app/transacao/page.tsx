"use client";

import type React from "react";

import { useState, useMemo, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Repeat, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCreateTransaction, useUpdateTransaction, useTransactions } from "@/hooks/useTransactions"; // Adicionar useUpdateTransaction
import {
  convertFormToCreateInput,
  type CreateTransactionFormInput,
  createTransactionFormSchema,
} from "@/lib/schemas/transaction.schema";

// Componentes
import Header from "./Header";
import MainContent from "./MainContent";
import Footer from "./Footer";
import TransactionForm from "./TransactionForm";
import FiltersSheet from "./FilterSheet";
import TransactionDetailSheet from "./TransactionDetailSheet";

// Tipos
export interface Transaction {
  id: string;
  tipo: "entrada" | "saida";
  valor: number;
  data: string;
  descricao: string;
  categoria: string;
  tipoPagamento: string;
  parcelada: boolean;
  parcelaAtual?: number;
  totalParcelas?: number;
  recorrente: boolean;
  origem?: string;
}

interface Filters {
  tipo: string;
  categoria: string;
  recorrente: boolean | null;
  parcelado: boolean | null;
  busca: string;
}

// Tipos
export interface Transaction {
  id: string;
  tipo: "entrada" | "saida";
  valor: number;
  data: string;
  descricao: string;
  categoria: string;
  tipoPagamento: string;
  parcelada: boolean;
  parcelaAtual?: number;
  totalParcelas?: number;
  recorrente: boolean;
  origem?: string;
}

interface Filters {
  tipo: string;
  categoria: string;
  recorrente: boolean | null;
  parcelado: boolean | null;
  busca: string;
}


// Mapeamentos
export const categoriaIcons: Record<string, React.ElementType> = {
  alimentacao: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  transporte: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 004 0m-4 0a2 2 0 014 0m6 0a2 2 0 004 0m-4 0a2 2 0 014 0" />
    </svg>
  ),
  moradia: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  ),
  lazer: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  saude: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
  educacao: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M12 14l9-5-9-5-9 5 9 5z" />
      <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
    </svg>
  ),
  outros: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
    </svg>
  ),
  salario: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  freelance: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
};

export const categoriaColors: Record<string, string> = {
  alimentacao: "from-orange-500 to-amber-500",
  transporte: "from-blue-500 to-cyan-500",
  moradia: "from-purple-500 to-violet-500",
  lazer: "from-pink-500 to-rose-500",
  saude: "from-emerald-500 to-green-500",
  educacao: "from-indigo-500 to-blue-500",
  outros: "from-gray-500 to-slate-500",
  salario: "from-emerald-500 to-green-500",
  freelance: "from-emerald-500 to-green-500",
};

export const categoriaLabels: Record<string, string> = {
  alimentacao: "Alimentação",
  transporte: "Transporte",
  moradia: "Moradia",
  lazer: "Lazer",
  saude: "Saúde",
  educacao: "Educação",
  outros: "Outros",
  salario: "Salário",
  freelance: "Freelance",
};

export const tipoLabels: Record<string, string> = {
  dinheiro: "Dinheiro",
  cartao: "Cartão",
  recorrente: "Recorrente",
  fixo: "Fixo",
  unico: "Único",
  boleto: "Boleto",
  transferencia: "Transferência",
};

// Função para converter dados da API para o formato do frontend
export function convertApiTransactionToFrontend(apiTransaction: any): Transaction {
  return {
    id: apiTransaction.id,
    tipo: apiTransaction.tipo.toLowerCase() as "entrada" | "saida",
    valor: apiTransaction.valor,
    data: apiTransaction.data.split("T")[0],
    descricao: apiTransaction.descricao,
    categoria: apiTransaction.categoria.toLowerCase(),
    tipoPagamento: apiTransaction.tipoPagamento.toLowerCase(),
    parcelada: apiTransaction.parcelada,
    parcelaAtual: apiTransaction.parcelaAtual || undefined,
    totalParcelas: apiTransaction.totalParcelas || undefined,
    recorrente: apiTransaction.recorrente,
    origem: apiTransaction.origem || undefined,
  };
}

function TransacaoPageContent() {
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction(); // Adicionar hook de update
  const isMobile = useIsMobile();
  const searchParams = useSearchParams();
  const hasAppliedFilters = useRef(false);

  // Estados principais
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [filters, setFilters] = useState<Filters>({
    tipo: "todos",
    categoria: "todas",
    recorrente: null,
    parcelado: null,
    busca: "",
  });

  // Estados de UI
  const [isNewTransactionOpen, setIsNewTransactionOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [detailViewOpen, setDetailViewOpen] = useState(false);
  const [editingTransactionId, setEditingTransactionId] = useState<string | null>(null); // Novo estado para controlar o ID da transação sendo editada

  // Dados do formulário
  const [formData, setFormData] = useState<CreateTransactionFormInput>({
    tipo: "saida",
    valor: "",
    dataDaCompra: "",
    descricao: "",
    categoria: "",
    tipoPagamento: "",
    parcelada: false,
    totalParcelas: "",
    parcelasPagas: "0",
    recorrente: false,
    origem: "",
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Usar o hook de transações
  const {
    transactions: transacoesDaAPI,
    isLoading,
    isError,
    error,
    refetch,
    isEmpty,
  } = useTransactions({
    mes: currentMonth.getMonth() + 1,
    ano: currentMonth.getFullYear(),
  });

  // Converter transações da API
  const transacoesFormatadas = useMemo(() => {
    return transacoesDaAPI.map(convertApiTransactionToFrontend);
  }, [transacoesDaAPI]);

  // Aplicar filtros da URL
  useEffect(() => {
    if (hasAppliedFilters.current) return;
    hasAppliedFilters.current = true;

    const recorrenteParam = searchParams.get("recorrente");
    const parceladoParam = searchParams.get("parcelado");
    const categoriaParam = searchParams.get("categoria");
    const tipoParam = searchParams.get("tipo");

    if (recorrenteParam || parceladoParam || categoriaParam || tipoParam) {
      setFilters((prev) => ({
        ...prev,
        recorrente:
          recorrenteParam === "true"
            ? true
            : recorrenteParam === "false"
              ? false
              : null,
        parcelado:
          parceladoParam === "true"
            ? true
            : parceladoParam === "false"
              ? false
              : null,
        categoria: categoriaParam || "todas",
        tipo: tipoParam || "todos",
      }));
    }
  }, [searchParams]);

  // Filtrar transações
  const transacoesFiltradas = useMemo(() => {
    return transacoesFormatadas.filter((t) => {
      const transactionDate = new Date(t.data);
      const isSameMonth =
        transactionDate.getMonth() === currentMonth.getMonth() &&
        transactionDate.getFullYear() === currentMonth.getFullYear();

      if (!isSameMonth) return false;
      if (filters.tipo !== "todos" && t.tipo !== filters.tipo) return false;
      if (filters.categoria !== "todas" && t.categoria !== filters.categoria)
        return false;
      if (filters.recorrente !== null && t.recorrente !== filters.recorrente)
        return false;
      if (filters.parcelado !== null && t.parcelada !== filters.parcelado)
        return false;

      if (filters.busca) {
        const search = filters.busca.toLowerCase();
        return (
          t.descricao.toLowerCase().includes(search) ||
          t.categoria.toLowerCase().includes(search) ||
          (t.origem && t.origem.toLowerCase().includes(search))
        );
      }

      return true;
    });
  }, [transacoesFormatadas, currentMonth, filters]);

  // Calcular total mensal
  const totalMensal = useMemo(() => {
    return transacoesFiltradas.reduce((acc, t) => {
      return t.tipo === "entrada" ? acc + t.valor : acc - t.valor;
    }, 0);
  }, [transacoesFiltradas]);

  // Funções de navegação
  const navigateMonth = (direction: number) => {
    setCurrentMonth((prev) => {
      return new Date(prev.getFullYear(), prev.getMonth() + direction, 1);
    });
  };

  const clearFilters = () => {
    setFilters({
      tipo: "todos",
      categoria: "todas",
      recorrente: null,
      parcelado: null,
      busca: "",
    });
    window.history.replaceState(null, "", window.location.pathname);
  };

  const hasActiveFilters =
    filters.tipo !== "todos" ||
    filters.categoria !== "todas" ||
    filters.recorrente !== null ||
    filters.parcelado !== null ||
    filters.busca !== "";

  // Função para visualizar transação
  const handleViewTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setDetailViewOpen(true);
  };

  // Função para editar transação a partir dos detalhes
  const handleEditFromDetail = () => {
    if (!selectedTransaction) return;

    setFormData({
      tipo: selectedTransaction.tipo,
      valor: selectedTransaction.valor.toString(),
      dataDaCompra: selectedTransaction.data,
      descricao: selectedTransaction.descricao,
      categoria: selectedTransaction.categoria,
      tipoPagamento: selectedTransaction.tipoPagamento,
      parcelada: selectedTransaction.parcelada,
      totalParcelas: selectedTransaction.totalParcelas?.toString() || "",
      parcelasPagas: selectedTransaction.parcelaAtual
        ? (selectedTransaction.parcelaAtual - 1).toString()
        : "0",
      recorrente: selectedTransaction.recorrente,
      origem: selectedTransaction.origem || "",
    });
    setEditingTransactionId(selectedTransaction.id); // Setar o ID da transação sendo editada
    setDetailViewOpen(false);
    setIsNewTransactionOpen(true);
  };

  // Função para editar transação diretamente da lista
  const handleEditTransaction = (transaction: Transaction) => {
    setFormData({
      tipo: transaction.tipo,
      valor: transaction.valor.toString(),
      dataDaCompra: transaction.data,
      descricao: transaction.descricao,
      categoria: transaction.categoria,
      tipoPagamento: transaction.tipoPagamento,
      parcelada: transaction.parcelada,
      totalParcelas: transaction.totalParcelas?.toString() || "",
      parcelasPagas: transaction.parcelaAtual
        ? (transaction.parcelaAtual - 1).toString()
        : "0",
      recorrente: transaction.recorrente,
      origem: transaction.origem || "",
    });
    setSelectedTransaction(transaction);
    setEditingTransactionId(transaction.id); // Setar o ID da transação sendo editada
    setIsNewTransactionOpen(true);
  };

  // Submissão do formulário
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const validationResult = createTransactionFormSchema.safeParse(formData);

    if (!validationResult.success) {
      const errors: Record<string, string> = {};
      validationResult.error.errors.forEach((error) => {
        if (error.path[0]) {
          errors[error.path[0].toString()] = error.message;
        }
      });
      setFormErrors(errors);
      return;
    }

    try {
      const transactionData = convertFormToCreateInput(validationResult.data);

      if (editingTransactionId) {
        // Modo edição: usar updateTransaction
        await updateTransaction.mutateAsync({
          id: editingTransactionId,
          data: transactionData,
        });
        console.log("Transação atualizada com sucesso");
      } else {
        // Modo criação: usar createTransaction
        await createTransaction.mutateAsync(transactionData);
        console.log("Transação criada com sucesso");
      }

      // Limpar formulário e estados
      setFormData({
        tipo: "saida",
        valor: "",
        dataDaCompra: "",
        descricao: "",
        categoria: "",
        tipoPagamento: "",
        parcelada: false,
        totalParcelas: "",
        parcelasPagas: "0",
        recorrente: false,
        origem: "",
      });
      setSelectedTransaction(null);
      setEditingTransactionId(null); // Limpar o ID de edição
      setIsNewTransactionOpen(false);
    } catch (error) {
      console.error("Error processing transaction:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Erro ao processar transação. Tente novamente."
      );
    }
  };

  // Estados de loading e error
  if (isLoading) {
    return (
      <div className="h-svh flex flex-col items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-foreground/70">
            Carregando transações...
          </p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="h-svh flex flex-col items-center justify-center bg-background">
        <div className="text-center max-w-md p-6">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Erro ao carregar transações
          </h3>
          <p className="text-sm text-foreground/60 mb-4">
            {error?.message || "Ocorreu um erro inesperado"}
          </p>
          <Button
            onClick={() => refetch()}
            className="bg-gradient-to-r from-cyan-500 to-purple-500"
          >
            <Repeat className="w-4 h-4 mr-2" />
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-svh overflow-hidden bg-background flex flex-col pb-16 md:pb-0">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        {/* HEADER */}
        <Header
          onNewTransaction={() => setIsNewTransactionOpen(true)}
          isEmpty={isEmpty}
          currentMonth={currentMonth}
        />

        {/* MAIN CONTENT */}
        <MainContent
          currentMonth={currentMonth}
          transactions={transacoesFiltradas}
          totalMensal={totalMensal}
          filters={filters}
          onMonthChange={navigateMonth}
          onFilterChange={setFilters}
          onViewTransaction={handleViewTransaction}
          onEditTransaction={handleEditTransaction}
          onClearFilters={clearFilters}
          hasActiveFilters={hasActiveFilters}
          onOpenFilters={() => setFiltersOpen(true)}
          isEmpty={isEmpty}
        />

        {/* FOOTER */}
        <Footer
          transactionCount={transacoesFiltradas.length}
          total={totalMensal}
        />

        {/* TRANSACTION FORM SHEET */}
        <TransactionForm
          isOpen={isNewTransactionOpen}
          onOpenChange={(open: any) => {
            setIsNewTransactionOpen(open);
            if (!open) {
              setSelectedTransaction(null);
              setEditingTransactionId(null); // Limpar o ID de edição ao fechar
              setFormData({
                tipo: "saida",
                valor: "",
                dataDaCompra: "",
                descricao: "",
                categoria: "",
                tipoPagamento: "",
                parcelada: false,
                totalParcelas: "",
                parcelasPagas: "0",
                recorrente: false,
                origem: "",
              });
              setFormErrors({});
            }
          }}
          formData={formData}
          formErrors={formErrors}
          onFormDataChange={setFormData}
          onFormErrorsChange={setFormErrors}
          onSubmit={handleSubmit}
          isEditing={!!editingTransactionId} // Usar o estado editingTransactionId para controlar se está editando
          isMobile={isMobile}
        // isPending={createTransaction.isPending || updateTransaction.isPending} // Adicionar estado de loading
        />

        {/* FILTERS SHEET */}
        <FiltersSheet
          isOpen={filtersOpen}
          onOpenChange={setFiltersOpen}
          filters={filters}
          onFiltersChange={setFilters}
          onClearFilters={clearFilters}
        />

        {/* TRANSACTION DETAIL SHEET */}
        <TransactionDetailSheet
          isOpen={detailViewOpen}
          onOpenChange={setDetailViewOpen}
          transaction={selectedTransaction}
          onEdit={handleEditFromDetail}
          isMobile={isMobile}
        />
      </div>
    </div>
  );
}

export default function TransacaoPage() {
  return (
    <Suspense
      fallback={
        <div className="h-svh flex flex-col items-center justify-center bg-background">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-semibold text-foreground/70">
              Carregando...
            </p>
          </div>
        </div>
      }
    >
      <TransacaoPageContent />
    </Suspense>
  );
}