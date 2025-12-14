import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { Prisma, PrismaClient } from "../app/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const userData: Prisma.UserCreateInput[] = [
  {
    name: "Teste",
    email: "teste@gmail.com",
  },
];

// Data atual para referência
const now = new Date();
const currentYear = now.getFullYear(); // 2024
const currentMonth = now.getMonth(); // 11 (dezembro)
const currentDay = now.getDate();

// Função auxiliar para criar datas
const createDate = (year: number, month: number, day: number) => {
  return new Date(year, month - 1, day); // month-1 porque JS usa 0-11
};

// Dados de transações mockadas - DEZEMBRO 2024 (mês atual)
const transactionData = [
  // DEZEMBRO 2024 (mês atual)
  // Entradas - datas próximas ou passadas
  {
    tipo: "ENTRADA" as const,
    valor: 6200.0,
    data: createDate(currentYear, 12, 5), // 5 de dezembro
    descricao: "Salário Dezembro + Bônus",
    categoria: "SALARIO" as const,
    tipoPagamento: "TRANSFERENCIA" as const,
    parcelada: false,
    recorrente: false,
    origem: "Trabalho Principal",
  },
  {
    tipo: "ENTRADA" as const,
    valor: 1200.0,
    data: createDate(currentYear, 12, 10), // 10 de dezembro
    descricao: "Freelance Design - Projeto Final",
    categoria: "FREELANCE" as const,
    tipoPagamento: "TRANSFERENCIA" as const,
    parcelada: false,
    recorrente: false,
    origem: "Cliente Externo",
  },
  {
    tipo: "ENTRADA" as const,
    valor: 850.0,
    data: createDate(currentYear, 12, 15), // 15 de dezembro
    descricao: "Consultoria TI",
    categoria: "FREELANCE" as const,
    tipoPagamento: "TRANSFERENCIA" as const,
    parcelada: false,
    recorrente: false,
    origem: "Trabalho Freelance",
  },

  // Saídas - datas variadas no mês
  {
    tipo: "SAIDA" as const,
    valor: 1350.0,
    data: createDate(currentYear, 12, 1), // 1 de dezembro
    descricao: "Aluguel",
    categoria: "MORADIA" as const,
    tipoPagamento: "FIXO" as const,
    parcelada: false,
    recorrente: true,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 489.0,
    data: createDate(currentYear, 12, 3), // 3 de dezembro
    descricao: "Supermercado Extra - Fim de Ano",
    categoria: "ALIMENTACAO" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: false,
    recorrente: false,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 55.9,
    data: createDate(currentYear, 12, 10), // 10 de dezembro
    descricao: "Netflix",
    categoria: "LAZER" as const,
    tipoPagamento: "RECORRENTE" as const,
    parcelada: false,
    recorrente: true,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 149.0,
    data: createDate(currentYear, 12, 12), // 12 de dezembro
    descricao: "Academia SmartFit",
    categoria: "SAUDE" as const,
    tipoPagamento: "RECORRENTE" as const,
    parcelada: false,
    recorrente: true,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 250.0,
    data: createDate(currentYear, 12, 15), // 15 de dezembro
    descricao: "Uber mensal",
    categoria: "TRANSPORTE" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: false,
    recorrente: false,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 78.5,
    data: createDate(currentYear, 12, 18), // 18 de dezembro
    descricao: "iFood - Pizza",
    categoria: "ALIMENTACAO" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: false,
    recorrente: false,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 42.0,
    data: createDate(currentYear, 12, 20), // 20 de dezembro
    descricao: "Burger King",
    categoria: "ALIMENTACAO" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: false,
    recorrente: false,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 34.9,
    data: createDate(currentYear, 12, 22), // 22 de dezembro
    descricao: "Spotify Premium",
    categoria: "LAZER" as const,
    tipoPagamento: "RECORRENTE" as const,
    parcelada: false,
    recorrente: true,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 120.0,
    data: createDate(currentYear, 12, 23), // 23 de dezembro (amanhã se hoje for 22)
    descricao: "Farmácia",
    categoria: "SAUDE" as const,
    tipoPagamento: "DINHEIRO" as const,
    parcelada: false,
    recorrente: false,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 300.0,
    data: createDate(currentYear, 12, 24), // 24 de dezembro
    descricao: "Presente de Natal",
    categoria: "LAZER" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: false,
    recorrente: false,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 150.0,
    data: createDate(currentYear, 12, 25), // 25 de dezembro
    descricao: "Ceia de Natal",
    categoria: "ALIMENTACAO" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: false,
    recorrente: false,
    origem: null,
  },

  // Transação parcelada atual
  {
    tipo: "SAIDA" as const,
    valor: 3600.0,
    data: createDate(currentYear, 10, 25), // Comprada em outubro
    descricao: "Notebook Dell",
    categoria: "OUTROS" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: true,
    parcelaAtual: 3,
    totalParcelas: 12,
    recorrente: false,
    origem: null,
  },

  // NOVEMBRO 2024 (mês anterior)
  {
    tipo: "ENTRADA" as const,
    valor: 5800.0,
    data: createDate(currentYear, 11, 5),
    descricao: "Salário Novembro",
    categoria: "SALARIO" as const,
    tipoPagamento: "TRANSFERENCIA" as const,
    parcelada: false,
    recorrente: true,
    origem: "Trabalho Principal",
  },
  {
    tipo: "SAIDA" as const,
    valor: 1350.0,
    data: createDate(currentYear, 11, 1),
    descricao: "Aluguel Novembro",
    categoria: "MORADIA" as const,
    tipoPagamento: "FIXO" as const,
    parcelada: false,
    recorrente: true,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 520.0,
    data: createDate(currentYear, 11, 20),
    descricao: "Mercado Atacadão",
    categoria: "ALIMENTACAO" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: false,
    recorrente: false,
    origem: null,
  },

  // JANEIRO 2025 (próximo mês - futuro)
  {
    tipo: "ENTRADA" as const,
    valor: 5800.0,
    data: createDate(2025, 1, 5),
    descricao: "Salário Janeiro 2025",
    categoria: "SALARIO" as const,
    tipoPagamento: "TRANSFERENCIA" as const,
    parcelada: false,
    recorrente: true,
    origem: "Trabalho Principal",
  },
  {
    tipo: "SAIDA" as const,
    valor: 1350.0,
    data: createDate(2025, 1, 1),
    descricao: "Aluguel Janeiro",
    categoria: "MORADIA" as const,
    tipoPagamento: "FIXO" as const,
    parcelada: false,
    recorrente: true,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 89.9,
    data: createDate(2025, 1, 10),
    descricao: "Amazon Prime",
    categoria: "LAZER" as const,
    tipoPagamento: "RECORRENTE" as const,
    parcelada: false,
    recorrente: true,
    origem: null,
  },

  // OUTUBRO 2024 (2 meses atrás)
  {
    tipo: "SAIDA" as const,
    valor: 4500.0,
    data: createDate(currentYear, 10, 15),
    descricao: "Viagem de Férias",
    categoria: "LAZER" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: true,
    parcelaAtual: 1,
    totalParcelas: 6,
    recorrente: false,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 890.0,
    data: createDate(currentYear, 10, 20),
    descricao: "Ar Condicionado",
    categoria: "OUTROS" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: true,
    parcelaAtual: 2,
    totalParcelas: 4,
    recorrente: false,
    origem: null,
  },

  // Algumas transações de meses mais antigos para o gráfico
  {
    tipo: "SAIDA" as const,
    valor: 3800.0,
    data: createDate(currentYear, 8, 10),
    descricao: "Conserto Carro",
    categoria: "TRANSPORTE" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: false,
    recorrente: false,
    origem: null,
  },
  {
    tipo: "SAIDA" as const,
    valor: 2200.0,
    data: createDate(currentYear, 7, 5),
    descricao: "Móveis Sala",
    categoria: "MORADIA" as const,
    tipoPagamento: "CARTAO_CREDITO" as const,
    parcelada: true,
    parcelaAtual: 5,
    totalParcelas: 10,
    recorrente: false,
    origem: null,
  },
];

export async function main() {
  console.log("🌱 Iniciando seed do banco de dados...");
  console.log(`📅 Data atual: ${now.toLocaleDateString("pt-BR")}`);
  console.log(`📊 Criando dados para Dezembro ${currentYear}`);

  try {
    // Limpar dados existentes
    console.log("🧹 Limpando dados existentes...");
    await prisma.transaction.deleteMany({});
    await prisma.user.deleteMany({});

    // Criar usuários
    console.log("👤 Criando usuários...");
    for (const u of userData) {
      const user = await prisma.user.create({ data: u });
      console.log(`✅ Usuário criado: ${user.name} (${user.email})`);

      // Criar transações para este usuário
      console.log("💰 Criando transações mockadas...");

      // Ordenar transações por data (mais antigas primeiro para evitar problemas)
      const sortedTransactions = [...transactionData].sort(
        (a, b) => a.data.getTime() - b.data.getTime()
      );

      for (const transaction of sortedTransactions) {
        try {
          await prisma.transaction.create({
            data: {
              ...transaction,
              userId: user.id,
            },
          });
        } catch (error) {
          console.error(
            `❌ Erro ao criar transação "${transaction.descricao}":`,
            error
          );
        }
      }

      console.log(
        `✅ ${transactionData.length} transações criadas para ${user.name}`
      );
    }

    // Verificar estatísticas
    const totalUsers = await prisma.user.count();
    const totalTransactions = await prisma.transaction.count();

    // Contar transações por mês
    const dez2024 = await prisma.transaction.count({
      where: {
        data: {
          gte: createDate(currentYear, 12, 1),
          lt: createDate(2025, 1, 1),
        },
      },
    });

    const nov2024 = await prisma.transaction.count({
      where: {
        data: {
          gte: createDate(currentYear, 11, 1),
          lt: createDate(currentYear, 12, 1),
        },
      },
    });

    const jan2025 = await prisma.transaction.count({
      where: {
        data: {
          gte: createDate(2025, 1, 1),
          lt: createDate(2025, 2, 1),
        },
      },
    });

    console.log("\n📊 Resumo do seed:");
    console.log(`✅ Total de usuários: ${totalUsers}`);
    console.log(`✅ Total de transações: ${totalTransactions}`);
    console.log(`✅ Transações em Dez/${currentYear}: ${dez2024}`);
    console.log(`✅ Transações em Nov/${currentYear}: ${nov2024}`);
    console.log(`✅ Transações em Jan/2025: ${jan2025}`);

    // Exemplo de algumas transações recentes
    console.log("\n📋 Exemplo de transações recentes:");
    const recentTransactions = await prisma.transaction.findMany({
      where: {
        data: {
          gte: createDate(currentYear, 12, 1),
        },
      },
      orderBy: { data: "desc" },
      take: 5,
    });

    recentTransactions.forEach((t, i) => {
      console.log(
        `${i + 1}. ${t.data.toLocaleDateString("pt-BR")} - ${
          t.descricao
        } - R$ ${t.valor}`
      );
    });

    console.log("\n🎉 Seed concluído com sucesso!");
    console.log("\n📌 Para testar sua API:");
    console.log(
      `   GET /api/transactions?mes=12&ano=${currentYear} (mês atual)`
    );
    console.log(
      `   GET /api/transactions?mes=11&ano=${currentYear} (mês anterior)`
    );
    console.log(`   GET /api/transactions?mes=1&ano=2025 (próximo mês)`);
    console.log(
      `   GET /api/transactions?tipo=ENTRADA&mes=12&ano=${currentYear}`
    );
    console.log(
      `   GET /api/transactions?categoria=ALIMENTACAO&mes=12&ano=${currentYear}`
    );
  } catch (error) {
    console.error("\n❌ Erro durante o seed:", error);
    throw error;
  }
}

// Executar o seed
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Falha no seed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
