import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import TransactionChart from "./TransactionChart";
import TransactionList from "./TransactionList";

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

interface Filters {
    tipo: string;
    categoria: string;
    recorrente: boolean | null;
    parcelado: boolean | null;
    busca: string;
}

interface MainContentProps {
    currentMonth: Date;
    transactions: Transaction[];
    totalMensal: number;
    filters: Filters;
    onMonthChange: (direction: number) => void;
    onFilterChange: (filters: Filters) => void;
    onViewTransaction: (transaction: Transaction) => void;
    onEditTransaction: (transaction: Transaction) => void;
    onClearFilters: () => void;
    hasActiveFilters: boolean;
    onOpenFilters: () => void;
    isEmpty: boolean;
}

const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export default function MainContent({
    currentMonth,
    transactions,
    totalMensal,
    filters,
    onMonthChange,
    onFilterChange,
    onViewTransaction,
    onEditTransaction,
    onClearFilters,
    hasActiveFilters,
    onOpenFilters,
    isEmpty
}: MainContentProps) {
    if (isEmpty) {
        return (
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
            </div>
        );
    }

    return (
        <>
            {/* Gráfico de Transações */}
            <TransactionChart currentMonth={currentMonth} />

            {/* Navegação por Mês */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-foreground/5 bg-background/40">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onMonthChange(-1)}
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
                    onClick={() => onMonthChange(1)}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>

            {/* Filtros */}
            <div className="px-3 py-2 border-b border-foreground/5 space-y-2">
                <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-foreground/40" />
                    <Input
                        placeholder="Buscar transação..."
                        value={filters.busca}
                        onChange={(e) =>
                            onFilterChange({ ...filters, busca: e.target.value })
                        }
                        className="h-8 pl-7 text-xs bg-background/60 border-foreground/10"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs bg-card/50 border-foreground/10 hover:bg-card hover:border-cyan-500/30 shrink-0"
                        onClick={onOpenFilters}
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

                    {hasActiveFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 shrink-0"
                            onClick={onClearFilters}
                        >
                            <X className="w-3.5 h-3.5 mr-1" />
                            Limpar
                        </Button>
                    )}
                </div>
            </div>

            {/* Lista de Transações */}
            <TransactionList
                transactions={transactions}
                onViewTransaction={onViewTransaction}
                onEditTransaction={onEditTransaction}
            />
        </>
    );
}