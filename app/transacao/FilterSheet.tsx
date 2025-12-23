import { Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";

interface Filters {
    tipo: string;
    categoria: string;
    recorrente: boolean | null;
    parcelado: boolean | null;
    busca: string;
}

interface FiltersSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    filters: Filters;
    onFiltersChange: (filters: Filters) => void;
    onClearFilters: () => void;
}

export default function FiltersSheet({
    isOpen,
    onOpenChange,
    filters,
    onFiltersChange,
    onClearFilters,
}: FiltersSheetProps) {
    const handleFilterChange = (field: keyof Filters, value: any) => {
        onFiltersChange({ ...filters, [field]: value });
    };

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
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
                                onValueChange={(value) => handleFilterChange("tipo", value)}
                            >
                                <SelectTrigger className="h-11 bg-foreground/5 backdrop-blur border-foreground/10 hover:border-cyan-500/30 transition-all">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="todos">Todas as transações</SelectItem>
                                    <SelectItem value="entrada">
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                            </svg>
                                            Apenas Entradas
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="saida">
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                                            </svg>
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
                                onValueChange={(value) => handleFilterChange("categoria", value)}
                            >
                                <SelectTrigger className="h-11 bg-foreground/5 backdrop-blur border-foreground/10 hover:border-purple-500/30 transition-all">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="todas">Todas as categorias</SelectItem>
                                    <SelectItem value="alimentacao">🍽️ Alimentação</SelectItem>
                                    <SelectItem value="transporte">🚗 Transporte</SelectItem>
                                    <SelectItem value="moradia">🏠 Moradia</SelectItem>
                                    <SelectItem value="lazer">🎮 Lazer</SelectItem>
                                    <SelectItem value="saude">❤️ Saúde</SelectItem>
                                    <SelectItem value="educacao">🎓 Educação</SelectItem>
                                    <SelectItem value="salario">💼 Salário</SelectItem>
                                    <SelectItem value="freelance">💼 Freelance</SelectItem>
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
                                        handleFilterChange("recorrente", filters.recorrente === true ? null : true)
                                    }
                                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${filters.recorrente === true
                                            ? "bg-gradient-to-br from-cyan-500/20 to-purple-500/10 border-cyan-500/50 shadow-lg shadow-cyan-500/10"
                                            : "bg-foreground/5 border-foreground/10 hover:border-foreground/20"
                                        }`}
                                >
                                    <Repeat
                                        className={`w-5 h-5 ${filters.recorrente === true
                                                ? "text-cyan-400"
                                                : "text-foreground/40"
                                            }`}
                                    />
                                    <span
                                        className={`text-xs font-semibold ${filters.recorrente === true
                                                ? "text-cyan-400"
                                                : "text-foreground/60"
                                            }`}
                                    >
                                        Recorrente
                                    </span>
                                </button>

                                <button
                                    onClick={() =>
                                        handleFilterChange("parcelado", filters.parcelado === true ? null : true)
                                    }
                                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${filters.parcelado === true
                                            ? "bg-gradient-to-br from-purple-500/20 to-pink-500/10 border-purple-500/50 shadow-lg shadow-purple-500/10"
                                            : "bg-foreground/5 border-foreground/10 hover:border-foreground/20"
                                        }`}
                                >
                                    <Badge
                                        className={`${filters.parcelado === true
                                                ? "bg-purple-500/30 text-purple-300 border-purple-500/30"
                                                : "bg-foreground/10 text-foreground/40 border-foreground/10"
                                            }`}
                                    >
                                        12x
                                    </Badge>
                                    <span
                                        className={`text-xs font-semibold ${filters.parcelado === true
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
                            onClick={onClearFilters}
                        >
                            Limpar Tudo
                        </Button>
                        <Button
                            className="flex-1 h-11 text-sm font-semibold bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                            onClick={() => onOpenChange(false)}
                        >
                            Aplicar Filtros
                        </Button>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}