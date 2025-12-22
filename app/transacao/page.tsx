"use client";

import type React from "react";

import { useState, useMemo, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Repeat,
  Utensils,
  Car,
  Home,
  Gamepad2,
  Heart,
  GraduationCap,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  ArrowUpCircle,
  ArrowDownCircle,
  Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCreateTransaction, useTransactions } from "@/hooks/useTransactions";
import {
  convertFormToCreateInput,
  type CreateTransactionFormInput,
  createTransactionFormSchema,
} from "@/lib/schemas/transaction.schema";

// Tipos
interface Transaction {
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

interface TransactionFormData {
  tipo: "entrada" | "saida";
  valor: string;
  dataDaCompra: string;
  descricao: string;
  categoria: string;
  tipoPagamento: string;
  parcelada: boolean;
  totalParcelas: string;
  parcelasPagas: string;
  recorrente: boolean;
  origem: string;
}

interface Filters {
  tipo: string;
  categoria: string;
  recorrente: boolean | null;
  parcelado: boolean | null;
  busca: string;
}

const categoriaIcons: Record<string, React.ElementType> = {
  alimentacao: Utensils,
  transporte: Car,
  moradia: Home,
  lazer: Gamepad2,
  saude: Heart,
  educacao: GraduationCap,
  outros: MoreHorizontal,
  salario: Briefcase,
  freelance: Briefcase,
};

const categoriaColors: Record<string, string> = {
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

const categoriaLabels: Record<string, string> = {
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

const tipoLabels: Record<string, string> = {
  dinheiro: "Dinheiro",
  cartao: "Cartão",
  recorrente: "Recorrente",
  fixo: "Fixo",
  unico: "Único",
  boleto: "Boleto",
  transferencia: "Transferência",
};

// Função para converter dados da API para o formato do frontend
function convertApiTransactionToFrontend(apiTransaction: any): Transaction {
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

  const isMobile = useIsMobile();
  const searchParams = useSearchParams();
  const hasAppliedFilters = useRef(false);

  // Estado do mês atual
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isNewTransactionOpen, setIsNewTransactionOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<string | null>(
    null
  );
  const [detailViewOpen, setDetailViewOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  // Filtros
  const [filters, setFilters] = useState<Filters>({
    tipo: "todos",
    categoria: "todas",
    recorrente: null,
    parcelado: null,
    busca: "",
  });

  // Usar o hook de transações
  const {
    transactions: transacoesDaAPI,
    isLoading,
    isError,
    error,
    summary,
    refetch,
    isEmpty,
  } = useTransactions({
    mes: currentMonth.getMonth() + 1,
    ano: currentMonth.getFullYear(),
  });

  // Converter transações da API para o formato do frontend
  const transacoesFormatadas = useMemo(() => {
    return transacoesDaAPI.map(convertApiTransactionToFrontend);
  }, [transacoesDaAPI]);

  // Refactored useEffect to use hasAppliedFilters ref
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

  // Calcular gasto por mês para o gráfico
  const gastosPorMes = useMemo(() => {
    const gastos: Record<string, number> = {};
    transacoesFormatadas.forEach((t) => {
      const date = new Date(t.data);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (t.tipo === "saida") {
        gastos[key] = (gastos[key] || 0) + t.valor;
      }
    });
    return gastos;
  }, [transacoesFormatadas]);

  // Máximo global de gastos (referência 100%)
  const maxGasto = useMemo(() => {
    const valores = Object.values(gastosPorMes);
    return valores.length > 0 ? Math.max(...valores, 1) : 1;
  }, [gastosPorMes]);

  // Meses visíveis (2 anteriores, atual, 2 seguintes)
  const visibleMonths = useMemo(() => {
    const months = [];
    for (let i = -2; i <= 2; i++) {
      const date = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + i,
        1
      );
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const gasto = gastosPorMes[key] || 0;
      months.push({
        year: date.getFullYear(),
        month: date.getMonth(),
        label: `${String(date.getMonth() + 1).padStart(2, "0")}/${String(
          date.getFullYear()
        ).slice(-2)}`,
        gasto,
        percent: (gasto / maxGasto) * 100,
        isCurrent: i === 0,
      });
    }
    return months;
  }, [currentMonth, gastosPorMes, maxGasto]);

  // Filtrar transações do mês atual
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

  const totalMensal = useMemo(() => {
    return transacoesFiltradas.reduce((acc, t) => {
      return t.tipo === "entrada" ? acc + t.valor : acc - t.valor;
    }, 0);
  }, [transacoesFiltradas]);

  const navigateMonth = (direction: number) => {
    setCurrentMonth((prev) => {
      const newDate = new Date(
        prev.getFullYear(),
        prev.getMonth() + direction,
        1
      );
      return newDate;
    });
  };

  const monthNames = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

  // Cálculos automáticos do formulário
  const parcelaAtual = formData.parcelada
    ? Number(formData.parcelasPagas || 0) + 1
    : 0;
  const valorParcela =
    formData.parcelada && Number(formData.totalParcelas) > 0
      ? Number(formData.valor) / Number(formData.totalParcelas)
      : 0;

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
      await createTransaction.mutateAsync(transactionData);

      console.log("[v0] Transaction created successfully");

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
      setEditingTransaction(null);
      setIsNewTransactionOpen(false);
    } catch (error) {
      console.error("[v0] Error creating transaction:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Erro ao criar transação. Tente novamente."
      );
    }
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

  // Helper functions for icons and colors
  const getCategoryIcon = (category: string) =>
    categoriaIcons[category] || MoreHorizontal;
  const getCategoryColor = (category: string) =>
    categoriaColors[category] || categoriaColors.outros;

  const handleViewTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setDetailViewOpen(true);
  };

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
    setEditingTransaction(selectedTransaction.id);
    setDetailViewOpen(false);
    setIsNewTransactionOpen(true);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="h-svh flex flex-col items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-foreground/70">
            Carregando transações...
          </p>
          <p className="text-xs text-foreground/40 mt-1">
            Buscando suas transações do mês
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="h-svh flex flex-col items-center justify-center bg-background">
        <div className="text-center max-w-md p-6">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-rose-400" />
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

  // No data state
  if (isEmpty) {
    return (
      <div className="h-svh overflow-hidden bg-background flex flex-col">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-col h-full">
          {/* HEADER */}
          <div className="h-11 flex items-center justify-between px-3 border-b border-foreground/10 shrink-0">
            <h1 className="text-xs font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              TRANSAÇÕES
            </h1>

            <Sheet
              open={isNewTransactionOpen}
              onOpenChange={(open) => {
                setIsNewTransactionOpen(open);
                if (!open) {
                  setEditingTransaction(null);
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
            >
              <SheetTrigger asChild>
                <Button
                  size="sm"
                  className="h-7 text-xs bg-gradient-to-r from-cyan-500 to-purple-500 gap-1 px-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Nova transação
                </Button>
              </SheetTrigger>
              <SheetContent
                side={isMobile ? "bottom" : "right"}
                className={`${
                  isMobile ? "h-[90vh]" : "h-full"
                } bg-background border-t border-foreground/10 flex flex-col p-0`}
              >
                <SheetHeader className="px-3 py-3 border-b border-foreground/10 shrink-0">
                  <SheetTitle className="text-sm font-bold">
                    {editingTransaction ? "Editar Transação" : "Nova Transação"}
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto px-3 py-3">
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <Button
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, tipo: "saida" }))
                        }
                        className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                          formData.tipo === "saida"
                            ? "bg-gradient-to-br from-rose-500/20 to-red-500/10 border-rose-500/50"
                            : "bg-foreground/[0.02] border-foreground/5"
                        }`}
                      >
                        <ArrowDownCircle
                          className={`w-5 h-5 ${
                            formData.tipo === "saida"
                              ? "text-rose-400"
                              : "text-foreground/40"
                          }`}
                        />
                        <span
                          className={`text-sm font-semibold ${
                            formData.tipo === "saida"
                              ? "text-rose-400"
                              : "text-foreground/60"
                          }`}
                        >
                          Saída
                        </span>
                      </Button>

                      <Button
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, tipo: "entrada" }))
                        }
                        className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                          formData.tipo === "entrada"
                            ? "bg-gradient-to-br from-emerald-500/20 to-green-500/10 border-emerald-500/50"
                            : "bg-foreground/[0.02] border-foreground/5"
                        }`}
                      >
                        <ArrowUpCircle
                          className={`w-5 h-5 ${
                            formData.tipo === "entrada"
                              ? "text-emerald-400"
                              : "text-foreground/40"
                          }`}
                        />
                        <span
                          className={`text-sm font-semibold ${
                            formData.tipo === "entrada"
                              ? "text-emerald-400"
                              : "text-foreground/60"
                          }`}
                        >
                          Entrada
                        </span>
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-semibold text-foreground/60">
                          Valor{" "}
                          {formErrors.valor && (
                            <span className="text-rose-400">*</span>
                          )}
                        </Label>
                        <div className="flex items-center gap-1">
                          <span
                            className={`text-sm font-semibold ${
                              formData.tipo === "entrada"
                                ? "text-emerald-400"
                                : "text-cyan-400"
                            }`}
                          >
                            R$
                          </span>
                          <Input
                            type="number"
                            step="0.01"
                            value={formData.valor}
                            onChange={(e) => {
                              setFormData((prev) => ({
                                ...prev,
                                valor: e.target.value,
                              }));
                              if (formErrors.valor) {
                                setFormErrors((prev) => ({
                                  ...prev,
                                  valor: "",
                                }));
                              }
                            }}
                            placeholder="0,00"
                            className={`h-7 text-xs flex-1 ${
                              formErrors.valor
                                ? "border-rose-400 focus-visible:ring-rose-400"
                                : ""
                            }`}
                          />
                        </div>
                        {formErrors.valor && (
                          <p className="text-[10px] text-rose-400 mt-0.5">
                            {formErrors.valor}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[10px] font-semibold text-foreground/60">
                          Data{" "}
                          {formErrors.dataDaCompra && (
                            <span className="text-rose-400">*</span>
                          )}
                        </Label>
                        <Input
                          type="date"
                          value={formData.dataDaCompra}
                          onChange={(e) => {
                            setFormData((prev) => ({
                              ...prev,
                              dataDaCompra: e.target.value,
                            }));
                            if (formErrors.dataDaCompra) {
                              setFormErrors((prev) => ({
                                ...prev,
                                dataDaCompra: "",
                              }));
                            }
                          }}
                          className={`h-7 text-xs ${
                            formErrors.dataDaCompra
                              ? "border-rose-400 focus-visible:ring-rose-400"
                              : ""
                          }`}
                          required
                        />
                        {formErrors.dataDaCompra && (
                          <p className="text-[10px] text-rose-400 mt-0.5">
                            {formErrors.dataDaCompra}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-foreground/60">
                        Descrição
                      </Label>
                      <Input
                        type="text"
                        value={formData.descricao}
                        onChange={(e) => {
                          setFormData((prev) => ({
                            ...prev,
                            descricao: e.target.value,
                          }));
                          if (formErrors.descricao) {
                            setFormErrors((prev) => ({
                              ...prev,
                              descricao: "",
                            }));
                          }
                        }}
                        placeholder="Ex: Salário, Supermercado, etc"
                        className={`h-7 text-xs ${
                          formErrors.descricao
                            ? "border-rose-400 focus-visible:ring-rose-400"
                            : ""
                        }`}
                      />
                      {formErrors.descricao && (
                        <p className="text-[10px] text-rose-400 mt-0.5">
                          {formErrors.descricao}
                        </p>
                      )}
                    </div>

                    {formData.tipo === "entrada" && (
                      <div className="space-y-1">
                        <Label className="text-[10px] font-semibold text-foreground/60 flex items-center gap-1">
                          <Briefcase className="w-3 h-3" />
                          Origem da renda
                        </Label>
                        <Select
                          value={formData.origem}
                          onValueChange={(v) => {
                            setFormData((prev) => ({ ...prev, origem: v }));
                            if (formErrors.origem) {
                              setFormErrors((prev) => ({
                                ...prev,
                                origem: "",
                              }));
                            }
                          }}
                        >
                          <SelectTrigger
                            className={`h-7 text-xs ${
                              formErrors.origem
                                ? "border-rose-400 focus:ring-rose-400"
                                : ""
                            }`}
                          >
                            <SelectValue placeholder="Selecione a origem" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Trabalho 1">
                              Trabalho 1
                            </SelectItem>
                            <SelectItem value="Trabalho 2">
                              Trabalho 2
                            </SelectItem>
                            <SelectItem value="Freelance">Freelance</SelectItem>
                            <SelectItem value="Investimentos">
                              Investimentos
                            </SelectItem>
                            <SelectItem value="Outros">Outros</SelectItem>
                          </SelectContent>
                        </Select>
                        {formErrors.origem && (
                          <p className="text-[10px] text-rose-400 mt-0.5">
                            {formErrors.origem}
                          </p>
                        )}
                      </div>
                    )}

                    {formData.tipo === "saida" && (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <Label className="text-[10px] font-semibold text-foreground/60">
                            Categoria
                          </Label>
                          <Select
                            value={formData.categoria}
                            onValueChange={(v) => {
                              setFormData((prev) => ({
                                ...prev,
                                categoria: v,
                              }));
                              if (formErrors.categoria) {
                                setFormErrors((prev) => ({
                                  ...prev,
                                  categoria: "",
                                }));
                              }
                            }}
                          >
                            <SelectTrigger
                              className={`h-7 text-xs ${
                                formErrors.categoria
                                  ? "border-rose-400 focus:ring-rose-400"
                                  : ""
                              }`}
                            >
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="alimentacao">
                                Alimentação
                              </SelectItem>
                              <SelectItem value="transporte">
                                Transporte
                              </SelectItem>
                              <SelectItem value="moradia">Moradia</SelectItem>
                              <SelectItem value="lazer">Lazer</SelectItem>
                              <SelectItem value="saude">Saúde</SelectItem>
                              <SelectItem value="educacao">Educação</SelectItem>
                              <SelectItem value="outros">Outros</SelectItem>
                            </SelectContent>
                          </Select>
                          {formErrors.categoria && (
                            <p className="text-[10px] text-rose-400 mt-0.5">
                              {formErrors.categoria}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[10px] font-semibold text-foreground/60">
                            Tipo de pagamento
                          </Label>
                          <Select
                            value={formData.tipoPagamento}
                            onValueChange={(v) => {
                              setFormData((prev) => ({
                                ...prev,
                                tipoPagamento: v,
                              }));
                              if (formErrors.tipoPagamento) {
                                setFormErrors((prev) => ({
                                  ...prev,
                                  tipoPagamento: "",
                                }));
                              }
                            }}
                          >
                            <SelectTrigger
                              className={`h-7 text-xs ${
                                formErrors.tipoPagamento
                                  ? "border-rose-400 focus:ring-rose-400"
                                  : ""
                              }`}
                            >
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="dinheiro">Dinheiro</SelectItem>
                              <SelectItem value="cartao">Cartão</SelectItem>
                              <SelectItem value="recorrente">
                                Recorrente
                              </SelectItem>
                              <SelectItem value="fixo">Fixo</SelectItem>
                              <SelectItem value="unico">Único</SelectItem>
                              <SelectItem value="boleto">Boleto</SelectItem>
                            </SelectContent>
                          </Select>
                          {formErrors.tipoPagamento && (
                            <p className="text-[10px] text-rose-400 mt-0.5">
                              {formErrors.tipoPagamento}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {formData.tipo === "saida" && (
                      <>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-foreground/[0.02] border border-foreground/5">
                          <Label className="text-xs font-semibold text-foreground/70">
                            Parcelada?
                          </Label>
                          <Switch
                            checked={formData.parcelada}
                            onCheckedChange={(checked) =>
                              setFormData((prev) => ({
                                ...prev,
                                parcelada: checked,
                              }))
                            }
                          />
                        </div>

                        {formData.parcelada && (
                          <div className="space-y-2 p-2 rounded-lg bg-purple-500/5 border border-purple-500/10">
                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-1">
                                <Label className="text-[10px] font-semibold text-foreground/60">
                                  Total de parcelas
                                </Label>
                                <Input
                                  type="number"
                                  value={formData.totalParcelas}
                                  onChange={(e) => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      totalParcelas: e.target.value,
                                    }));
                                    if (formErrors.totalParcelas) {
                                      setFormErrors((prev) => ({
                                        ...prev,
                                        totalParcelas: "",
                                      }));
                                    }
                                  }}
                                  placeholder="12"
                                  className={`h-7 text-xs ${
                                    formErrors.totalParcelas
                                      ? "border-rose-400 focus-visible:ring-rose-400"
                                      : ""
                                  }`}
                                />
                                {formErrors.totalParcelas && (
                                  <p className="text-[10px] text-rose-400 mt-0.5">
                                    {formErrors.totalParcelas}
                                  </p>
                                )}
                              </div>

                              <div className="space-y-1">
                                <Label className="text-[10px] font-semibold text-foreground/60">
                                  Parcelas pagas
                                </Label>
                                <Input
                                  type="number"
                                  value={formData.parcelasPagas}
                                  onChange={(e) => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      parcelasPagas: e.target.value,
                                    }));
                                    if (formErrors.parcelasPagas) {
                                      setFormErrors((prev) => ({
                                        ...prev,
                                        parcelasPagas: "",
                                      }));
                                    }
                                  }}
                                  placeholder="0"
                                  className={`h-7 text-xs ${
                                    formErrors.parcelasPagas
                                      ? "border-rose-400 focus-visible:ring-rose-400"
                                      : ""
                                  }`}
                                />
                                {formErrors.parcelasPagas && (
                                  <p className="text-[10px] text-rose-400 mt-0.5">
                                    {formErrors.parcelasPagas}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                              <div className="p-1.5 rounded bg-background/60 border border-foreground/5">
                                <div className="text-foreground/50 mb-0.5">
                                  Parcela atual
                                </div>
                                <div className="font-semibold text-cyan-400">
                                  {formData.parcelasPagas
                                    ? Number(formData.parcelasPagas) + 1
                                    : "-"}
                                </div>
                              </div>

                              <div className="p-1.5 rounded bg-background/60 border border-foreground/5">
                                <div className="text-foreground/50 mb-0.5">
                                  Valor parcela
                                </div>
                                <div className="font-semibold text-purple-400">
                                  {formData.valor && formData.totalParcelas
                                    ? `R$ ${(
                                        Number(formData.valor) /
                                        Number(formData.totalParcelas)
                                      ).toFixed(2)}`
                                    : "-"}
                                </div>
                              </div>

                              <div className="p-1.5 rounded bg-background/60 border border-foreground/5">
                                <div className="text-foreground/50 mb-0.5">
                                  Data final
                                </div>
                                <div className="font-semibold text-pink-400">
                                  {formData.dataDaCompra &&
                                  formData.totalParcelas
                                    ? new Date(
                                        new Date(
                                          formData.dataDaCompra
                                        ).setMonth(
                                          new Date(
                                            formData.dataDaCompra
                                          ).getMonth() +
                                            Number(formData.totalParcelas)
                                        )
                                      ).toLocaleDateString("pt-BR", {
                                        month: "2-digit",
                                        year: "2-digit",
                                      })
                                    : "-"}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between p-2 rounded-lg bg-foreground/[0.02] border border-foreground/5">
                          <Label className="text-xs font-semibold text-foreground/70">
                            Recorrente?
                          </Label>
                          <Switch
                            checked={formData.recorrente}
                            onCheckedChange={(checked) =>
                              setFormData((prev) => ({
                                ...prev,
                                recorrente: checked,
                              }))
                            }
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="shrink-0 p-3 border-t border-foreground/10 bg-background">
                  <Button
                    className={`w-full h-10 text-sm font-semibold ${
                      formData.tipo === "entrada"
                        ? "bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600"
                        : "bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                    }`}
                    onClick={handleSubmit}
                  >
                    {editingTransaction
                      ? "Salvar Alterações"
                      : formData.tipo === "entrada"
                      ? "Registrar Entrada"
                      : "Salvar Transação"}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Conteúdo vazio */}
          <div className="flex-1 flex flex-col items-center justify-center px-3">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500/10 to-purple-500/10 flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-foreground/30" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Nenhuma transação encontrada
            </h3>
            <p className="text-sm text-foreground/50 text-center mb-6">
              Você ainda não tem transações para o mês de{" "}
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </p>
            <Button
              onClick={() => setIsNewTransactionOpen(true)}
              className="bg-gradient-to-r from-cyan-500 to-purple-500"
            >
              <Plus className="w-4 h-4 mr-2" />
              Criar primeira transação
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Main content
  return (
    <div className="h-svh overflow-hidden bg-background flex flex-col pb-16 md:pb-0">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        {/* HEADER */}
        <div className="h-11 flex items-center justify-between px-3 border-b border-foreground/10 shrink-0">
          <h1 className="text-xs font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            TRANSAÇÕES
          </h1>

          <Sheet
            open={isNewTransactionOpen}
            onOpenChange={(open) => {
              setIsNewTransactionOpen(open);
              if (!open) {
                setEditingTransaction(null);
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
          >
            <SheetTrigger asChild>
              <Button
                size="sm"
                className="h-7 text-xs bg-gradient-to-r from-cyan-500 to-purple-500 gap-1 px-2"
              >
                <Plus className="w-3.5 h-3.5" />
                Nova transação
              </Button>
            </SheetTrigger>
            <SheetContent
              side={isMobile ? "bottom" : "right"}
              className={`${
                isMobile ? "h-[90vh]" : "h-full"
              } bg-background border-t border-foreground/10 flex flex-col p-0`}
            >
              <SheetHeader className="px-3 py-3 border-b border-foreground/10 shrink-0">
                <SheetTitle className="text-sm font-bold">
                  {editingTransaction ? "Editar Transação" : "Nova Transação"}
                </SheetTitle>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto px-3 py-3">
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <Button
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, tipo: "saida" }))
                      }
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                        formData.tipo === "saida"
                          ? "bg-gradient-to-br from-rose-500/20 to-red-500/10 border-rose-500/50"
                          : "bg-foreground/[0.02] border-foreground/5"
                      }`}
                    >
                      <ArrowDownCircle
                        className={`w-5 h-5 ${
                          formData.tipo === "saida"
                            ? "text-rose-400"
                            : "text-foreground/40"
                        }`}
                      />
                      <span
                        className={`text-sm font-semibold ${
                          formData.tipo === "saida"
                            ? "text-rose-400"
                            : "text-foreground/60"
                        }`}
                      >
                        Saída
                      </span>
                    </Button>

                    <Button
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, tipo: "entrada" }))
                      }
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                        formData.tipo === "entrada"
                          ? "bg-gradient-to-br from-emerald-500/20 to-green-500/10 border-emerald-500/50"
                          : "bg-foreground/[0.02] border-foreground/5"
                      }`}
                    >
                      <ArrowUpCircle
                        className={`w-5 h-5 ${
                          formData.tipo === "entrada"
                            ? "text-emerald-400"
                            : "text-foreground/40"
                        }`}
                      />
                      <span
                        className={`text-sm font-semibold ${
                          formData.tipo === "entrada"
                            ? "text-emerald-400"
                            : "text-foreground/60"
                        }`}
                      >
                        Entrada
                      </span>
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-foreground/60">
                        Valor{" "}
                        {formErrors.valor && (
                          <span className="text-rose-400">*</span>
                        )}
                      </Label>
                      <div className="flex items-center gap-1">
                        <span
                          className={`text-sm font-semibold ${
                            formData.tipo === "entrada"
                              ? "text-emerald-400"
                              : "text-cyan-400"
                          }`}
                        >
                          R$
                        </span>
                        <Input
                          type="number"
                          step="0.01"
                          value={formData.valor}
                          onChange={(e) => {
                            setFormData((prev) => ({
                              ...prev,
                              valor: e.target.value,
                            }));
                            if (formErrors.valor) {
                              setFormErrors((prev) => ({ ...prev, valor: "" }));
                            }
                          }}
                          placeholder="0,00"
                          className={`h-7 text-xs flex-1 ${
                            formErrors.valor
                              ? "border-rose-400 focus-visible:ring-rose-400"
                              : ""
                          }`}
                        />
                      </div>
                      {formErrors.valor && (
                        <p className="text-[10px] text-rose-400 mt-0.5">
                          {formErrors.valor}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-foreground/60">
                        Data{" "}
                        {formErrors.dataDaCompra && (
                          <span className="text-rose-400">*</span>
                        )}
                      </Label>
                      <Input
                        type="date"
                        value={formData.dataDaCompra}
                        onChange={(e) => {
                          setFormData((prev) => ({
                            ...prev,
                            dataDaCompra: e.target.value,
                          }));
                          if (formErrors.dataDaCompra) {
                            setFormErrors((prev) => ({
                              ...prev,
                              dataDaCompra: "",
                            }));
                          }
                        }}
                        className={`h-7 text-xs ${
                          formErrors.dataDaCompra
                            ? "border-rose-400 focus-visible:ring-rose-400"
                            : ""
                        }`}
                        required
                      />
                      {formErrors.dataDaCompra && (
                        <p className="text-[10px] text-rose-400 mt-0.5">
                          {formErrors.dataDaCompra}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] font-semibold text-foreground/60">
                      Descrição
                    </Label>
                    <Input
                      type="text"
                      value={formData.descricao}
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          descricao: e.target.value,
                        }));
                        if (formErrors.descricao) {
                          setFormErrors((prev) => ({ ...prev, descricao: "" }));
                        }
                      }}
                      placeholder="Ex: Salário, Supermercado, etc"
                      className={`h-7 text-xs ${
                        formErrors.descricao
                          ? "border-rose-400 focus-visible:ring-rose-400"
                          : ""
                      }`}
                    />
                    {formErrors.descricao && (
                      <p className="text-[10px] text-rose-400 mt-0.5">
                        {formErrors.descricao}
                      </p>
                    )}
                  </div>

                  {formData.tipo === "entrada" && (
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-foreground/60 flex items-center gap-1">
                        <Briefcase className="w-3 h-3" />
                        Origem da renda
                      </Label>
                      <Select
                        value={formData.origem}
                        onValueChange={(v) => {
                          setFormData((prev) => ({ ...prev, origem: v }));
                          if (formErrors.origem) {
                            setFormErrors((prev) => ({ ...prev, origem: "" }));
                          }
                        }}
                      >
                        <SelectTrigger
                          className={`h-7 text-xs ${
                            formErrors.origem
                              ? "border-rose-400 focus:ring-rose-400"
                              : ""
                          }`}
                        >
                          <SelectValue placeholder="Selecione a origem" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Trabalho 1">Trabalho 1</SelectItem>
                          <SelectItem value="Trabalho 2">Trabalho 2</SelectItem>
                          <SelectItem value="Freelance">Freelance</SelectItem>
                          <SelectItem value="Investimentos">
                            Investimentos
                          </SelectItem>
                          <SelectItem value="Outros">Outros</SelectItem>
                        </SelectContent>
                      </Select>
                      {formErrors.origem && (
                        <p className="text-[10px] text-rose-400 mt-0.5">
                          {formErrors.origem}
                        </p>
                      )}
                    </div>
                  )}

                  {formData.tipo === "saida" && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-semibold text-foreground/60">
                          Categoria
                        </Label>
                        <Select
                          value={formData.categoria}
                          onValueChange={(v) => {
                            setFormData((prev) => ({ ...prev, categoria: v }));
                            if (formErrors.categoria) {
                              setFormErrors((prev) => ({
                                ...prev,
                                categoria: "",
                              }));
                            }
                          }}
                        >
                          <SelectTrigger
                            className={`h-7 text-xs ${
                              formErrors.categoria
                                ? "border-rose-400 focus:ring-rose-400"
                                : ""
                            }`}
                          >
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="alimentacao">
                              Alimentação
                            </SelectItem>
                            <SelectItem value="transporte">
                              Transporte
                            </SelectItem>
                            <SelectItem value="moradia">Moradia</SelectItem>
                            <SelectItem value="lazer">Lazer</SelectItem>
                            <SelectItem value="saude">Saúde</SelectItem>
                            <SelectItem value="educacao">Educação</SelectItem>
                            <SelectItem value="outros">Outros</SelectItem>
                          </SelectContent>
                        </Select>
                        {formErrors.categoria && (
                          <p className="text-[10px] text-rose-400 mt-0.5">
                            {formErrors.categoria}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[10px] font-semibold text-foreground/60">
                          Tipo de pagamento
                        </Label>
                        <Select
                          value={formData.tipoPagamento}
                          onValueChange={(v) => {
                            setFormData((prev) => ({
                              ...prev,
                              tipoPagamento: v,
                            }));
                            if (formErrors.tipoPagamento) {
                              setFormErrors((prev) => ({
                                ...prev,
                                tipoPagamento: "",
                              }));
                            }
                          }}
                        >
                          <SelectTrigger
                            className={`h-7 text-xs ${
                              formErrors.tipoPagamento
                                ? "border-rose-400 focus:ring-rose-400"
                                : ""
                            }`}
                          >
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="dinheiro">Dinheiro</SelectItem>
                            <SelectItem value="cartao">Cartão</SelectItem>
                            <SelectItem value="recorrente">
                              Recorrente
                            </SelectItem>
                            <SelectItem value="fixo">Fixo</SelectItem>
                            <SelectItem value="unico">Único</SelectItem>
                            <SelectItem value="boleto">Boleto</SelectItem>
                          </SelectContent>
                        </Select>
                        {formErrors.tipoPagamento && (
                          <p className="text-[10px] text-rose-400 mt-0.5">
                            {formErrors.tipoPagamento}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {formData.tipo === "saida" && (
                    <>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-foreground/[0.02] border border-foreground/5">
                        <Label className="text-xs font-semibold text-foreground/70">
                          Parcelada?
                        </Label>
                        <Switch
                          checked={formData.parcelada}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              parcelada: checked,
                            }))
                          }
                        />
                      </div>

                      {formData.parcelada && (
                        <div className="space-y-2 p-2 rounded-lg bg-purple-500/5 border border-purple-500/10">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <Label className="text-[10px] font-semibold text-foreground/60">
                                Total de parcelas
                              </Label>
                              <Input
                                type="number"
                                value={formData.totalParcelas}
                                onChange={(e) => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    totalParcelas: e.target.value,
                                  }));
                                  if (formErrors.totalParcelas) {
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      totalParcelas: "",
                                    }));
                                  }
                                }}
                                placeholder="12"
                                className={`h-7 text-xs ${
                                  formErrors.totalParcelas
                                    ? "border-rose-400 focus-visible:ring-rose-400"
                                    : ""
                                }`}
                              />
                              {formErrors.totalParcelas && (
                                <p className="text-[10px] text-rose-400 mt-0.5">
                                  {formErrors.totalParcelas}
                                </p>
                              )}
                            </div>

                            <div className="space-y-1">
                              <Label className="text-[10px] font-semibold text-foreground/60">
                                Parcelas pagas
                              </Label>
                              <Input
                                type="number"
                                value={formData.parcelasPagas}
                                onChange={(e) => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    parcelasPagas: e.target.value,
                                  }));
                                  if (formErrors.parcelasPagas) {
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      parcelasPagas: "",
                                    }));
                                  }
                                }}
                                placeholder="0"
                                className={`h-7 text-xs ${
                                  formErrors.parcelasPagas
                                    ? "border-rose-400 focus-visible:ring-rose-400"
                                    : ""
                                }`}
                              />
                              {formErrors.parcelasPagas && (
                                <p className="text-[10px] text-rose-400 mt-0.5">
                                  {formErrors.parcelasPagas}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                            <div className="p-1.5 rounded bg-background/60 border border-foreground/5">
                              <div className="text-foreground/50 mb-0.5">
                                Parcela atual
                              </div>
                              <div className="font-semibold text-cyan-400">
                                {formData.parcelasPagas
                                  ? Number(formData.parcelasPagas) + 1
                                  : "-"}
                              </div>
                            </div>

                            <div className="p-1.5 rounded bg-background/60 border border-foreground/5">
                              <div className="text-foreground/50 mb-0.5">
                                Valor parcela
                              </div>
                              <div className="font-semibold text-purple-400">
                                {formData.valor && formData.totalParcelas
                                  ? `R$ ${(
                                      Number(formData.valor) /
                                      Number(formData.totalParcelas)
                                    ).toFixed(2)}`
                                  : "-"}
                              </div>
                            </div>

                            <div className="p-1.5 rounded bg-background/60 border border-foreground/5">
                              <div className="text-foreground/50 mb-0.5">
                                Data final
                              </div>
                              <div className="font-semibold text-pink-400">
                                {formData.dataDaCompra && formData.totalParcelas
                                  ? new Date(
                                      new Date(formData.dataDaCompra).setMonth(
                                        new Date(
                                          formData.dataDaCompra
                                        ).getMonth() +
                                          Number(formData.totalParcelas)
                                      )
                                    ).toLocaleDateString("pt-BR", {
                                      month: "2-digit",
                                      year: "2-digit",
                                    })
                                  : "-"}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between p-2 rounded-lg bg-foreground/[0.02] border border-foreground/5">
                        <Label className="text-xs font-semibold text-foreground/70">
                          Recorrente?
                        </Label>
                        <Switch
                          checked={formData.recorrente}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              recorrente: checked,
                            }))
                          }
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="shrink-0 p-3 border-t border-foreground/10 bg-background">
                <Button
                  className={`w-full h-10 text-sm font-semibold ${
                    formData.tipo === "entrada"
                      ? "bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600"
                      : "bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                  }`}
                  onClick={handleSubmit}
                >
                  {editingTransaction
                    ? "Salvar Alterações"
                    : formData.tipo === "entrada"
                    ? "Registrar Entrada"
                    : "Salvar Transação"}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* GRÁFICO DE BARRAS VERTICAL SIMPLES */}
        <div className="px-3 py-2 border-b border-foreground/5">
          <div className="flex items-end justify-center gap-1 h-16">
            {visibleMonths.map((m, idx) => (
              <div
                key={`${m.year}-${m.month}`}
                className="flex flex-col items-center gap-1 flex-1 max-w-[60px]"
              >
                {/* Barra vertical */}
                <div className="w-full h-10 flex items-end">
                  <div
                    className={`w-full rounded-t transition-all duration-300 ${
                      m.isCurrent
                        ? "bg-gradient-to-t from-cyan-500 to-purple-500 shadow-lg shadow-cyan-500/30"
                        : "bg-foreground/10"
                    }`}
                    style={{ height: `${Math.max(m.percent, 4)}%` }}
                  />
                </div>
                {/* Label MM/AA */}
                <span
                  className={`text-[9px] font-medium ${
                    m.isCurrent ? "text-cyan-400" : "text-foreground/40"
                  }`}
                >
                  {m.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* NAVEGAÇÃO POR MÊS */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-foreground/5 bg-background/40">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => navigateMonth(-1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-center">
            <div className="text-sm font-bold text-foreground">
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </div>
            <div className="text-[10px] text-foreground/50">
              Saldo: R${" "}
              {totalMensal.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => navigateMonth(1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* FILTROS */}
        <div className="px-3 py-2 border-b border-foreground/5 space-y-2">
          {/* Busca */}
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-foreground/40" />
            <Input
              placeholder="Buscar transação..."
              value={filters.busca}
              onChange={(e) =>
                setFilters({ ...filters, busca: e.target.value })
              }
              className="h-8 pl-7 text-xs bg-background/60 border-foreground/10"
            />
          </div>

          <div className="flex items-center gap-2">
            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs bg-card/50 border-foreground/10 hover:bg-card hover:border-cyan-500/30 shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 mr-1" />
                  Filtros
                  {(filters.tipo !== "todos" ||
                    filters.categoria !== "todas" ||
                    filters.recorrente !== null ||
                    filters.parcelado !== null) && (
                    <Badge className="ml-1.5 h-4 px-1.5 text-[9px] bg-cyan-500/20 text-cyan-400 border-cyan-500/30">
                      {
                        [
                          filters.tipo !== "todos",
                          filters.categoria !== "todas",
                          filters.recorrente !== null,
                          filters.parcelado !== null,
                        ].filter(Boolean).length
                      }
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent
                side="bottom"
                className="h-[75vh] bg-background/95 backdrop-blur-xl border-t border-foreground/10 px-4"
              >
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <div className="absolute top-0 left-1/4 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl" />
                  <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl" />
                </div>

                <div className="relative z-10 h-full flex flex-col">
                  <SheetHeader className="pb-4 border-b border-foreground/10">
                    <SheetTitle className="text-lg font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                      Filtros Avançados
                    </SheetTitle>
                    <p className="text-xs text-foreground/50 mt-1">
                      Refine sua busca de transações
                    </p>
                  </SheetHeader>

                  <div className="flex-1 overflow-y-auto py-6 space-y-6 px-1">
                    {/* Tipo de Transação */}
                    <div className="space-y-3">
                      <Label className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-2">
                        <div className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-500 to-purple-500" />
                        Tipo de Transação
                      </Label>
                      <Select
                        value={filters.tipo}
                        onValueChange={(value) =>
                          setFilters((prev) => ({ ...prev, tipo: value }))
                        }
                      >
                        <SelectTrigger className="h-11 bg-foreground/5 backdrop-blur border-foreground/10 hover:border-cyan-500/30 transition-all">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todos">
                            Todas as transações
                          </SelectItem>
                          <SelectItem value="entrada">
                            <div className="flex items-center gap-2">
                              <ArrowUpCircle className="w-4 h-4 text-emerald-400" />
                              Apenas Entradas
                            </div>
                          </SelectItem>
                          <SelectItem value="saida">
                            <div className="flex items-center gap-2">
                              <ArrowDownCircle className="w-4 h-4 text-rose-400" />
                              Apenas Saídas
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Categoria */}
                    <div className="space-y-3">
                      <Label className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-2">
                        <div className="w-1 h-4 rounded-full bg-gradient-to-b from-purple-500 to-pink-500" />
                        Categoria
                      </Label>
                      <Select
                        value={filters.categoria}
                        onValueChange={(value) =>
                          setFilters((prev) => ({ ...prev, categoria: value }))
                        }
                      >
                        <SelectTrigger className="h-11 bg-foreground/5 backdrop-blur border-foreground/10 hover:border-purple-500/30 transition-all">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todas">
                            Todas as categorias
                          </SelectItem>
                          <SelectItem value="alimentacao">
                            🍽️ Alimentação
                          </SelectItem>
                          <SelectItem value="transporte">
                            🚗 Transporte
                          </SelectItem>
                          <SelectItem value="moradia">🏠 Moradia</SelectItem>
                          <SelectItem value="lazer">🎮 Lazer</SelectItem>
                          <SelectItem value="saude">❤️ Saúde</SelectItem>
                          <SelectItem value="educacao">🎓 Educação</SelectItem>
                          <SelectItem value="salario">💼 Salário</SelectItem>
                          <SelectItem value="freelance">
                            💼 Freelance
                          </SelectItem>
                          <SelectItem value="outros">⚙️ Outros</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Filtros rápidos */}
                    <div className="space-y-3">
                      <Label className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-2">
                        <div className="w-1 h-4 rounded-full bg-gradient-to-b from-pink-500 to-rose-500" />
                        Filtros Rápidos
                      </Label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              recorrente:
                                prev.recorrente === true ? null : true,
                            }))
                          }
                          className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                            filters.recorrente === true
                              ? "bg-gradient-to-br from-cyan-500/20 to-purple-500/10 border-cyan-500/50 shadow-lg shadow-cyan-500/10"
                              : "bg-foreground/5 border-foreground/10 hover:border-foreground/20"
                          }`}
                        >
                          <Repeat
                            className={`w-5 h-5 ${
                              filters.recorrente === true
                                ? "text-cyan-400"
                                : "text-foreground/40"
                            }`}
                          />
                          <span
                            className={`text-xs font-semibold ${
                              filters.recorrente === true
                                ? "text-cyan-400"
                                : "text-foreground/60"
                            }`}
                          >
                            Recorrente
                          </span>
                        </button>

                        <button
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              parcelado: prev.parcelado === true ? null : true,
                            }))
                          }
                          className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                            filters.parcelado === true
                              ? "bg-gradient-to-br from-purple-500/20 to-pink-500/10 border-purple-500/50 shadow-lg shadow-purple-500/10"
                              : "bg-foreground/5 border-foreground/10 hover:border-foreground/20"
                          }`}
                        >
                          <Badge
                            className={`${
                              filters.parcelado === true
                                ? "bg-purple-500/30 text-purple-300 border-purple-500/30"
                                : "bg-foreground/10 text-foreground/40 border-foreground/10"
                            }`}
                          >
                            12x
                          </Badge>
                          <span
                            className={`text-xs font-semibold ${
                              filters.parcelado === true
                                ? "text-purple-400"
                                : "text-foreground/60"
                            }`}
                          >
                            Parcelado
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Botões de ação */}
                  <div className="flex gap-3 pt-4 border-t border-foreground/10">
                    <Button
                      variant="outline"
                      className="flex-1 h-11 text-sm border-foreground/10 hover:bg-foreground/5 bg-transparent"
                      onClick={() => {
                        setFilters({
                          tipo: "todos",
                          categoria: "todas",
                          recorrente: null,
                          parcelado: null,
                          busca: "",
                        });
                      }}
                    >
                      Limpar Tudo
                    </Button>
                    <Button
                      className="flex-1 h-11 text-sm font-semibold bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                      onClick={() => setFiltersOpen(false)}
                    >
                      Aplicar Filtros
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 shrink-0"
                onClick={clearFilters}
              >
                <X className="w-3.5 h-3.5 mr-1" />
                Limpar
              </Button>
            )}
          </div>
        </div>

        {/* LISTA DE TRANSAÇÕES */}
        <div className="flex-1 overflow-y-auto px-3 py-2">
          {transacoesFiltradas.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 rounded-full bg-foreground/5 flex items-center justify-center mb-3">
                <Search className="w-7 h-7 text-foreground/30" />
              </div>
              <p className="text-sm font-semibold text-foreground/70">
                Nenhuma transação encontrada com os filtros atuais
              </p>
              <p className="text-xs text-foreground/40 mt-1">
                Tente ajustar os filtros ou adicionar uma nova transação
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {transacoesFiltradas.map((t) => {
                const Icon = getCategoryIcon(t.categoria);
                const color = getCategoryColor(t.categoria);
                const isIncome = t.tipo === "entrada";

                return (
                  <button
                    key={t.id}
                    onClick={() => handleViewTransaction(t)}
                    className="w-full text-left"
                  >
                    <Card
                      className={`p-2 border transition-all hover:shadow-lg cursor-pointer ${
                        isIncome
                          ? "bg-gradient-to-br from-emerald-500/10 to-green-500/5 border-emerald-500/20 hover:border-emerald-500/40"
                          : "bg-card/50 border-foreground/10 hover:border-cyan-500/30"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <div
                          className={`w-8 h-8 rounded-lg bg-gradient-to-br ${
                            isIncome ? "from-emerald-500 to-green-500" : color
                          } flex items-center justify-center shrink-0 shadow-lg`}
                        >
                          {isIncome ? (
                            <ArrowUpCircle className="w-4 h-4 text-white" />
                          ) : (
                            <Icon className="w-4 h-4 text-white" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="text-xs font-bold text-foreground truncate">
                                {t.descricao}
                              </div>
                              <div className="text-[10px] text-foreground/50 mt-0.5">
                                {isIncome && t.origem
                                  ? t.origem
                                  : categoriaLabels[t.categoria]}
                                {t.tipoPagamento &&
                                  ` • ${tipoLabels[t.tipoPagamento]}`}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div
                                className={`text-sm font-bold ${
                                  isIncome
                                    ? "text-emerald-400"
                                    : "text-foreground"
                                }`}
                              >
                                {isIncome ? "+ " : ""}R$ {t.valor.toFixed(2)}
                              </div>
                              <div className="text-[9px] text-foreground/40 mt-0.5">
                                {new Date(t.data).toLocaleDateString("pt-BR")}
                              </div>
                            </div>
                          </div>

                          {(t.parcelada || t.recorrente) && (
                            <div className="flex items-center gap-1 mt-1.5">
                              {t.parcelada && (
                                <Badge className="h-4 px-1.5 text-[9px] bg-purple-500/20 text-purple-400 border-purple-500/30">
                                  {t.parcelaAtual}/{t.totalParcelas}x
                                </Badge>
                              )}
                              {t.recorrente && (
                                <Badge className="h-4 px-1.5 text-[9px] bg-cyan-500/20 text-cyan-400 border-cyan-500/30 flex items-center gap-0.5">
                                  <Repeat className="w-2.5 h-2.5" />
                                  Recorrente
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="h-10 flex items-center justify-between px-3 border-t border-foreground/10 bg-background/60 backdrop-blur shrink-0">
          <span className="text-[10px] text-foreground/50">
            {transacoesFiltradas.length} transações
          </span>
          <span
            className={`text-xs font-bold ${
              totalMensal >= 0 ? "text-cyan-400" : "text-rose-400"
            }`}
          >
            Total: R${" "}
            {Math.abs(totalMensal).toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
            })}
          </span>
        </div>
      </div>

      <Sheet open={detailViewOpen} onOpenChange={setDetailViewOpen}>
        <SheetContent
          side={isMobile ? "bottom" : "right"}
          className={`${
            isMobile ? "h-[90vh]" : "h-full"
          } bg-background border-t border-foreground/10 flex flex-col p-0`}
        >
          <SheetHeader className="px-3 py-3 border-b border-foreground/10 shrink-0">
            <SheetTitle className="text-sm font-bold">
              {editingTransaction ? "Editar Transação" : "Nova Transação"}
            </SheetTitle>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto px-3 py-3">
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[10px] font-semibold text-foreground/60">
                      Valor{" "}
                      {formErrors.valor && (
                        <span className="text-rose-400">*</span>
                      )}
                    </Label>
                    <div className="flex items-center gap-1">
                      <span
                        className={`text-sm font-semibold ${
                          formData.tipo === "entrada"
                            ? "text-emerald-400"
                            : "text-cyan-400"
                        }`}
                      >
                        R$
                      </span>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.valor}
                        onChange={(e) => {
                          setFormData((prev) => ({
                            ...prev,
                            valor: e.target.value,
                          }));
                          setFormErrors((prev) => ({ ...prev, valor: "" }));
                        }}
                        className={`flex-1 h-8 text-xs ${
                          formErrors.valor
                            ? "border-rose-400 focus-visible:ring-rose-400"
                            : ""
                        }`}
                        placeholder="0,00"
                      />
                    </div>
                    {formErrors.valor && (
                      <p className="text-[10px] text-rose-400">
                        {formErrors.valor}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] font-semibold text-foreground/60">
                      Data{" "}
                      {formErrors.dataDaCompra && (
                        <span className="text-rose-400">*</span>
                      )}
                    </Label>
                    <Input
                      type="date"
                      value={formData.dataDaCompra}
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          dataDaCompra: e.target.value,
                        }));
                        setFormErrors((prev) => ({
                          ...prev,
                          dataDaCompra: "",
                        }));
                      }}
                      className={`h-8 text-xs ${
                        formErrors.dataDaCompra
                          ? "border-rose-400 focus-visible:ring-rose-400"
                          : ""
                      }`}
                    />
                    {formErrors.dataDaCompra && (
                      <p className="text-[10px] text-rose-400">
                        {formErrors.dataDaCompra}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-3 py-3 border-t border-foreground/10 shrink-0">
              <Button
                type="submit"
                disabled={createTransaction.isPending}
                className="w-full bg-gradient-to-r from-cyan-500 to-purple-500"
              >
                {createTransaction.isPending
                  ? "Salvando..."
                  : editingTransaction
                  ? "Atualizar Transação"
                  : "Criar Transação"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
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
