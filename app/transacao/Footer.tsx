interface FooterProps {
    transactionCount: number;
    total: number;
}

export default function Footer({ transactionCount, total }: FooterProps) {
    return (
        <div className="h-10 flex items-center justify-between px-3 border-t border-foreground/10 bg-background/60 backdrop-blur shrink-0">
            <span className="text-[10px] text-foreground/50">
                {transactionCount} transações
            </span>
            <span
                className={`text-xs font-bold ${total >= 0 ? "text-cyan-400" : "text-rose-400"
                    }`}
            >
                Total: R${" "}
                {Math.abs(total).toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                })}
            </span>
        </div>
    );
}