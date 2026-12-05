<template>
  <main class="pagina-admin">
    <header class="cabecalho">
      <div>
        <span>Operação</span>
        <h1>Pedidos</h1>
        <p>Visualize e gerencie todas as compras realizadas na plataforma.</p>
      </div>
      <button class="botao secundario" @click="exportar">
        {{ exportando ? "Gerando..." : "Exportar relatório" }}
      </button>
    </header>
    <section class="metricas">
      <article>
        <small>Total de pedidos</small
        ><strong>{{ pedidosVendedor.length }}</strong>
      </article>
      <article>
        <small>Em andamento</small><strong>{{ andamento }}</strong>
      </article>
      <article>
        <small>Entregues</small><strong>{{ entregues }}</strong>
      </article>
      <article>
        <small>Valor movimentado</small><strong>{{ moeda(volume) }}</strong>
      </article>
    </section>
    <section class="filtros">
      <label class="busca"
        >Buscar<input
          v-model.trim="busca"
          placeholder="Pedido, cliente ou e-mail" /></label
      ><label
        >Status<select v-model="status">
          <option value="TODOS">Todos</option>
          <option v-for="(r, v) in rotulosStatusVenda" :key="v" :value="v">
            {{ r }}
          </option>
        </select></label
      ><label
        >Ordenar<select v-model="ordem">
          <option value="RECENTES">Mais recentes</option>
          <option value="ANTIGOS">Mais antigos</option>
          <option value="VALOR">Maior valor</option>
        </select></label
      ><button @click="limpar">Limpar</button>
    </section>
    <section class="tabela-card">
      <div class="topo">
        <h2>Todos os pedidos</h2>
        <span>{{ filtrados.length }} resultados</span>
      </div>
      <div class="tabela">
        <div class="linha cab">
          <span>Pedido</span><span>Cliente</span><span>Pagamento</span
          ><span>Total</span><span>Status</span><span>Data</span><span></span>
        </div>
        <article v-for="p in filtrados" :key="p.id" class="linha">
          <strong>#{{ p.id }}</strong>
          <div class="cliente">
            <span>{{ iniciais(p.cliente) }}</span>
            <div>
              <strong>{{ p.cliente }}</strong
              ><small>{{ p.email }}</small>
            </div>
          </div>
          <span>{{ p.pagamento }}</span
          ><strong>{{ moeda(totalPedido(p)) }}</strong
          ><span
            class="status"
            :class="p.status.toLowerCase().replace('_', '-')"
            >{{ rotulosStatusVenda[p.status] }}</span
          ><time>{{ data(p.data) }}</time
          ><RouterLink
            :to="{ name: 'admin-pedido-detalhes', params: { id: p.id } }"
            >Gerenciar →</RouterLink
          >
        </article>
      </div>
    </section>
    <div v-if="toast" class="toast">✓ {{ toast }}</div>
  </main>
</template>
<script setup lang="ts">
import { computed, ref } from "vue";
import {
  pedidosVendedor,
  rotulosStatusVenda,
  totalPedido,
  type StatusPedidoVendedor,
} from "@/data/vendedor";
const busca = ref(""),
  status = ref<StatusPedidoVendedor | "TODOS">("TODOS"),
  ordem = ref("RECENTES"),
  exportando = ref(false),
  toast = ref("");
const filtrados = computed(() =>
  pedidosVendedor
    .filter(
      (p) =>
        (!busca.value ||
          `${p.id} ${p.cliente} ${p.email}`
            .toLowerCase()
            .includes(busca.value.toLowerCase())) &&
        (status.value === "TODOS" || p.status === status.value)
    )
    .slice()
    .sort((a, b) =>
      ordem.value === "VALOR"
        ? totalPedido(b) - totalPedido(a)
        : ordem.value === "ANTIGOS"
        ? +new Date(a.data) - +new Date(b.data)
        : +new Date(b.data) - +new Date(a.data)
    )
);
const andamento = computed(
    () =>
      pedidosVendedor.filter(
        (p) => !["ENTREGUE", "CANCELADO"].includes(p.status)
      ).length
  ),
  entregues = computed(
    () => pedidosVendedor.filter((p) => p.status === "ENTREGUE").length
  ),
  volume = computed(() =>
    pedidosVendedor
      .filter((p) => p.status !== "CANCELADO")
      .reduce((s, p) => s + totalPedido(p), 0)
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
    .map((x) => x[0])
    .join("");
}
function data(v: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(v));
}
function limpar(): void {
  busca.value = "";
  status.value = "TODOS";
  ordem.value = "RECENTES";
}
function exportar(): void {
  exportando.value = true;
  window.setTimeout(() => {
    exportando.value = false;
    toast.value = "Relatório preparado.";
    window.setTimeout(() => (toast.value = ""), 2000);
  }, 600);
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
  margin-bottom: 20px;
}
.cabecalho > div > span {
  color: var(--s);
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
}
.cabecalho h1 {
  margin: 4px 0;
  font-size: 32px;
}
.cabecalho p {
  margin: 0;
  color: var(--s);
}
.botao {
  padding: 10px 15px;
  border-radius: 8px;
  font-weight: 800;
}
.secundario {
  border: 1px solid var(--b);
  background: #fff;
}
.metricas {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}
.metricas article {
  display: flex;
  flex-direction: column;
  padding: 15px;
  border: 1px solid var(--b);
  border-radius: 9px;
  background: #fff;
}
.metricas small {
  color: var(--s);
}
.metricas strong {
  font-size: 20px;
}
.filtros {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 12px;
  align-items: end;
  margin-bottom: 16px;
  padding: 15px;
  border: 1px solid var(--b);
  border-radius: 9px;
  background: #fff;
}
.filtros label {
  display: flex;
  flex-direction: column;
  gap: 5px;
  color: var(--s);
  font-size: 10px;
  font-weight: 700;
}
.filtros input,
.filtros select {
  height: 39px;
  padding: 8px;
  border: 1px solid var(--b);
  border-radius: 7px;
  background: #fff;
}
.filtros button {
  height: 39px;
  border: 0;
  background: none;
  font-weight: 800;
}
.tabela-card {
  overflow: hidden;
  border: 1px solid var(--b);
  border-radius: 10px;
  background: #fff;
}
.topo {
  display: flex;
  justify-content: space-between;
  padding: 16px 18px;
}
.topo h2 {
  margin: 0;
  font-size: 17px;
}
.topo span {
  color: var(--s);
  font-size: 11px;
}
.linha {
  display: grid;
  grid-template-columns: 0.8fr 1.3fr 1fr 0.7fr 1fr 0.85fr 0.7fr;
  gap: 10px;
  align-items: center;
  padding: 12px 18px;
  border-top: 1px solid #e5e7eb;
  font-size: 10px;
}
.cab {
  background: #f8fafc;
  color: var(--s);
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
}
.cliente {
  display: flex;
  align-items: center;
  gap: 7px;
}
.cliente > span {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border-radius: 50%;
  background: #eff4ff;
  font-size: 8px;
  font-weight: 900;
}
.cliente div {
  display: flex;
  min-width: 0;
  flex-direction: column;
}
.cliente small {
  overflow: hidden;
  color: var(--s);
  font-size: 8px;
  text-overflow: ellipsis;
}
.status {
  width: max-content;
  padding: 5px 7px;
  border-radius: 999px;
  font-size: 8px;
  font-weight: 800;
}
.novo {
  background: #e0f2fe;
  color: #075985;
}
.pago {
  background: #ede9fe;
  color: #5b21b6;
}
.em-preparacao {
  background: #fef3c7;
  color: #92400e;
}
.enviado {
  background: #dbeafe;
  color: #1e40af;
}
.entregue {
  background: #dcfce7;
  color: #166534;
}
.cancelado {
  background: #fee2e2;
  color: #991b1b;
}
.linha a {
  color: var(--p);
  font-weight: 800;
  text-decoration: none;
}
.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  padding: 13px 17px;
  border-radius: 8px;
  background: #166534;
  color: #fff;
}
@media (max-width: 900px) {
  .tabela {
    overflow: auto;
  }
  .linha {
    min-width: 950px;
  }
  .metricas {
    grid-template-columns: 1fr 1fr;
  }
  .filtros {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
