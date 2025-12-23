import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
    onNewTransaction: () => void;
    isEmpty: boolean;
    currentMonth: Date;
}

const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export default function Header({ onNewTransaction, isEmpty, currentMonth }: HeaderProps) {
    if (isEmpty) {
        return (
            <div className="h-11 flex items-center justify-between px-3 border-b border-foreground/10 shrink-0">
                <h1 className="text-xs font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    TRANSAÇÕES
                </h1>
                <Button
                    size="sm"
                    className="h-7 text-xs bg-gradient-to-r from-cyan-500 to-purple-500 gap-1 px-2"
                    onClick={onNewTransaction}
                >
                    <Plus className="w-3.5 h-3.5" />
                    Nova transação
                </Button>
            </div>
        );
    }

    return (
        <div className="h-11 flex items-center justify-between px-3 border-b border-foreground/10 shrink-0">
            <h1 className="text-xs font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                TRANSAÇÕES
            </h1>
            <Button
                size="sm"
                className="h-7 text-xs bg-gradient-to-r from-cyan-500 to-purple-500 gap-1 px-2"
                onClick={onNewTransaction}
            >
                <Plus className="w-3.5 h-3.5" />
                Nova transação
            </Button>
        </div>
    );
}