# Gerador de orçamentos

Aplicação para cadastrar clientes, criar orçamentos com itens, gerar PDF e enviar propostas por e-mail ao cliente. A API usa Express 5, TypeScript, Prisma 7, PostgreSQL, PDFKit e Nodemailer. A interface web usa Next.js 16.

## Rodar localmente

Requisitos: Node.js 22+, npm e Docker.

```powershell
cd api
npm install
npm run secrets:setup
cd ..
docker compose up -d
cd api
npm run db:generate
npm run db:migrate
npm run dev
```

Em outro terminal, inicie a interface:

```powershell
cd web
npm install
npm run dev
```

Acesse `http://127.0.0.1:3000`. O Next.js encaminha as requisições à API em `http://127.0.0.1:3001` por padrão e guarda a sessão em um cookie HTTP-only. Se o `PORT` em `api/.env` for diferente, crie `web/.env.local` com `API_URL="http://127.0.0.1:PORT"` usando a mesma porta e reinicie o servidor web.

`secrets:setup` cria `.env` na raiz e em `api/` com senhas aleatórias. Em uma instalação local existente, ele troca a senha do banco sem apagar os dados e gera uma nova `JWT_SECRET`, invalidando os tokens anteriores. Nesse caso, deixe o PostgreSQL em execução antes de usar o comando. Se o banco estiver parado e ainda não houver `.env` na raiz, execute o comando uma vez para criar esse arquivo, inicie o banco com `docker compose up -d` e execute o comando novamente.

O banco do `docker-compose.yml` publica a porta somente em `127.0.0.1`. A API também escuta apenas em `127.0.0.1:3001` por padrão; configure `HOST` para outro endereço somente quando necessário.

Cadastro e login têm limites de tentativas por IP em memória. Em uma implantação com várias instâncias, use um armazenamento compartilhado para esses limites. Publique a API por HTTPS e configure o proxy reverso confiável antes de usar os IPs encaminhados por ele.

O `package.json` fixa `effect` na versão 3.22.6 porque o Prisma 7.10.1 depende de uma versão afetada pelo alerta GHSA-7589-6fvf-x4pw. Reavalie essa substituição ao atualizar o Prisma.

## Geração de PDF e envio por e-mail (SMTP)

O download de PDF (`GET /proposals/:id/pdf`) funciona sem configuração adicional. Para habilitar o envio por e-mail com o PDF em anexo (`POST /proposals/:id/send`), configure as variáveis SMTP em `api/.env` (consulte `api/.env.example`):

```env
SMTP_HOST="smtp.seuprovedor.com"
SMTP_PORT=587
SMTP_SECURE="false"
SMTP_USER="seu-usuario"
SMTP_PASS="sua-senha-ou-app-password"
SMTP_FROM="Orçamentos <no-reply@seudominio.com.br>"
```

Ao enviar um orçamento com status `DRAFT`, a API atualiza automaticamente o status para `SENT`. Caso `recipientEmail` não seja informado no corpo da requisição, a API utiliza o e-mail cadastrado no cliente.

## Organização da API

O caminho de uma requisição é `routes → controllers → services → repositories → Prisma`:

| Pasta | Responsabilidade |
| --- | --- |
| `routes/` | Liga endereços e métodos HTTP aos controllers; aplica o limite de tentativas |
| `controllers/` | Valida a entrada e define a resposta HTTP |
| `schemas/` | Define as regras de validação da entrada |
| `services/` | Aplica as regras de negócio e calcula os valores |
| `repositories/` | Faz as consultas e gravações no banco |
| `domain/` | Compartilha os tipos usados pelas regras de negócio |
| `middleware/` e `security/` | Tratam erros, autenticam requisições e assinam tokens |
| `infrastructure/` | Configura a conexão do Prisma |

`api/src/app.ts` monta as rotas e os middlewares globais. `api/src/server.ts` conecta ao banco e inicia o servidor. Para criar uma nova regra de orçamento, comece pelo service e deixe a consulta ao banco no repository correspondente.

Os nomes dos arquivos mostram a função de cada um:

| Recurso | Rota | Controller | Service | Repository |
| --- | --- | --- | --- | --- |
| Autenticação e conta | `authRoutes.ts`, `accountRoutes.ts` | `authController.ts` | `authService.ts` | `usersRepository.ts` |
| Clientes | `clientsRoutes.ts` | `clientsController.ts` | `clientsService.ts` | `clientsRepository.ts` |
| Orçamentos | `proposalsRoutes.ts` | `proposalsController.ts` | `proposalsService.ts`, `pricingService.ts`, `pdfService.ts`, `emailService.ts` | `proposalsRepository.ts` |

`app.ts` cria o Express, instala os middlewares globais, registra `/health`, `/docs`, `/openapi.json` e `/auth` como rotas públicas, exige autenticação para as rotas seguintes e instala o tratamento de erros por último. `server.ts` importa esse `app`, abre a conexão com o PostgreSQL e passa a escutar a porta configurada.

`app.integration.ts` importa o mesmo `app`, mas abre uma porta temporária para testar requisições reais. Ele cadastra dois usuários, testa login, clientes, orçamentos e isolamento entre contas, depois remove os registros criados. Rode-o com `npm run test:integration` quando o PostgreSQL estiver ativo. O comando `npm test` executa apenas os testes unitários, que não precisam do banco.

## Rotas

| Método | Rota | Uso |
| --- | --- | --- |
| GET | `/health` | Verificar se a API responde |
| GET | `/docs` | Abrir a documentação interativa Swagger UI |
| GET | `/openapi.json` | Obter a especificação OpenAPI 3.0 |
| POST | `/auth/register` | Cadastrar usuário |
| POST | `/auth/login` | Entrar e obter token |
| GET | `/me` | Consultar usuário autenticado |
| GET, POST | `/clients` | Listar ou cadastrar clientes |
| GET, POST | `/proposals` | Listar ou criar orçamentos |
| GET | `/proposals/:id` | Consultar orçamento com itens |
| GET | `/proposals/:id/pdf` | Baixar o PDF do orçamento |
| POST | `/proposals/:id/send` | Enviar o orçamento por e-mail com o PDF em anexo |

Exceto `/health`, `/docs`, `/openapi.json` e `/auth/*`, envie `Authorization: Bearer <token>`. As consultas são filtradas pelo usuário autenticado. Para criar orçamento, o cliente informado precisa pertencer a ele.

## Documentação Swagger

Com a API em execução, abra `http://127.0.0.1:PORT/docs/`, substituindo `PORT` pelo valor de `api/.env` (3001 por padrão). Para testar rotas protegidas, use `POST /auth/register` ou `POST /auth/login`, copie o `token` retornado e cole apenas o token no botão **Authorize**. O Swagger UI adiciona o prefixo `Bearer` automaticamente.

A especificação em `GET /openapi.json` pode ser importada por outras ferramentas. Ela é mantida em `api/src/docs/openapi.ts`; `npm test` valida sua estrutura e suas referências.

Exemplo de corpo para `POST /proposals`:

```json
{
  "clientId": "UUID_DO_CLIENTE",
  "title": "Instalação elétrica",
  "discountCents": 500,
  "items": [
    { "description": "Mão de obra", "unit": "hora", "quantity": "2.50", "unitPriceCents": 10000 }
  ]
}
```

Valores monetários são inteiros em centavos. `quantity` aceita até duas casas decimais. A API arredonda o total de cada item ao centavo mais próximo, soma os itens e subtrai o desconto. Não aceita totais enviados pelo cliente.

## Verificação

```powershell
cd api
npm run typecheck
npm test
npm run build
npm run test:integration
```

O teste de integração usa o PostgreSQL configurado em `DATABASE_URL` e remove os registros que cria.

Para verificar a interface:

```powershell
cd web
npm run typecheck
npm run build
```
