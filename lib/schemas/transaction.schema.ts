import { z } from "zod";

// Enums matching Prisma schema
export const TransactionTypeEnum = z.enum(["ENTRADA", "SAIDA"]);

export const TransactionCategoryEnum = z.enum([
  // Categorias para SAÍDAS
  "ALIMENTACAO",
  "TRANSPORTE",
  "MORADIA",
  "LAZER",
  "SAUDE",
  "EDUCACAO",
  "OUTROS",
  // Categorias para ENTRADAS
  "SALARIO",
  "FREELANCE",
  "INVESTIMENTOS",
  "OUTRAS_ENTRADAS",
]);

export const PaymentTypeEnum = z.enum([
  "DINHEIRO",
  "CARTAO_CREDITO",
  "CARTAO_DEBITO",
  "TRANSFERENCIA",
  "BOLETO",
  "PIX",
  "RECORRENTE",
  "FIXO",
  "UNICO",
]);

// Schema principal para criação de transação
export const createTransactionSchema = z
  .object({
    tipo: TransactionTypeEnum,
    valor: z
      .number({
        required_error: "Valor é obrigatório",
        invalid_type_error: "Valor deve ser um número",
      })
      .positive("Valor deve ser maior que zero")
      .max(999999999.99, "Valor muito alto"),
    data: z
      .string({
        required_error: "Data é obrigatória",
      })
      .datetime("Data inválida")
      .or(z.date()),
    descricao: z
      .string({
        required_error: "Descrição é obrigatória",
      })
      .min(1, "Descrição não pode estar vazia")
      .max(255, "Descrição muito longa"),
    categoria: TransactionCategoryEnum,
    tipoPagamento: PaymentTypeEnum,
    parcelada: z.boolean().default(false),
    parcelaAtual: z.number().int().positive().optional().nullable(),
    totalParcelas: z.number().int().positive().optional().nullable(),
    recorrente: z.boolean().default(false),
    origem: z.string().max(255).optional().nullable(),
  })
  .refine(
    (data) => {
      // Se parcelada é true, totalParcelas e parcelaAtual devem ser fornecidos
      if (data.parcelada) {
        return (
          data.totalParcelas !== null &&
          data.totalParcelas !== undefined &&
          data.totalParcelas > 0 &&
          data.parcelaAtual !== null &&
          data.parcelaAtual !== undefined &&
          data.parcelaAtual > 0
        );
      }
      return true;
    },
    {
      message:
        "Quando a transação é parcelada, totalParcelas e parcelaAtual são obrigatórios",
      path: ["parcelada"],
    }
  )
  .refine(
    (data) => {
      // parcelaAtual não pode ser maior que totalParcelas
      if (
        data.parcelada &&
        data.parcelaAtual &&
        data.totalParcelas &&
        data.parcelaAtual > data.totalParcelas
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Parcela atual não pode ser maior que o total de parcelas",
      path: ["parcelaAtual"],
    }
  )
  .refine(
    (data) => {
      // Validar categorias de entrada vs saída
      const categoriasEntrada = [
        "SALARIO",
        "FREELANCE",
        "INVESTIMENTOS",
        "OUTRAS_ENTRADAS",
      ];
      const categoriasSaida = [
        "ALIMENTACAO",
        "TRANSPORTE",
        "MORADIA",
        "LAZER",
        "SAUDE",
        "EDUCACAO",
        "OUTROS",
      ];

      if (data.tipo === "ENTRADA") {
        return categoriasEntrada.includes(data.categoria);
      } else {
        return categoriasSaida.includes(data.categoria);
      }
    },
    {
      message: "Categoria não é compatível com o tipo de transação",
      path: ["categoria"],
    }
  );

// Schema para o frontend (valores em string que serão convertidos)
export const createTransactionFormSchema = z
  .object({
    tipo: z.enum(["entrada", "saida"]),
    valor: z.string().min(1, "Valor é obrigatório"),
    dataDaCompra: z.string().min(1, "Data é obrigatória"),
    descricao: z.string().min(1, "Descrição é obrigatória").max(255),
    categoria: z.string().min(1, "Categoria é obrigatória"),
    tipoPagamento: z.string().min(1, "Tipo de pagamento é obrigatório"),
    parcelada: z.boolean().default(false),
    totalParcelas: z.string().optional(),
    parcelasPagas: z.string().optional(),
    recorrente: z.boolean().default(false),
    origem: z.string().optional(),
  })
  .refine(
    (data) => {
      const valor = Number.parseFloat(data.valor);
      return !isNaN(valor) && valor > 0;
    },
    {
      message: "Valor deve ser um número maior que zero",
      path: ["valor"],
    }
  )
  .refine(
    (data) => {
      if (data.parcelada) {
        const totalParcelas = Number.parseInt(data.totalParcelas || "0");
        return totalParcelas > 0;
      }
      return true;
    },
    {
      message: "Total de parcelas deve ser maior que zero",
      path: ["totalParcelas"],
    }
  );

// Schema para atualização (todos os campos opcionais)
export const updateTransactionSchema = z
  .object({
    tipo: TransactionTypeEnum.optional(),
    valor: z
      .number()
      .positive("Valor deve ser maior que zero")
      .max(999999999.99, "Valor muito alto")
      .optional(),
    data: z.string().datetime("Data inválida").or(z.date()).optional(),
    descricao: z
      .string()
      .min(1, "Descrição não pode estar vazia")
      .max(255, "Descrição muito longa")
      .optional(),
    categoria: TransactionCategoryEnum.optional(),
    tipoPagamento: PaymentTypeEnum.optional(),
    parcelada: z.boolean().optional(),
    parcelaAtual: z.number().int().positive().optional().nullable(),
    totalParcelas: z.number().int().positive().optional().nullable(),
    recorrente: z.boolean().optional(),
    origem: z.string().max(255).optional().nullable(),
  })
  .refine(
    (data) => {
      // Se parcelada é true e totalParcelas/parcelaAtual foram fornecidos, validar
      if (data.parcelada === true) {
        if (!!data.totalParcelas && !!data.parcelaAtual) {
          // Validar apenas se ambos foram fornecidos
          return data.totalParcelas > 0 && data.parcelaAtual > 0;
        }
      }
      return true;
    },
    {
      message:
        "Quando a transação é parcelada, totalParcelas e parcelaAtual são obrigatórios",
      path: ["parcelada"],
    }
  )
  .refine(
    (data) => {
      // parcelaAtual não pode ser maior que totalParcelas
      if (
        data.parcelaAtual &&
        data.totalParcelas &&
        data.parcelaAtual > data.totalParcelas
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Parcela atual não pode ser maior que o total de parcelas",
      path: ["parcelaAtual"],
    }
  )
  .refine(
    (data) => {
      // Validar categorias de entrada vs saída apenas se ambos foram fornecidos
      if (data.tipo && data.categoria) {
        const categoriasEntrada = [
          "SALARIO",
          "FREELANCE",
          "INVESTIMENTOS",
          "OUTRAS_ENTRADAS",
        ];
        const categoriasSaida = [
          "ALIMENTACAO",
          "TRANSPORTE",
          "MORADIA",
          "LAZER",
          "SAUDE",
          "EDUCACAO",
          "OUTROS",
        ];

        if (data.tipo === "ENTRADA") {
          return categoriasEntrada.includes(data.categoria);
        } else if (data.tipo === "SAIDA") {
          return categoriasSaida.includes(data.categoria);
        }
      }
      return true;
    },
    {
      message: "Categoria não é compatível com o tipo de transação",
      path: ["categoria"],
    }
  );

// Schema para update no frontend (valores em string que serão convertidos)
export const updateTransactionFormSchema = z
  .object({
    tipo: z.enum(["entrada", "saida"]).optional(),
    valor: z.string().optional(),
    dataDaCompra: z.string().optional(),
    descricao: z.string().min(1, "Descrição é obrigatória").max(255).optional(),
    categoria: z.string().optional(),
    tipoPagamento: z.string().optional(),
    parcelada: z.boolean().optional(),
    totalParcelas: z.string().optional(),
    parcelasPagas: z.string().optional(),
    recorrente: z.boolean().optional(),
    origem: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.valor) {
        const valor = Number.parseFloat(data.valor);
        return !isNaN(valor) && valor > 0;
      }
      return true;
    },
    {
      message: "Valor deve ser um número maior que zero",
      path: ["valor"],
    }
  )
  .refine(
    (data) => {
      if (data.parcelada === true && data.totalParcelas) {
        const totalParcelas = Number.parseInt(data.totalParcelas || "0");
        return totalParcelas > 0;
      }
      return true;
    },
    {
      message: "Total de parcelas deve ser maior que zero",
      path: ["totalParcelas"],
    }
  );

// Tipos TypeScript inferidos
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type CreateTransactionFormInput = z.infer<
  typeof createTransactionFormSchema
>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type UpdateTransactionFormInput = z.infer<
  typeof updateTransactionFormSchema
>;

// Função helper para converter do formulário para o schema de criação
export function convertFormToCreateInput(
  formData: CreateTransactionFormInput
): CreateTransactionInput {
  const parcelasPagas = Number.parseInt(formData.parcelasPagas || "0");
  const totalParcelas = formData.parcelada
    ? Number.parseInt(formData.totalParcelas || "0")
    : null;
  const parcelaAtual = formData.parcelada ? parcelasPagas + 1 : null;

  return {
    tipo: formData.tipo.toUpperCase() as "ENTRADA" | "SAIDA",
    valor: Number.parseFloat(formData.valor),
    data: new Date(formData.dataDaCompra).toISOString(),
    descricao: formData.descricao,
    categoria: formData.categoria.toUpperCase() as "ALIMENTACAO" | "TRANSPORTE",
    tipoPagamento: formData.tipoPagamento.toUpperCase() as
      | "DINHEIRO"
      | "CARTAO_CREDITO"
      | "CARTAO_DEBITO"
      | "TRANSFERENCIA"
      | "BOLETO"
      | "PIX"
      | "RECORRENTE"
      | "FIXO"
      | "UNICO",
    parcelada: formData.parcelada,
    totalParcelas,
    parcelaAtual,
    recorrente: formData.recorrente,
    origem: formData.origem || null,
  };
}

// Função helper para converter do formulário para o schema de update
export function convertFormToUpdateInput(
  formData: UpdateTransactionFormInput
): UpdateTransactionInput {
  const updateData: UpdateTransactionInput = {};

  if (formData.tipo !== undefined) {
    updateData.tipo = formData.tipo.toUpperCase() as "ENTRADA" | "SAIDA";
  }

  if (formData.valor !== undefined) {
    updateData.valor = Number.parseFloat(formData.valor);
  }

  if (formData.dataDaCompra !== undefined) {
    updateData.data = new Date(formData.dataDaCompra).toISOString();
  }

  if (formData.descricao !== undefined) {
    updateData.descricao = formData.descricao;
  }

  if (formData.categoria !== undefined) {
    updateData.categoria = formData.categoria.toUpperCase() as "ALIMENTACAO" | "TRANSPORTE";
  }

  if (formData.tipoPagamento !== undefined) {
    updateData.tipoPagamento = formData.tipoPagamento.toUpperCase() as
      | "DINHEIRO"
      | "CARTAO_CREDITO"
      | "CARTAO_DEBITO"
      | "TRANSFERENCIA"
      | "BOLETO"
      | "PIX"
      | "RECORRENTE"
      | "FIXO"
      | "UNICO";
  }

  if (formData.parcelada !== undefined) {
    updateData.parcelada = formData.parcelada;

    if (formData.parcelada) {
      if (formData.totalParcelas !== undefined) {
        updateData.totalParcelas = Number.parseInt(formData.totalParcelas);
      }
      if (formData.parcelasPagas !== undefined) {
        updateData.parcelaAtual = Number.parseInt(formData.parcelasPagas) + 1;
      }
    } else {
      updateData.totalParcelas = null;
      updateData.parcelaAtual = null;
    }
  }

  if (formData.recorrente !== undefined) {
    updateData.recorrente = formData.recorrente;
  }

  if (formData.origem !== undefined) {
    updateData.origem = formData.origem || null;
  }

  return updateData;
}

// Mensagens de erro personalizadas em português
export const transactionErrorMessages = {
  tipo: "Tipo de transação inválido",
  valor: "Valor inválido",
  data: "Data inválida",
  descricao: "Descrição inválida",
  categoria: "Categoria inválida",
  tipoPagamento: "Tipo de pagamento inválido",
  parcelada: "Configuração de parcelamento inválida",
  recorrente: "Configuração de recorrência inválida",
};