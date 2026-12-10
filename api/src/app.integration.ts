import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test from "node:test";

process.env.JWT_SECRET ??= randomBytes(48).toString("hex");

test("cadastro, login, cliente, orçamento e isolamento entre usuários", async () => {
  const { app } = await import("./app.js");
  const { prisma } = await import("./infrastructure/prismaClient.js");
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const emailA = `teste-a-${suffix}@example.com`;
  const emailB = `teste-b-${suffix}@example.com`;

  async function request(path: string, method: string, body?: unknown, token?: string) {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "content-type": "application/json" }),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    return { status: response.status, body: await response.json() as Record<string, any> };
  }

  try {
    const registrationA = await request("/auth/register", "POST", {
      name: "Usuário A", email: emailA, password: "senha-segura-123",
    });
    assert.equal(registrationA.status, 201);
    const tokenA = registrationA.body.token as string;

    const registrationB = await request("/auth/register", "POST", {
      name: "Usuário B", email: emailB, password: "senha-segura-456",
    });
    assert.equal(registrationB.status, 201);
    const tokenB = registrationB.body.token as string;

    const login = await request("/auth/login", "POST", { email: emailA, password: "senha-segura-123" });
    assert.equal(login.status, 200);
    assert.equal(login.body.user.email, emailA);
    assert.equal((await request("/clients", "GET")).status, 401);
    assert.equal((await request("/clients", "GET", undefined, "token-invalido")).status, 401);

    const client = await request("/clients", "POST", { name: "Cliente A" }, tokenA);
    assert.equal(client.status, 201);
    const clientId = client.body.id as string;

    const proposalInput = {
      clientId,
      title: "Serviço de teste",
      discountCents: 99,
      items: [{ description: "Hora técnica", quantity: "2.50", unitPriceCents: 1999 }],
    };
    assert.equal((await request("/proposals", "POST", proposalInput, tokenB)).status, 404);
    assert.equal((await request("/proposals", "POST", { ...proposalInput, totalCents: 1 }, tokenA)).status, 400);

    const proposal = await request("/proposals", "POST", proposalInput, tokenA);
    assert.equal(proposal.status, 201);
    assert.equal(proposal.body.subtotalCents, 4998);
    assert.equal(proposal.body.totalCents, 4899);
    assert.equal(proposal.body.items[0].totalCents, 4998);

    const proposalId = proposal.body.id as string;
    assert.equal((await request(`/proposals/${proposalId}`, "GET", undefined, tokenA)).status, 200);
    assert.equal((await request(`/proposals/${proposalId}`, "GET", undefined, tokenB)).status, 404);
    assert.deepEqual((await request("/clients", "GET", undefined, tokenB)).body, []);
    assert.deepEqual((await request("/proposals", "GET", undefined, tokenB)).body, []);

    for (let attempt = 0; attempt < 10; attempt++) {
      assert.equal((await request("/auth/login", "POST", {
        email: emailA, password: "senha-incorreta",
      })).status, 401);
    }
    assert.equal((await request("/auth/login", "POST", {
      email: emailA, password: "senha-incorreta",
    })).status, 429);
  } finally {
    const users = await prisma.user.findMany({ where: { email: { in: [emailA, emailB] } }, select: { id: true } });
    const userIds = users.map((user) => user.id);
    await prisma.proposal.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.client.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await prisma.$disconnect();
  }
});
