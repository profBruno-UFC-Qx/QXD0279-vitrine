<template>
  <main class="pagina-admin">
    <header class="cabecalho">
      <div>
        <span class="sobrelinha">Painel administrativo</span>
        <h1>Visão geral</h1>
        <p>Acompanhe os principais indicadores e atividades da plataforma.</p>
      </div>
      <span class="atualizado">Atualizado agora</span>
    </header>
    <section class="metricas">
      <article>
        <span class="icone azul">U</span>
        <div>
          <small>Usuários cadastrados</small
          ><strong>{{ usuariosAdmin.length }}</strong
          ><em>{{ clientes }} clientes · {{ vendedores }} vendedores</em>
        </div>
      </article>
      <article>
        <span class="icone roxo">P</span>
        <div>
          <small>Produtos</small><strong>{{ produtosVendedor.length }}</strong
          ><em>{{ produtosAtivos }} anúncios ativos</em>
        </div>
      </article>
      <article>
        <span class="icone amarelo">▤</span>
        <div>
          <small>Pedidos pendentes</small><strong>{{ pedidosPendentes }}</strong
          ><em>Precisam de acompanhamento</em>
        </div>
      </article>
      <article>
        <span class="icone verde">R$</span>
        <div>
          <small>Volume de vendas</small
          ><strong>{{ moeda(volumeVendas) }}</strong
          ><em>Pedidos não cancelados</em>
        </div>
      </article>
    </section>
    <div class="grade">
      <section class="card atividade">
        <div class="titulo">
          <div>
            <h2>Pedidos recentes</h2>
            <p>Últimas movimentações da plataforma</p>
          </div>
          <RouterLink :to="{ name: 'admin-pedidos' }">Ver todos</RouterLink>
        </div>
        <article v-for="pedido in pedidosVendedor.slice(0, 5)" :key="pedido.id">
          <div class="avatar">{{ iniciais(pedido.cliente) }}</div>
          <div>
            <strong>{{ pedido.cliente }}</strong
            ><span
              >Pedido #{{ pedido.id }} · {{ quantidade(pedido) }} itens</span
            >
          </div>
          <b>{{ moeda(totalPedido(pedido)) }}</b
          ><span
            class="status"
            :class="pedido.status.toLowerCase().replace('_', '-')"
            >{{ rotulosStatusVenda[pedido.status] }}</span
          >
        </article>
      </section>
      <aside class="lateral">
        <section class="card atalhos">
          <h2>Ações rápidas</h2>
          <RouterLink :to="{ name: 'admin-usuarios' }"
            ><span>U</span>
            <div>
              <strong>Gerenciar usuários</strong
              ><small>Papéis, acessos e situação</small>
            </div>
            <b>›</b></RouterLink
          ><RouterLink :to="{ name: 'admin-produtos' }"
            ><span>P</span>
            <div>
              <strong>Novo produto</strong><small>Gerenciar catálogo</small>
            </div>
            <b>›</b></RouterLink
          ><RouterLink :to="{ name: 'admin-categorias' }"
            ><span>C</span>
            <div>
              <strong>Categorias</strong
              ><small>{{ categoriasAdmin.length }} cadastradas</small>
            </div>
            <b>›</b></RouterLink
          ><RouterLink :to="{ name: 'admin-estoque' }"
            ><span>E</span>
            <div>
              <strong>Estoque crítico</strong
              ><small>{{ criticos }} produtos precisam de atenção</small>
            </div>
            <b>›</b></RouterLink
          >
        </section>
        <section class="card saude">
          <h2>Saúde da plataforma</h2>
          <div>
            <span>Produtos disponíveis</span
            ><strong>{{ percentualDisponivel }}%</strong>
          </div>
          <progress :value="percentualDisponivel" max="100"></progress>
          <div>
            <span>Usuários ativos</span
            ><strong>{{ percentualUsuarios }}%</strong>
          </div>
          <progress :value="percentualUsuarios" max="100"></progress>
        </section>
      </aside>
    </div>
  </main>
</template>
<script setup lang="ts">
import { computed } from "vue";
import { usuariosAdmin, categoriasAdmin } from "@/data/admin";
import {
  pedidosVendedor,
  produtosVendedor,
  rotulosStatusVenda,
  totalPedido,
  type PedidoVendedor,
} from "@/data/vendedor";
const clientes = computed(
    () => usuariosAdmin.filter((u) => u.papel === "CLIENTE").length
  ),
  vendedores = computed(
    () => usuariosAdmin.filter((u) => u.papel === "VENDEDOR").length
  ),
  produtosAtivos = computed(
    () => produtosVendedor.filter((p) => p.status === "ATIVO").length
  ),
  pedidosPendentes = computed(
    () =>
      pedidosVendedor.filter((p) =>
        ["NOVO", "PAGO", "EM_PREPARACAO"].includes(p.status)
      ).length
  ),
  volumeVendas = computed(() =>
    pedidosVendedor
      .filter((p) => p.status !== "CANCELADO")
      .reduce((s, p) => s + totalPedido(p), 0)
  ),
  criticos = computed(
    () => produtosVendedor.filter((p) => p.estoque <= p.estoqueMinimo).length
  ),
  percentualDisponivel = computed(() =>
    Math.round(
      (produtosVendedor.filter((p) => p.estoque > 0).length /
        produtosVendedor.length) *
        100
    )
  ),
  percentualUsuarios = computed(() =>
    Math.round(
      (usuariosAdmin.filter((u) => u.status === "ATIVO").length /
        usuariosAdmin.length) *
        100
    )
  );
function moeda(v: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(v);
}
function iniciais(n: string): string {
  return n
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
}
function quantidade(p: PedidoVendedor): number {
  return p.itens.reduce((s, i) => s + i.quantidade, 0);
}
</script>
<style scoped>
* {
  box-sizing: border-box;
}
.pagina-admin {
  --p: #212b3a;
  --t: #121c2a;
  --s: #585f6c;
  --b: #c5c6cc;
  --soft: #eff4ff;
  max-width: 1240px;
  margin: auto;
  padding: 28px 24px 80px;
  color: var(--t);
  font-family: Inter, Arial, sans-serif;
  text-align: left;
}
.cabecalho {
  display: flex;
  align-items: end;
  justify-content: space-between;
  margin-bottom: 22px;
}
.sobrelinha {
  color: var(--s);
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.cabecalho h1 {
  margin: 4px 0;
  font-size: 32px;
}
.cabecalho p {
  margin: 0;
  color: var(--s);
}
.atualizado {
  color: var(--s);
  font-size: 11px;
}
.metricas {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 20px;
}
.metricas article {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 17px;
  border: 1px solid var(--b);
  border-radius: 10px;
  background: #fff;
}
.icone {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 900;
}
.azul {
  background: #e0f2fe;
  color: #075985;
}
.roxo {
  background: #ede9fe;
  color: #5b21b6;
}
.amarelo {
  background: #fef3c7;
  color: #92400e;
}
.verde {
  background: #dcfce7;
  color: #166534;
}
.metricas div {
  display: flex;
  min-width: 0;
  flex-direction: column;
}
.metricas small,
.metricas em {
  color: var(--s);
  font-size: 10px;
  font-style: normal;
}
.metricas strong {
  margin: 2px 0;
  font-size: 20px;
}
.grade {
  display: grid;
  grid-template-columns: minmax(0, 2fr) 340px;
  gap: 20px;
}
.card {
  padding: 20px;
  border: 1px solid var(--b);
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(18, 28, 42, 0.04);
}
.titulo {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}
.titulo h2,
.card h2 {
  margin: 0;
  font-size: 17px;
}
.titulo p {
  margin: 3px 0;
  color: var(--s);
  font-size: 11px;
}
.titulo a {
  color: var(--p);
  font-size: 11px;
  font-weight: 800;
}
.atividade article {
  display: grid;
  grid-template-columns: 36px 1fr auto 115px;
  gap: 10px;
  align-items: center;
  padding: 13px 0;
  border-top: 1px solid #e5e7eb;
}
.avatar {
  display: grid;
  width: 33px;
  height: 33px;
  place-items: center;
  border-radius: 50%;
  background: var(--soft);
  font-size: 9px;
  font-weight: 800;
}
.atividade article > div:nth-child(2) {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.atividade span {
  color: var(--s);
  font-size: 10px;
}
.status {
  width: max-content;
  padding: 5px 7px;
  border-radius: 999px;
  font-weight: 700;
}
.novo {
  background: #e0f2fe !important;
  color: #075985 !important;
}
.pago {
  background: #ede9fe !important;
  color: #5b21b6 !important;
}
.em-preparacao {
  background: #fef3c7 !important;
  color: #92400e !important;
}
.enviado {
  background: #dbeafe !important;
  color: #1e40af !important;
}
.entregue {
  background: #dcfce7 !important;
  color: #166534 !important;
}
.cancelado {
  background: #fee2e2 !important;
  color: #991b1b !important;
}
.lateral {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.atalhos h2,
.saude h2 {
  margin-bottom: 12px;
}
.atalhos a {
  display: grid;
  grid-template-columns: 31px 1fr auto;
  gap: 9px;
  align-items: center;
  padding: 10px 0;
  border-top: 1px solid #e5e7eb;
  color: var(--t);
  text-decoration: none;
}
.atalhos a > span {
  display: grid;
  width: 31px;
  height: 31px;
  place-items: center;
  border-radius: 7px;
  background: var(--soft);
  font-size: 10px;
  font-weight: 900;
}
.atalhos a div {
  display: flex;
  flex-direction: column;
}
.atalhos small {
  color: var(--s);
  font-size: 9px;
}
.saude div {
  display: flex;
  justify-content: space-between;
  margin: 12px 0 5px;
  font-size: 11px;
}
.saude progress {
  width: 100%;
  height: 7px;
  accent-color: #212b3a;
}
@media (max-width: 900px) {
  .metricas {
    grid-template-columns: repeat(2, 1fr);
  }
  .grade {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 520px) {
  .metricas {
    grid-template-columns: 1fr;
  }
}
</style>
