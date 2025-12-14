"use client";

import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  CreditCard,
  Repeat,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const mockTransactions = [
  { tipo: "entrada", valor: 5800.0, data: "2025-11-05" },
  { tipo: "entrada", valor: 1200.0, data: "2025-11-10" },
  { tipo: "saida", valor: 489.0, data: "2025-11-28" },
  { tipo: "saida", valor: 55.9, data: "2025-11-27" },
  { tipo: "saida", valor: 3600.0, data: "2025-11-25" },
  { tipo: "saida", valor: 149.0, data: "2025-11-22" },
  { tipo: "saida", valor: 78.5, data: "2025-11-20" },
  { tipo: "saida", valor: 250.0, data: "2025-11-18" },
  { tipo: "saida", valor: 1350.0, data: "2025-11-05" },
  { tipo: "saida", valor: 42.0, data: "2025-11-15" },
  { tipo: "saida", valor: 34.9, data: "2025-11-10" },
];

export default function Dashboard() {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const transacoesDoMes = mockTransactions.filter((t) => {
    const transactionDate = new Date(t.data);
    return (
      transactionDate.getMonth() === currentMonth &&
      transactionDate.getFullYear() === currentYear
    );
  });

  const rendaMensal = transacoesDoMes
    .filter((t) => t.tipo === "entrada")
    .reduce((acc, t) => acc + t.valor, 0);

  const despesasMes = transacoesDoMes
    .filter((t) => t.tipo === "saida")
    .reduce((acc, t) => acc + t.valor, 0);

  const sobra = rendaMensal - despesasMes;
  const percentGasto =
    rendaMensal > 0 ? Math.round((despesasMes / rendaMensal) * 100) : 0;

  const gastosPorMes = [
    { month: "Jun", value: 2800 },
    { month: "Jul", value: 3100 },
    { month: "Ago", value: 2900 },
    { month: "Set", value: 3400 },
    { month: "Out", value: 3000 },
    { month: "Nov", value: 3240 },
  ];

  const gastosPorCategoria = [
    { name: "Alimentação", value: 1200, color: "#00d4ff" },
    { name: "Transporte", value: 450, color: "#b524f5" },
    { name: "Moradia", value: 800, color: "#ff3d81" },
    { name: "Lazer", value: 390, color: "#ffa726" },
    { name: "Outros", value: 400, color: "#26c6da" },
  ];

  const totalCategorias = gastosPorCategoria.reduce(
    (acc, cat) => acc + cat.value,
    0
  );

  const proximosPagamentos = [
    { nome: "Netflix", valor: 45, dias: 3, tipo: "recorrente" },
    { nome: "Notebook", valor: 300, dias: 5, tipo: "parcela", info: "4/12" },
    { nome: "Academia", valor: 120, dias: 8, tipo: "recorrente" },
    { nome: "Celular", valor: 250, dias: 12, tipo: "parcela", info: "6/10" },
  ];

  const renderCustomLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
    name,
  }: {
    cx: number;
    cy: number;
    midAngle: number;
    innerRadius: number;
    outerRadius: number;
    percent: number;
    name: string;
  }) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 20;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.1) return null;

    return (
      <text
        x={x}
        y={y}
        fill="currentColor"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        className="text-[8px] fill-foreground/70"
      >
        {name} ({(percent * 100).toFixed(0)}%)
      </text>
    );
  };

  return (
    <div className="h-svh overflow-hidden bg-background flex flex-col pb-16 md:pb-0">
      {/* Background glow effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        {/* HEADER MINIMALISTA */}
        <div className="h-10 flex items-center px-3 border-b border-foreground/5">
          <h1 className="text-xs font-semibold text-foreground/70 tracking-widest uppercase">
            Dashboard - Mês Atual
          </h1>
        </div>

        {/* CONTEÚDO PRINCIPAL - Layout sem scroll desnecessário */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
          {/* HERO CARD - Resumo Principal */}
          <Card className="p-3 md:p-4 bg-gradient-to-br from-cyan-500/10 via-purple-500/5 to-pink-500/10 border border-foreground/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />

            <div className="relative z-10 flex items-center justify-between">
              {/* Lado esquerdo - Saldo disponível */}
              <div className="flex-1">
                <div className="text-[10px] text-foreground/50 uppercase tracking-wider mb-0.5">
                  Saldo disponível
                </div>
                <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  R${" "}
                  {sobra.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  {sobra >= 0 ? (
                    <>
                      <TrendingUp className="w-3 h-3 text-emerald-400" />
                      <span className="text-[10px] text-emerald-400">
                        Saldo positivo
                      </span>
                    </>
                  ) : (
                    <>
                      <TrendingDown className="w-3 h-3 text-rose-400" />
                      <span className="text-[10px] text-rose-400">
                        Saldo negativo
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Lado direito - Ring de progresso */}
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                    className="text-foreground/5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="url(#gradient)"
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${percentGasto * 1.76} 176`}
                  />
                  <defs>
                    <linearGradient
                      id="gradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#00d4ff" />
                      <stop offset="100%" stopColor="#b524f5" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-bold text-foreground">
                    {percentGasto}%
                  </span>
                </div>
              </div>
            </div>

            {/* Barra de resumo */}
            <div className="relative z-10 grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-foreground/5">
              <div className="flex items-center gap-2 p-2 rounded-lg">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div>
                  <div className="text-[9px] text-foreground/50 uppercase">
                    Renda
                  </div>
                  <div className="text-xs font-semibold text-foreground">
                    R$ {rendaMensal.toLocaleString("pt-BR")}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg">
                <div className="w-7 h-7 rounded-lg bg-rose-500/20 flex items-center justify-center">
                  <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                </div>
                <div>
                  <div className="text-[9px] text-foreground/50 uppercase">
                    Gastos
                  </div>
                  <div className="text-xs font-semibold text-foreground">
                    R$ {despesasMes.toLocaleString("pt-BR")}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* GRÁFICOS EM GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
            {/* Gráfico de Área - Evolução */}
            <Card className="p-2 md:p-3 bg-card/50 border border-foreground/5">
              <div className="text-[10px] text-foreground/50 uppercase tracking-wider mb-1">
                Evolução
              </div>
              <ResponsiveContainer width="100%" height={100}>
                <AreaChart data={gastosPorMes}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 8 }}
                    stroke="currentColor"
                    strokeOpacity={0.2}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "10px",
                      color: "hsl(var(--foreground))",
                    }}
                    formatter={(value: number) => [`R$ ${value}`, ""]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#00d4ff"
                    strokeWidth={2}
                    fill="url(#colorValue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-2 md:p-3 bg-card/50 border border-foreground/5">
              <div className="text-[10px] text-foreground/50 uppercase tracking-wider mb-1">
                Categorias
              </div>
              <ResponsiveContainer width="100%" height={100}>
                <PieChart>
                  <Pie
                    data={gastosPorCategoria}
                    cx="50%"
                    cy="50%"
                    innerRadius={20}
                    outerRadius={35}
                    paddingAngle={3}
                    dataKey="value"
                    labelLine={false}
                    label={renderCustomLabel}
                  >
                    {gastosPorCategoria.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        stroke="transparent"
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "10px",
                      color: "hsl(var(--foreground))",
                    }}
                    formatter={(value: number, name: string) => [
                      `R$ ${value}`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Gastos por Categoria and Próximos Pagamentos side by side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
            <Card className="p-2 md:p-3 bg-card/50 border border-foreground/5">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[10px] text-foreground/50 uppercase tracking-wider">
                  Gastos por Categoria
                </div>
                <Link href="/transacao">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 text-[9px] text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 px-2 gap-1"
                  >
                    Ver histórico
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-1.5">
                {gastosPorCategoria.map((cat) => (
                  <div key={cat.name} className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <div className="w-16 text-[10px] text-foreground/70 truncate">
                      {cat.name}
                    </div>
                    <div className="flex-1 h-2 bg-foreground/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(cat.value / totalCategorias) * 100}%`,
                          backgroundColor: cat.color,
                        }}
                      />
                    </div>
                    <div className="w-14 text-[10px] text-foreground/70 text-right">
                      R$ {cat.value.toLocaleString("pt-BR")}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* PRÓXIMOS PAGAMENTOS */}
            <Card className="p-2 md:p-3 bg-card/50 border border-foreground/5">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[10px] text-foreground/50 uppercase tracking-wider">
                  Próximos Pagamentos
                </div>
                <Link href="/transacao?recorrente=true">
                  <span className="text-[9px] text-cyan-400 hover:text-cyan-300 cursor-pointer">
                    Ver todos
                  </span>
                </Link>
              </div>
              <div className="space-y-1.5">
                {proximosPagamentos.map((pag, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-1.5 rounded-lg bg-foreground/[0.02] border border-foreground/5"
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        pag.tipo === "recorrente"
                          ? "bg-purple-500/20"
                          : "bg-cyan-500/20"
                      }`}
                    >
                      {pag.tipo === "recorrente" ? (
                        <Repeat className="w-3.5 h-3.5 text-purple-400" />
                      ) : (
                        <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-foreground truncate">
                        {pag.nome}
                      </div>
                      <div className="text-[9px] text-foreground/50">
                        {pag.tipo === "parcela"
                          ? `Parcela ${pag.info}`
                          : "Recorrente"}{" "}
                        • em {pag.dias} dias
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-foreground">
                      R$ {pag.valor.toLocaleString("pt-BR")}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* CARDS DE INSIGHT RÁPIDO */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pb-2">
            <Link href="/transacao?parcelado=true">
              <Card className="p-2 bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20 hover:border-purple-500/40 transition-colors cursor-pointer">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-[9px] text-foreground/50 uppercase">
                      Parcelas Ativas
                    </div>
                    <div className="text-sm font-bold text-purple-400">
                      R$ 550
                    </div>
                  </div>
                </div>
              </Card>
            </Link>

            <Link href="/transacao?recorrente=true">
              <Card className="p-2 bg-gradient-to-br from-pink-500/10 to-pink-500/5 border border-pink-500/20 hover:border-pink-500/40 transition-colors cursor-pointer">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-pink-500/20 flex items-center justify-center">
                    <Repeat className="w-4 h-4 text-pink-400" />
                  </div>
                  <div>
                    <div className="text-[9px] text-foreground/50 uppercase">
                      Recorrentes
                    </div>
                    <div className="text-sm font-bold text-pink-400">
                      R$ 176,90
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
