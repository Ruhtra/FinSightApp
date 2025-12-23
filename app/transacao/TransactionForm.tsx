import { useState } from "react";
import { ArrowDownCircle, ArrowUpCircle, Briefcase, Plus } from "lucide-react";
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
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import type { CreateTransactionFormInput } from "@/lib/schemas/transaction.schema";

interface TransactionFormProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    formData: CreateTransactionFormInput;
    formErrors: Record<string, string>;
    onFormDataChange: (data: CreateTransactionFormInput) => void;
    onFormErrorsChange: (errors: Record<string, string>) => void;
    onSubmit: (e: React.FormEvent) => void;
    isEditing: boolean;
    isMobile: boolean;
    isPending?: boolean; // Adicionar prop para estado de loading
}

export default function TransactionForm({
    isOpen,
    onOpenChange,
    formData,
    formErrors,
    onFormDataChange,
    onFormErrorsChange,
    onSubmit,
    isEditing,
    isMobile,
    isPending = false, // Valor padrão
}: TransactionFormProps) {
    const handleInputChange = (field: keyof CreateTransactionFormInput, value: string | boolean) => {
        onFormDataChange({ ...formData, [field]: value });
        if (formErrors[field]) {
            onFormErrorsChange({ ...formErrors, [field]: "" });
        }
    };

    const handleSelectChange = (field: keyof CreateTransactionFormInput, value: string) => {
        handleInputChange(field, value);
    };

    const parcelaAtual = formData.parcelada
        ? Number(formData.parcelasPagas || 0) + 1
        : 0;
    const valorParcela =
        formData.parcelada && Number(formData.totalParcelas) > 0
            ? Number(formData.valor) / Number(formData.totalParcelas)
            : 0;

    return (
        <Sheet
            open={isOpen}
            onOpenChange={onOpenChange}
        >
            <SheetContent
                side={isMobile ? "bottom" : "right"}
                className={`${isMobile ? "h-[90vh]" : "h-full"
                    } bg-background border-t border-foreground/10 flex flex-col p-0`}
            >
                <SheetHeader className="px-3 py-3 border-b border-foreground/10 shrink-0">
                    <SheetTitle className="text-sm font-bold">
                        {isEditing ? "Editar Transação" : "Nova Transação"}
                    </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-3 py-3">
                    <form onSubmit={onSubmit} className="space-y-2">
                        {/* Tipo de Transação */}
                        <div className="grid grid-cols-2 gap-2 mb-3">
                            <Button
                                type="button"
                                onClick={() => handleInputChange("tipo", "saida")}
                                className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${formData.tipo === "saida"
                                    ? "bg-gradient-to-br from-rose-500/20 to-red-500/10 border-rose-500/50"
                                    : "bg-foreground/[0.02] border-foreground/5"
                                    }`}
                            >
                                <ArrowDownCircle
                                    className={`w-5 h-5 ${formData.tipo === "saida"
                                        ? "text-rose-400"
                                        : "text-foreground/40"
                                        }`}
                                />
                                <span
                                    className={`text-sm font-semibold ${formData.tipo === "saida"
                                        ? "text-rose-400"
                                        : "text-foreground/60"
                                        }`}
                                >
                                    Saída
                                </span>
                            </Button>

                            <Button
                                type="button"
                                onClick={() => handleInputChange("tipo", "entrada")}
                                className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${formData.tipo === "entrada"
                                    ? "bg-gradient-to-br from-emerald-500/20 to-green-500/10 border-emerald-500/50"
                                    : "bg-foreground/[0.02] border-foreground/5"
                                    }`}
                            >
                                <ArrowUpCircle
                                    className={`w-5 h-5 ${formData.tipo === "entrada"
                                        ? "text-emerald-400"
                                        : "text-foreground/40"
                                        }`}
                                />
                                <span
                                    className={`text-sm font-semibold ${formData.tipo === "entrada"
                                        ? "text-emerald-400"
                                        : "text-foreground/60"
                                        }`}
                                >
                                    Entrada
                                </span>
                            </Button>
                        </div>

                        {/* Valor e Data */}
                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <Label className="text-[10px] font-semibold text-foreground/60">
                                    Valor {formErrors.valor && <span className="text-rose-400">*</span>}
                                </Label>
                                <div className="flex items-center gap-1">
                                    <span
                                        className={`text-sm font-semibold ${formData.tipo === "entrada"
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
                                        onChange={(e) => handleInputChange("valor", e.target.value)}
                                        placeholder="0,00"
                                        className={`h-7 text-xs flex-1 ${formErrors.valor
                                            ? "border-rose-400 focus-visible:ring-rose-400"
                                            : ""
                                            }`}
                                        disabled={isPending}
                                    />
                                </div>
                                {formErrors.valor && (
                                    <p className="text-[10px] text-rose-400 mt-0.5">{formErrors.valor}</p>
                                )}
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[10px] font-semibold text-foreground/60">
                                    Data {formErrors.dataDaCompra && <span className="text-rose-400">*</span>}
                                </Label>
                                <Input
                                    type="date"
                                    value={formData.dataDaCompra}
                                    onChange={(e) => handleInputChange("dataDaCompra", e.target.value)}
                                    className={`h-7 text-xs ${formErrors.dataDaCompra
                                        ? "border-rose-400 focus-visible:ring-rose-400"
                                        : ""
                                        }`}
                                    required
                                    disabled={isPending}
                                />
                                {formErrors.dataDaCompra && (
                                    <p className="text-[10px] text-rose-400 mt-0.5">{formErrors.dataDaCompra}</p>
                                )}
                            </div>
                        </div>

                        {/* Descrição */}
                        <div className="space-y-1">
                            <Label className="text-[10px] font-semibold text-foreground/60">
                                Descrição
                            </Label>
                            <Input
                                type="text"
                                value={formData.descricao}
                                onChange={(e) => handleInputChange("descricao", e.target.value)}
                                placeholder="Ex: Salário, Supermercado, etc"
                                className={`h-7 text-xs ${formErrors.descricao
                                    ? "border-rose-400 focus-visible:ring-rose-400"
                                    : ""
                                    }`}
                                disabled={isPending}
                            />
                            {formErrors.descricao && (
                                <p className="text-[10px] text-rose-400 mt-0.5">{formErrors.descricao}</p>
                            )}
                        </div>

                        {/* Origem da renda (apenas para entrada) */}
                        {formData.tipo === "entrada" && (
                            <div className="space-y-1">
                                <Label className="text-[10px] font-semibold text-foreground/60 flex items-center gap-1">
                                    <Briefcase className="w-3 h-3" />
                                    Origem da renda
                                </Label>
                                <Select
                                    value={formData.origem}
                                    onValueChange={(v) => handleSelectChange("origem", v)}
                                    disabled={isPending}
                                >
                                    <SelectTrigger
                                        className={`h-7 text-xs ${formErrors.origem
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
                                        <SelectItem value="Investimentos">Investimentos</SelectItem>
                                        <SelectItem value="Outros">Outros</SelectItem>
                                    </SelectContent>
                                </Select>
                                {formErrors.origem && (
                                    <p className="text-[10px] text-rose-400 mt-0.5">{formErrors.origem}</p>
                                )}
                            </div>
                        )}

                        {/* Categoria e Tipo de Pagamento (apenas para saída) */}
                        {formData.tipo === "saida" && (
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-[10px] font-semibold text-foreground/60">
                                        Categoria
                                    </Label>
                                    <Select
                                        value={formData.categoria}
                                        onValueChange={(v) => handleSelectChange("categoria", v)}
                                        disabled={isPending}
                                    >
                                        <SelectTrigger
                                            className={`h-7 text-xs ${formErrors.categoria
                                                ? "border-rose-400 focus:ring-rose-400"
                                                : ""
                                                }`}
                                        >
                                            <SelectValue placeholder="Selecione" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="alimentacao">Alimentação</SelectItem>
                                            <SelectItem value="transporte">Transporte</SelectItem>
                                            <SelectItem value="moradia">Moradia</SelectItem>
                                            <SelectItem value="lazer">Lazer</SelectItem>
                                            <SelectItem value="saude">Saúde</SelectItem>
                                            <SelectItem value="educacao">Educação</SelectItem>
                                            <SelectItem value="outros">Outros</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {formErrors.categoria && (
                                        <p className="text-[10px] text-rose-400 mt-0.5">{formErrors.categoria}</p>
                                    )}
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-[10px] font-semibold text-foreground/60">
                                        Tipo de pagamento
                                    </Label>
                                    <Select
                                        value={formData.tipoPagamento}
                                        onValueChange={(v) => handleSelectChange("tipoPagamento", v)}
                                        disabled={isPending}
                                    >
                                        <SelectTrigger
                                            className={`h-7 text-xs ${formErrors.tipoPagamento
                                                ? "border-rose-400 focus:ring-rose-400"
                                                : ""
                                                }`}
                                        >
                                            <SelectValue placeholder="Selecione" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="dinheiro">Dinheiro</SelectItem>
                                            <SelectItem value="cartao">Cartão</SelectItem>
                                            <SelectItem value="recorrente">Recorrente</SelectItem>
                                            <SelectItem value="fixo">Fixo</SelectItem>
                                            <SelectItem value="unico">Único</SelectItem>
                                            <SelectItem value="boleto">Boleto</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {formErrors.tipoPagamento && (
                                        <p className="text-[10px] text-rose-400 mt-0.5">{formErrors.tipoPagamento}</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Opções de Parcelamento e Recorrência (apenas para saída) */}
                        {formData.tipo === "saida" && (
                            <>
                                <div className="flex items-center justify-between p-2 rounded-lg bg-foreground/[0.02] border border-foreground/5">
                                    <Label className="text-xs font-semibold text-foreground/70">
                                        Parcelada?
                                    </Label>
                                    <Switch
                                        checked={formData.parcelada}
                                        onCheckedChange={(checked) => handleInputChange("parcelada", checked)}
                                        disabled={isPending}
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
                                                    onChange={(e) => handleInputChange("totalParcelas", e.target.value)}
                                                    placeholder="12"
                                                    className={`h-7 text-xs ${formErrors.totalParcelas
                                                        ? "border-rose-400 focus-visible:ring-rose-400"
                                                        : ""
                                                        }`}
                                                    disabled={isPending}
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
                                                    onChange={(e) => handleInputChange("parcelasPagas", e.target.value)}
                                                    placeholder="0"
                                                    className={`h-7 text-xs ${formErrors.parcelasPagas
                                                        ? "border-rose-400 focus-visible:ring-rose-400"
                                                        : ""
                                                        }`}
                                                    disabled={isPending}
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
                                                <div className="text-foreground/50 mb-0.5">Parcela atual</div>
                                                <div className="font-semibold text-cyan-400">
                                                    {parcelaAtual || "-"}
                                                </div>
                                            </div>

                                            <div className="p-1.5 rounded bg-background/60 border border-foreground/5">
                                                <div className="text-foreground/50 mb-0.5">Valor parcela</div>
                                                <div className="font-semibold text-purple-400">
                                                    {valorParcela ? `R$ ${valorParcela.toFixed(2)}` : "-"}
                                                </div>
                                            </div>

                                            <div className="p-1.5 rounded bg-background/60 border border-foreground/5">
                                                <div className="text-foreground/50 mb-0.5">Data final</div>
                                                <div className="font-semibold text-pink-400">
                                                    {formData.dataDaCompra && formData.totalParcelas
                                                        ? new Date(
                                                            new Date(formData.dataDaCompra).setMonth(
                                                                new Date(formData.dataDaCompra).getMonth() +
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
                                        onCheckedChange={(checked) => handleInputChange("recorrente", checked)}
                                        disabled={isPending}
                                    />
                                </div>
                            </>
                        )}
                    </form>
                </div>

                <div className="shrink-0 p-3 border-t border-foreground/10 bg-background">
                    <Button
                        className={`w-full h-10 text-sm font-semibold ${formData.tipo === "entrada"
                            ? "bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600"
                            : "bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                            }`}
                        onClick={onSubmit}
                        disabled={isPending}
                    >
                        {isEditing
                            ? "Salvar Alterações"
                            : formData.tipo === "entrada"
                                ? "Registrar Entrada"
                                : "Salvar Transação"}
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
}