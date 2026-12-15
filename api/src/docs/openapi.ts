import type { OpenAPIV3 } from "openapi-types";

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: object) => ({ content: { "application/json": { schema } } });
const response = (description: string, schema: object) => ({ description, ...json(schema) });
const error = (description: string) => response(description, ref("ApiError"));

const dateTime = { type: "string", format: "date-time" } as const;
const optionalText = { type: "string", nullable: true } as const;
const cents = { type: "integer", minimum: 0, maximum: 2_147_483_647, description: "Valor em centavos de real." } as const;
const credentialsProperties = {
  email: { type: "string", format: "email", example: "voce@empresa.com.br" },
  password: { type: "string", format: "password", minLength: 8, description: "Senha com pelo menos 8 caracteres e no máximo 72 bytes UTF-8." },
} as const;

export const openApiDocument: OpenAPIV3.Document = {
  openapi: "3.0.3",
  info: {
    title: "Gerador de orçamentos API",
    version: "1.0.0",
    description: "API para autenticação, cadastro de clientes e criação de orçamentos. Valores monetários são inteiros em centavos; os totais são calculados pela API.",
  },
  servers: [{ url: "/", description: "Mesmo servidor da documentação" }],
  tags: [
    { name: "Sistema", description: "Estado da API" },
    { name: "Autenticação", description: "Cadastro, login e conta" },
    { name: "Clientes", description: "Clientes do usuário autenticado" },
    { name: "Orçamentos", description: "Orçamentos do usuário autenticado" },
  ],
  security: [{ bearerAuth: [] }],
  paths: {
    "/health": {
      get: {
        tags: ["Sistema"], summary: "Verificar se a API responde", security: [],
        responses: { "200": response("API disponível", ref("Health")) },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Autenticação"], summary: "Cadastrar usuário", security: [],
        description: "Cria uma conta e devolve um token de acesso válido por 7 dias. O e-mail é normalizado para minúsculas.",
        requestBody: { required: true, ...json(ref("RegisterInput")) },
        responses: {
          "201": response("Usuário criado", ref("AuthResponse")),
          "400": error("Dados inválidos"),
          "409": error("E-mail já cadastrado"),
          "429": error("Limite de tentativas de cadastro por IP atingido"),
          "500": error("Erro interno"),
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Autenticação"], summary: "Entrar na conta", security: [],
        description: "Devolve um token de acesso válido por 7 dias. Tentativas malsucedidas são limitadas por IP.",
        requestBody: { required: true, ...json(ref("LoginInput")) },
        responses: {
          "200": response("Autenticação concluída", ref("AuthResponse")),
          "400": error("Dados inválidos"),
          "401": error("Credenciais inválidas"),
          "429": error("Limite de tentativas de login por IP atingido"),
          "500": error("Erro interno"),
        },
      },
    },
    "/me": {
      get: {
        tags: ["Autenticação"], summary: "Consultar usuário autenticado",
        responses: {
          "200": response("Dados da conta", ref("CurrentUser")),
          "401": error("Token ausente, inválido ou usuário não encontrado"),
          "500": error("Erro interno"),
        },
      },
    },
    "/clients": {
      get: {
        tags: ["Clientes"], summary: "Listar clientes",
        description: "Retorna apenas clientes da conta autenticada, do mais recente para o mais antigo.",
        responses: {
          "200": response("Lista de clientes", { type: "array", items: ref("Client") }),
          "401": error("Token ausente ou inválido"),
          "500": error("Erro interno"),
        },
      },
      post: {
        tags: ["Clientes"], summary: "Cadastrar cliente",
        requestBody: { required: true, ...json(ref("ClientInput")) },
        responses: {
          "201": response("Cliente criado", ref("Client")),
          "400": error("Dados inválidos"),
          "401": error("Token ausente ou inválido"),
          "500": error("Erro interno"),
        },
      },
    },
    "/proposals": {
      get: {
        tags: ["Orçamentos"], summary: "Listar orçamentos",
        description: "Retorna apenas orçamentos da conta autenticada, do mais recente para o mais antigo. Os itens não são incluídos nesta lista.",
        responses: {
          "200": response("Lista de orçamentos", { type: "array", items: ref("ProposalSummary") }),
          "401": error("Token ausente ou inválido"),
          "500": error("Erro interno"),
        },
      },
      post: {
        tags: ["Orçamentos"], summary: "Criar orçamento",
        description: "O cliente deve pertencer ao usuário autenticado. A API calcula o total de cada item, o subtotal e o total após desconto; não aceita totais enviados no corpo.",
        requestBody: { required: true, ...json(ref("ProposalInput")) },
        responses: {
          "201": response("Orçamento criado com itens", ref("ProposalDetail")),
          "400": error("Dados inválidos, subtotal fora do limite ou desconto superior ao subtotal"),
          "401": error("Token ausente ou inválido"),
          "404": error("Cliente não encontrado nesta conta"),
          "500": error("Erro interno"),
        },
      },
    },
    "/proposals/{id}": {
      get: {
        tags: ["Orçamentos"], summary: "Consultar orçamento e itens",
        description: "Retorna o orçamento somente se ele pertencer ao usuário autenticado.",
        parameters: [{ name: "id", in: "path", required: true, description: "ID do orçamento", schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": response("Orçamento com cliente e itens", ref("ProposalDetail")),
          "401": error("Token ausente ou inválido"),
          "404": error("Orçamento não encontrado nesta conta"),
          "500": error("Erro interno"),
        },
      },
    },
    "/proposals/{id}/pdf": {
      get: {
        tags: ["Orçamentos"], summary: "Baixar PDF do orçamento",
        description: "Gera e retorna o arquivo PDF do orçamento pertencente ao usuário autenticado.",
        parameters: [{ name: "id", in: "path", required: true, description: "ID do orçamento", schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": {
            description: "Arquivo PDF do orçamento",
            content: { "application/pdf": { schema: { type: "string", format: "binary" } } },
          },
          "401": error("Token ausente ou inválido"),
          "404": error("Orçamento não encontrado nesta conta"),
          "500": error("Erro interno"),
        },
      },
    },
    "/proposals/{id}/send": {
      post: {
        tags: ["Orçamentos"], summary: "Enviar orçamento por e-mail ao cliente",
        description: "Gera o PDF do orçamento, envia por e-mail via SMTP como anexo e atualiza o status de rascunho para enviado.",
        parameters: [{ name: "id", in: "path", required: true, description: "ID do orçamento", schema: { type: "string", format: "uuid" } }],
        requestBody: { required: false, ...json(ref("SendProposalInput")) },
        responses: {
          "200": response("Orçamento enviado com sucesso", ref("SendProposalResponse")),
          "400": error("Dados inválidos ou cliente sem e-mail informado"),
          "401": error("Token ausente ou inválido"),
          "404": error("Orçamento não encontrado nesta conta"),
          "502": error("Falha ao enviar o e-mail pelo servidor SMTP"),
          "503": error("Envio de e-mail SMTP não configurado"),
          "500": error("Erro interno"),
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT", description: "Cole o token recebido em /auth/login ou /auth/register." },
    },
    schemas: {
      ApiError: {
        type: "object", required: ["error"],
        properties: { error: { type: "string", example: "Dados inválidos" }, details: { type: "object", description: "Detalhes de validação, quando disponíveis.", additionalProperties: true } },
      },
      Health: { type: "object", required: ["status"], properties: { status: { type: "string", enum: ["ok"] } } },
      LoginInput: {
        type: "object", additionalProperties: false, required: ["email", "password"],
        properties: credentialsProperties,
      },
      RegisterInput: {
        type: "object", additionalProperties: false, required: ["name", "email", "password"],
        properties: { ...credentialsProperties, name: { type: "string", minLength: 1, maxLength: 120, example: "Maria Silva" } },
      },
      PublicUser: {
        type: "object", required: ["id", "name", "email"],
        properties: {
          id: { type: "string", format: "uuid" }, name: { type: "string" }, email: { type: "string", format: "email" },
        },
      },
      CurrentUser: {
        allOf: [ref("PublicUser"), { type: "object", required: ["companyName"], properties: { companyName: optionalText } }],
      },
      AuthResponse: {
        type: "object", required: ["user", "token"],
        properties: { user: ref("PublicUser"), token: { type: "string", description: "JWT Bearer com validade de 7 dias." } },
      },
      ClientInput: {
        type: "object", additionalProperties: false, required: ["name"],
        properties: {
          name: { type: "string", minLength: 1, maxLength: 200, example: "Empresa Exemplo" },
          email: { type: "string", format: "email" },
          phone: { type: "string", maxLength: 40 },
          document: { type: "string", maxLength: 40 },
          notes: { type: "string", maxLength: 5000 },
        },
      },
      Client: {
        type: "object", required: ["id", "userId", "name", "email", "phone", "document", "notes", "createdAt", "updatedAt"],
        properties: {
          id: { type: "string", format: "uuid" }, userId: { type: "string", format: "uuid" }, name: { type: "string" },
          email: { type: "string", format: "email", nullable: true }, phone: optionalText, document: optionalText, notes: optionalText,
          createdAt: dateTime, updatedAt: dateTime,
        },
      },
      ClientSummary: {
        type: "object", required: ["id", "name"],
        properties: { id: { type: "string", format: "uuid" }, name: { type: "string" } },
      },
      ProposalItemInput: {
        type: "object", additionalProperties: false, required: ["description", "quantity", "unitPriceCents"],
        properties: {
          description: { type: "string", minLength: 1, maxLength: 500, example: "Mão de obra" },
          unit: { type: "string", minLength: 1, maxLength: 30, default: "un", example: "hora" },
          quantity: { type: "string", pattern: "^(?:0|[1-9]\\d{0,3})(?:\\.\\d{1,2})?$", description: "Quantidade positiva, até 9999.99, com até duas casas decimais.", example: "2.50" },
          unitPriceCents: { type: "integer", minimum: 0, maximum: 100_000_000, description: "Preço unitário em centavos.", example: 10000 },
        },
      },
      ProposalInput: {
        type: "object", additionalProperties: false, required: ["clientId", "title", "items"],
        properties: {
          clientId: { type: "string", format: "uuid" }, title: { type: "string", minLength: 1, maxLength: 200, example: "Instalação elétrica" },
          notes: { type: "string", maxLength: 5000 }, paymentTerms: { type: "string", maxLength: 5000 },
          validUntil: { ...dateTime, description: "Data e hora ISO 8601 com fuso horário." },
          discountCents: { ...cents, default: 0, example: 500 },
          items: { type: "array", minItems: 1, maxItems: 100, items: ref("ProposalItemInput") },
        },
      },
      ProposalItem: {
        type: "object", required: ["id", "proposalId", "position", "description", "unit", "quantity", "unitPriceCents", "totalCents"],
        properties: {
          id: { type: "string", format: "uuid" }, proposalId: { type: "string", format: "uuid" }, position: { type: "integer", minimum: 0 },
          description: { type: "string" }, unit: { type: "string" }, quantity: { type: "string", example: "2.5" },
          unitPriceCents: cents, totalCents: cents,
        },
      },
      Proposal: {
        type: "object",
        required: ["id", "userId", "clientId", "code", "publicToken", "title", "notes", "paymentTerms", "status", "subtotalCents", "discountCents", "totalCents", "validUntil", "clientFeedback", "respondedAt", "createdAt", "updatedAt"],
        properties: {
          id: { type: "string", format: "uuid" }, userId: { type: "string", format: "uuid" }, clientId: { type: "string", format: "uuid" },
          code: { type: "integer", minimum: 1 }, publicToken: { type: "string", description: "Identificador opaco do orçamento." },
          title: { type: "string" }, notes: optionalText, paymentTerms: optionalText,
          status: { type: "string", enum: ["DRAFT", "SENT", "APPROVED", "REJECTED", "EXPIRED"] },
          subtotalCents: cents, discountCents: cents, totalCents: cents,
          validUntil: { ...dateTime, nullable: true }, clientFeedback: optionalText, respondedAt: { ...dateTime, nullable: true },
          createdAt: dateTime, updatedAt: dateTime,
        },
      },
      ProposalSummary: {
        allOf: [ref("Proposal"), { type: "object", required: ["client"], properties: { client: ref("ClientSummary") } }],
      },
      ProposalDetail: {
        allOf: [ref("Proposal"), { type: "object", required: ["client", "items"], properties: { client: ref("Client"), items: { type: "array", items: ref("ProposalItem") } } }],
      },
      SendProposalInput: {
        type: "object",
        additionalProperties: false,
        properties: {
          recipientEmail: { type: "string", format: "email", description: "E-mail de destino opcional; se omitido, usa o e-mail do cliente." },
          message: { type: "string", maxLength: 2000, description: "Mensagem personalizada opcional no corpo do e-mail." },
        },
      },
      SendProposalResponse: {
        type: "object",
        required: ["sentTo", "filename", "proposal"],
        properties: {
          sentTo: { type: "string", format: "email" },
          filename: { type: "string", example: "orcamento-0001.pdf" },
          proposal: ref("ProposalDetail"),
        },
      },
    },
  },
};
