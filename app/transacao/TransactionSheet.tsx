import {
    ArrowUpCircle,
    ArrowDownCircle,
    Repeat,
    Tag,
    Calendar,
    CreditCard,
    Briefcase,
    Edit2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { categoriaLabels, tipoLabels } from "./page";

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

interface TransactionDetailSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    transaction: Transaction | null;
    onEdit: () => void;
    isMobile: boolean;
}

export default function TransactionDetailSheet({
    isOpen,
    onOpenChange,
    transaction,
    onEdit,
    isMobile,
}: TransactionDetailSheetProps) {
    if (!transaction) return null;

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent
                side={isMobile ? "bottom" : "right"}
                className={`${isMobile ? "h-[70vh]" : "h-full w-100"
                    } bg-background/95 backdrop-blur-xl px-4`}
            >
                <div className="h-full flex flex-col">
                    <SheetHeader className="pb-4 border-b border-foreground/10">
                        <SheetTitle className="text-lg font-bold text-foreground">
                            Detalhes da Transação
                        </SheetTitle>
                    </SheetHeader>

                    <div className="flex-1 overflow-y-auto py-6 space-y-4">
                        {/* Transaction type badge */}
                        <div className="flex items-center gap-2">
                            {transaction.tipo === "entrada" ? (
                                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                                    <ArrowUpCircle className="w-3 h-3 mr-1" />
                                    Entrada
                                </Badge>
                            ) : (
                                <Badge className="bg-rose-500/20 text-rose-400 border-rose-500/30">
                                    <ArrowDownCircle className="w-3 h-3 mr-1" />
                                    Saída
                                </Badge>
                            )}
                            {transaction.recorrente && (
                                <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30">
                                    <Repeat className="w-3 h-3 mr-1" />
                                    Recorrente
                                </Badge>
                            )}
                            {transaction.parcelada && (
                                <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                                    {transaction.parcelaAtual}/{transaction.totalParcelas}x
                                </Badge>
                            )}
                        </div>

                        {/* Valor */}
                        <div className="p-4 rounded-xl bg-gradient-to-br from-foreground/5 to-foreground/[0.02] border border-foreground/10">
                            <div className="text-xs text-foreground/50 mb-1">Valor</div>
                            <div
                                className={`text-3xl font-bold ${transaction.tipo === "entrada"
                                    ? "text-emerald-400"
                                    : "text-foreground"
                                    }`}
                            >
                                {transaction.tipo === "entrada" ? "+" : "-"} R${" "}
                                {transaction.valor.toLocaleString("pt-BR", {
                                    minimumFractionDigits: 2,
                                })}
                            </div>
                        </div>

                        {/* Descrição */}
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-foreground/50">
                                <Tag className="w-4 h-4" />
                                Descrição
                            </div>
                            <div className="text-sm font-semibold text-foreground">
                                {transaction.descricao}
                            </div>
                        </div>

                        {/* Data */}
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-foreground/50">
                                <Calendar className="w-4 h-4" />
                                Data
                            </div>
                            <div className="text-sm font-semibold text-foreground">
                                {new Date(transaction.data + "T00:00:00").toLocaleDateString(
                                    "pt-BR",
                                    {
                                        day: "2-digit",
                                        month: "long",
                                        year: "numeric",
                                    }
                                )}
                            </div>
                        </div>

                        {/* Categoria ou Origem */}
                        {transaction.tipo === "entrada" && transaction.origem ? (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-xs text-foreground/50">
                                    <Briefcase className="w-4 h-4" />
                                    Origem
                                </div>
                                <div className="text-sm font-semibold text-foreground">
                                    {transaction.origem}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-xs text-foreground/50">
                                    <Tag className="w-4 h-4" />
                                    Categoria
                                </div>
                                <div className="text-sm font-semibold text-foreground">
                                    {categoriaLabels[transaction.categoria]}
                                </div>
                            </div>
                        )}

                        {/* Tipo de Pagamento */}
                        {transaction.tipo === "saida" && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-xs text-foreground/50">
                                    <CreditCard className="w-4 h-4" />
                                    Tipo de Pagamento
                                </div>
                                <div className="text-sm font-semibold text-foreground">
                                    {tipoLabels[transaction.tipoPagamento]}
                                </div>
                            </div>
                        )}

                        {/* Parcelamento */}
                        {transaction.parcelada && (
                            <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                <div className="text-xs text-purple-400 font-semibold mb-3">
                                    Informações de Parcelamento
                                </div>
                                <div className="grid grid-cols-3 gap-3 text-center">
                                    <div>
                                        <div className="text-[10px] text-foreground/50 mb-1">
                                            Parcela Atual
                                        </div>
                                        <div className="text-lg font-bold text-cyan-400">
                                            {transaction.parcelaAtual}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-foreground/50 mb-1">
                                            Total de Parcelas
                                        </div>
                                        <div className="text-lg font-bold text-purple-400">
                                            {transaction.totalParcelas}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-foreground/50 mb-1">
                                            Valor Parcela
                                        </div>
                                        <div className="text-lg font-bold text-pink-400">
                                            R${" "}
                                            {transaction.totalParcelas
                                                ? (transaction.valor / transaction.totalParcelas).toFixed(
                                                    2
                                                )
                                                : "0.00"}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Action buttons */}
                    <div className="shrink-0 pt-4 border-t border-foreground/10 space-y-2">
                        <Button
                            className="w-full h-11 text-sm font-semibold bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                            onClick={onEdit}
                        >
                            <Edit2 className="w-4 h-4 mr-2" />
                            Editar Transação
                        </Button>
                        <Button
                            variant="outline"
                            className="w-full h-11 text-sm border-foreground/10 hover:bg-foreground/5 bg-transparent"
                            onClick={() => onOpenChange(false)}
                        >
                            Fechar
                        </Button>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}