<template>
  <main class="pagina-admin">
    <template v-if="pedido"
      ><nav class="breadcrumb">
        <RouterLink :to="{ name: 'admin-pedidos' }">Pedidos</RouterLink
        ><span>/</span><strong>#{{ pedido.id }}</strong>
      </nav>
      <header class="cabecalho">
        <div>
          <h1>Pedido #{{ pedido.id }}</h1>
          <p>Realizado em {{ data(pedido.data) }}</p>
        </div>
        <span
          class="status"
          :class="pedido.status.toLowerCase().replace('_', '-')"
          >{{ rotulosStatusVenda[pedido.status] }}</span
        >
      </header>
      <section class="aviso">
        <div>
          <strong>Gerenciamento administrativo</strong>
          <p>
            Alterações de status são registradas e ficam visíveis para cliente e
            vendedor.
          </p>
        </div>
        <button @click="modalStatus = true">Alterar status</button>
      </section>
      <div class="layout">
        <div class="principal">
          <section class="card">
            <h2>Itens do pedido</h2>
            <article v-for="item in pedido.itens" :key="item.id" class="item">
              <div class="miniatura" :class="`tema-${item.tema}`">◇</div>
              <div>
                <strong>{{ item.nome }}</strong
                ><span
                  >Produto #{{ item.produtoId }} · Tam. {{ item.tamanho }} ·
                  {{ item.cor }}</span
                ><small>{{ item.quantidade }} × {{ moeda(item.preco) }}</small>
              </div>
              <b>{{ moeda(item.quantidade * item.preco) }}</b>
            </article>
          </section>
          <section class="card">
            <h2>Cliente e entrega</h2>
            <div class="dados">
              <div>
                <small>Cliente</small><strong>{{ pedido.cliente }}</strong
                ><span>{{ pedido.email }}</span>
              </div>
              <div>
                <small>Endereço</small><strong>{{ pedido.endereco }}</strong>
              </div>
              <div>
                <small>Rastreamento</small
                ><strong>{{ pedido.rastreio || "Ainda não informado" }}</strong>
              </div>
            </div>
          </section>
          <section class="card">
            <h2>Registro administrativo</h2>
            <textarea
              v-model="nota"
              rows="3"
              placeholder="Observação interna sobre o pedido"
            ></textarea
            ><button class="botao secundario" @click="salvarNota">
              Salvar observação
            </button>
          </section>
        </div>
        <aside>
          <section class="card resumo">
            <h2>Resumo financeiro</h2>
            <dl>
              <div>
                <dt>Produtos</dt>
                <dd>{{ moeda(subtotalPedido(pedido)) }}</dd>
              </div>
              <div>
                <dt>Frete</dt>
                <dd>{{ moeda(pedido.frete) }}</dd>
              </div>
              <div>
                <dt>Desconto</dt>
                <dd>− {{ moeda(pedido.desconto) }}</dd>
              </div>
              <div class="total">
                <dt>Total pago</dt>
                <dd>{{ moeda(totalPedido(pedido)) }}</dd>
              </div>
            </dl>
            <p>
              <span>Pagamento</span><strong>{{ pedido.pagamento }}</strong>
            </p>
          </section>
          <section class="card acoes">
            <h2>Ações</h2>
            <button @click="modalStatus = true">Alterar status</button
            ><button @click="editarRastreio">Editar rastreamento</button
            ><button
              class="perigo"
              :disabled="
                pedido.status === 'CANCELADO' || pedido.status === 'ENTREGUE'
              "
              @click="cancelar"
            >
              Cancelar pedido
            </button>
          </section>
        </aside>
      </div>
      <div
        v-if="modalStatus"
        class="fundo-modal"
        @click.self="modalStatus = false"
      >
        <form class="modal" @submit.prevent="salvarStatus">
          <header>
            <div>
              <h2>Alterar status do pedido</h2>
              <p>#{{ pedido.id }}</p>
            </div>
            <button type="button" @click="modalStatus = false">×</button>
          </header>
          <label
            >Novo status<select v-model="novoStatus">
              <option v-for="(r, v) in rotulosStatusVenda" :key="v" :value="v">
                {{ r }}
              </option>
            </select></label
          ><label
            >Código de rastreamento<input
              v-model.trim="rastreio"
              placeholder="Opcional" /></label
          ><label
            >Motivo/observação<textarea
              v-model="motivo"
              rows="3"
              placeholder="Registre o motivo da alteração"
            ></textarea>
          </label>
          <div class="nota">
            Essa atualização será refletida no acompanhamento do pedido.
          </div>
          <footer>
            <button
              class="botao secundario"
              type="button"
              @click="modalStatus = false"
            >
              Voltar</button
            ><button class="botao primario">Confirmar alteração</button>
          </footer>
        </form>
      </div>
      <div v-if="toast" class="toast">✓ {{ toast }}</div></template
    >
    <section v-else class="vazio">
      <h1>Pedido não encontrado</h1>
      <RouterLink :to="{ name: 'admin-pedidos' }"
        >Voltar aos pedidos</RouterLink
      >
    </section>
  </main>
</template>
<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import {
  pedidosVendedor,
  rotulosStatusVenda,
  subtotalPedido,
  totalPedido,
  type StatusPedidoVendedor,
  atualizarStatusPedido,
  buscarPedidoVendedor,
} from "@/data/vendedor";
const route = useRoute(),
  modalStatus = ref(false),
  novoStatus = ref<StatusPedidoVendedor>("NOVO"),
  rastreio = ref(""),
  motivo = ref(""),
  nota = ref(""),
  toast = ref("");
const pedido = computed(() =>
  pedidosVendedor.find((p) => p.id === String(route.params.id))
);
watch(pedido, valor => { if (valor) { novoStatus.value = valor.status; rastreio.value = valor.rastreio || ""; } }, { immediate: true });
onMounted(() => { void buscarPedidoVendedor(String(route.params.id)).catch(() => undefined); });
function moeda(v: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(v);
}
function data(v: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(v));
}
async function salvarStatus(): Promise<void> {
  if (pedido.value) await atualizarStatusPedido(pedido.value.id, novoStatus.value, rastreio.value);
  modalStatus.value = false;
  notificar("Status do pedido atualizado.");
}
function editarRastreio(): void {
  novoStatus.value = pedido.value?.status || "NOVO";
  rastreio.value = pedido.value?.rastreio || "";
  modalStatus.value = true;
}
function cancelar(): void {
  novoStatus.value = "CANCELADO";
  motivo.value = "Cancelamento administrativo";
  modalStatus.value = true;
}
function salvarNota(): void {
  notificar("Observação administrativa salva.");
}
function notificar(t: string): void {
  toast.value = t;
  window.setTimeout(() => (toast.value = ""), 2300);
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
.breadcrumb {
  display: flex;
  gap: 6px;
  margin-bottom: 13px;
  color: var(--s);
  font-size: 11px;
}
.breadcrumb a {
  color: inherit;
}
.cabecalho {
  display: flex;
  align-items: end;
  justify-content: space-between;
  margin-bottom: 18px;
}
.cabecalho h1 {
  margin: 0;
  font-size: 30px;
}
.cabecalho p {
  margin: 4px 0;
  color: var(--s);
}
.status {
  padding: 7px 10px;
  border-radius: 999px;
  font-size: 10px;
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
.aviso {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
  padding: 13px 16px;
  border-radius: 9px;
  background: #eff4ff;
}
.aviso p {
  margin: 2px 0;
  color: var(--s);
  font-size: 10px;
}
.aviso button {
  padding: 8px 12px;
  border: 0;
  border-radius: 7px;
  background: var(--p);
  color: #fff;
  font-weight: 800;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 2fr) 330px;
  gap: 18px;
}
.principal,
aside {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.card {
  padding: 20px;
  border: 1px solid var(--b);
  border-radius: 10px;
  background: #fff;
}
.card h2 {
  margin: 0 0 15px;
  font-size: 17px;
}
.item {
  display: grid;
  grid-template-columns: 55px 1fr auto;
  gap: 11px;
  align-items: center;
  padding: 12px 0;
  border-top: 1px solid #e5e7eb;
}
.miniatura {
  display: grid;
  width: 55px;
  height: 62px;
  place-items: center;
  border-radius: 7px;
  background: #e5e7eb;
}
.tema-1,
.tema-5 {
  background: #dbe4ec;
}
.tema-2 {
  background: #f0ece3;
}
.tema-3,
.tema-7 {
  background: #e3e5e8;
}
.tema-6,
.tema-8 {
  background: #e8e0d8;
}
.item > div:nth-child(2) {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.item span,
.item small {
  color: var(--s);
  font-size: 10px;
}
.dados {
  display: grid;
  grid-template-columns: 1fr 1.5fr 1fr;
  gap: 15px;
}
.dados div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.dados small,
.dados span {
  color: var(--s);
  font-size: 10px;
}
.dados strong {
  font-size: 12px;
  line-height: 1.5;
}
.card textarea {
  width: 100%;
  padding: 9px;
  border: 1px solid var(--b);
  border-radius: 7px;
  font: inherit;
}
.botao {
  padding: 9px 13px;
  border-radius: 7px;
  font-weight: 800;
}
.primario {
  border: 1px solid var(--p);
  background: var(--p);
  color: #fff;
}
.secundario {
  border: 1px solid var(--b);
  background: #fff;
}
.principal > .card > .botao {
  display: block;
  margin: 9px 0 0 auto;
}
.resumo dl {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin: 0;
}
.resumo dl div {
  display: flex;
  justify-content: space-between;
  color: var(--s);
  font-size: 11px;
}
.resumo dd {
  margin: 0;
}
.resumo .total {
  padding-top: 11px;
  border-top: 1px solid var(--b);
  color: var(--t);
  font-size: 15px;
  font-weight: 800;
}
.resumo p {
  display: flex;
  flex-direction: column;
  padding-top: 12px;
  border-top: 1px solid var(--b);
}
.resumo p span {
  color: var(--s);
  font-size: 9px;
}
.acoes button {
  width: 100%;
  margin-top: 6px;
  padding: 9px;
  border: 1px solid var(--b);
  border-radius: 7px;
  background: #fff;
  color: var(--p);
  font-weight: 800;
}
.acoes .perigo {
  color: #ba1a1a;
}
.acoes button:disabled {
  opacity: 0.4;
}
.fundo-modal {
  position: fixed;
  z-index: 100;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(18, 28, 42, 0.5);
}
.modal {
  width: min(100%, 510px);
  padding: 23px;
  border-radius: 12px;
  background: #fff;
}
.modal header {
  display: flex;
  justify-content: space-between;
}
.modal h2 {
  margin: 0;
}
.modal header p {
  margin: 3px 0;
  color: var(--s);
  font-size: 10px;
}
.modal header button {
  border: 0;
  background: none;
  font-size: 24px;
}
.modal label {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 13px;
  color: var(--s);
  font-size: 10px;
  font-weight: 800;
}
.modal input,
.modal select,
.modal textarea {
  padding: 9px;
  border: 1px solid var(--b);
  border-radius: 7px;
  background: #fff;
  font: inherit;
}
.nota {
  margin-top: 13px;
  padding: 9px;
  border-radius: 7px;
  background: #eff4ff;
  color: var(--s);
  font-size: 10px;
}
.modal footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 18px;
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
.vazio {
  text-align: center;
}
@media (max-width: 800px) {
  .layout {
    grid-template-columns: 1fr;
  }
  .dados {
    grid-template-columns: 1fr;
  }
}
</style>
