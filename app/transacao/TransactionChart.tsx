import { useMemo } from "react";

interface TransactionChartProps {
    currentMonth: Date;
}

export default function TransactionChart({ currentMonth }: TransactionChartProps) {
    // Calcular meses visíveis
    const visibleMonths = useMemo(() => {
        const months = [];
        for (let i = -2; i <= 2; i++) {
            const date = new Date(
                currentMonth.getFullYear(),
                currentMonth.getMonth() + i,
                1
            );
            months.push({
                year: date.getFullYear(),
                month: date.getMonth(),
                label: `${String(date.getMonth() + 1).padStart(2, "0")}/${String(
                    date.getFullYear()
                ).slice(-2)}`,
                isCurrent: i === 0,
            });
        }
        return months;
    }, [currentMonth]);

    return (
        <div className="px-3 py-2 border-b border-foreground/5">
            <div className="flex items-end justify-center gap-1 h-16">
                {visibleMonths.map((m, idx) => (
                    <div
                        key={`${m.year}-${m.month}`}
                        className="flex flex-col items-center gap-1 flex-1 max-w-[60px]"
                    >
                        {/* Barra vertical - altura fixa para exemplo */}
                        <div className="w-full h-10 flex items-end">
                            <div
                                className={`w-full rounded-t transition-all duration-300 ${m.isCurrent
                                        ? "bg-gradient-to-t from-cyan-500 to-purple-500 shadow-lg shadow-cyan-500/30"
                                        : "bg-foreground/10"
                                    }`}
                                style={{ height: `${m.isCurrent ? 70 : 30}%` }}
                            />
                        </div>
                        {/* Label MM/AA */}
                        <span
                            className={`text-[9px] font-medium ${m.isCurrent ? "text-cyan-400" : "text-foreground/40"
                                }`}
                        >
                            {m.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}