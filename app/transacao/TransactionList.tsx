import { Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { categoriaIcons, categoriaColors, categoriaLabels, tipoLabels } from "./page";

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

interface TransactionListProps {
    transactions: Transaction[];
    onViewTransaction: (transaction: Transaction) => void;
    onEditTransaction: (transaction: Transaction) => void;
}

export default function TransactionList({
    transactions,
    onViewTransaction,
    onEditTransaction,
}: TransactionListProps) {
    if (transactions.length === 0) {
        return (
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
        );
    }

    return (
        <div className="space-y-2">
            {transactions.map((t) => {
                const Icon = categoriaIcons[t.categoria] || categoriaIcons.outros;
                const color = categoriaColors[t.categoria] || categoriaColors.outros;
                const isIncome = t.tipo === "entrada";

                return (
                    <button
                        key={t.id}
                        onClick={() => onViewTransaction(t)}
                        className="w-full text-left"
                    >
                        <Card
                            className={`p-2 border transition-all hover:shadow-lg cursor-pointer ${isIncome
                                ? "bg-gradient-to-br from-emerald-500/10 to-green-500/5 border-emerald-500/20 hover:border-emerald-500/40"
                                : "bg-card/50 border-foreground/10 hover:border-cyan-500/30"
                                }`}
                        >
                            <div className="flex items-start gap-2">
                                <div
                                    className={`w-8 h-8 rounded-lg bg-gradient-to-br ${isIncome ? "from-emerald-500 to-green-500" : color
                                        } flex items-center justify-center shrink-0 shadow-lg`}
                                >
                                    {isIncome ? (
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                        </svg>
                                    ) : (
                                        <Icon />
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
                                                className={`text-sm font-bold ${isIncome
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
                                                    <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                    </svg>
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
    );
}