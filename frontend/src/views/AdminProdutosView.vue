<template>
  <main class="pagina-admin">
    <header class="cabecalho">
      <div>
        <span>Catálogo</span>
        <h1>Produtos</h1>
        <p>Cadastre e gerencie todos os produtos da plataforma.</p>
      </div>
      <button class="botao primario" @click="novo">+ Novo produto</button>
    </header>
    <section class="filtros">
      <label class="busca"
        >Buscar<input
          v-model.trim="busca"
          placeholder="Nome, categoria ou código" /></label
      ><label
        >Categoria<select v-model="categoria">
          <option value="TODAS">Todas</option>
          <option v-for="c in categoriasAdmin" :key="c.id">{{ c.nome }}</option>
        </select></label
      ><label
        >Status<select v-model="status">
          <option value="TODOS">Todos</option>
          <option value="ATIVO">Ativos</option>
          <option value="PAUSADO">Pausados</option>
          <option value="SEM_ESTOQUE">Sem estoque</option>
        </select></label
      ><RouterLink class="botao secundario" :to="{ name: 'admin-estoque' }"
        >Ver estoque</RouterLink
      >
    </section>
    <section class="tabela-card">
      <div class="topo">
        <h2>Catálogo completo</h2>
        <span>{{ filtrados.length }} produtos</span>
      </div>
      <div class="tabela">
        <div class="linha cab">
          <span>Produto</span><span>Categoria</span><span>Preço</span
          ><span>Estoque</span><span>Status</span><span>Vendas</span
          ><span></span>
        </div>
        <article v-for="p in filtrados" :key="p.id" class="linha">
          <div class="produto">
            <div class="miniatura" :class="`tema-${p.tema}`">◇</div>
            <div>
              <strong>{{ p.nome }}</strong
              ><small>#{{ p.id }} · Tam. {{ p.tamanho }}</small>
            </div>
          </div>
          <span>{{ p.categoria }}</span
          ><strong>{{ moeda(p.preco) }}</strong
          ><span :class="{ critico: p.estoque <= p.estoqueMinimo }"
            >{{ p.estoque }} un.</span
          ><span class="status" :class="p.status.toLowerCase()">{{
            p.status === "ATIVO" ? "Ativo" : "Pausado"
          }}</span
          ><strong>{{ p.vendas }}</strong>
          <div class="acoes">
            <button @click="editar(p)">Editar</button
            ><button class="perigo" @click="pedirExclusao(p)">Excluir</button>
          </div>
        </article>
      </div>
    </section>
    <div v-if="modal" class="fundo-modal" @click.self="modal = false">
      <form class="modal" @submit.prevent="salvar">
        <header>
          <div>
            <h2>{{ selecionado ? "Editar produto" : "Novo produto" }}</h2>
            <p>Informações exibidas no catálogo da Vitrine.</p>
          </div>
          <button type="button" @click="modal = false">×</button>
        </header>
        <div class="grade">
          <label class="largo"
            >Nome *<input v-model.trim="form.nome" required /></label
          ><label
            >Categoria *<select v-model="form.categoria" required>
              <option value="">Selecione</option>
              <option
                v-for="c in categoriasAdmin.filter((c) => c.ativa)"
                :key="c.id"
              >
                {{ c.nome }}
              </option>
            </select></label
          ><label>Tamanho *<input v-model.trim="form.tamanho" required /></label
          ><label
            >Preço *<input
              v-model.number="form.preco"
              type="number"
              min="0.01"
              step="0.01"
              required /></label
          ><label
            >Estoque *<input
              v-model.number="form.estoque"
              type="number"
              min="0"
              required /></label
          ><label
            >Estoque mínimo<input
              v-model.number="form.estoqueMinimo"
              type="number"
              min="0" /></label
          ><label
            >Status<select v-model="form.status">
              <option value="ATIVO">Ativo</option>
              <option value="PAUSADO">Pausado</option>
            </select></label
          >
        </div>
        <footer>
          <button class="botao secundario" type="button" @click="modal = false">
            Cancelar</button
          ><button class="botao primario">Salvar produto</button>
        </footer>
      </form>
    </div>
    <div v-if="excluir" class="fundo-modal" @click.self="excluir = null">
      <section class="confirmacao">
        <span>!</span>
        <h2>Excluir produto?</h2>
        <p>
          <strong>{{ excluir.nome }}</strong> será removido do catálogo e
          deixará de aparecer na loja.
        </p>
        <div>
          <button class="botao secundario" @click="excluir = null">
            Voltar</button
          ><button class="botao excluir" :disabled="excluindo" @click="confirmarExclusao">
            {{ excluindo ? "Excluindo..." : "Excluir produto" }}
          </button>
        </div>
      </section>
    </div>
    <div v-if="erroOperacao" class="fundo-modal camada-erro" @click.self="erroOperacao = ''">
      <section class="confirmacao erro-operacao" role="alertdialog" aria-modal="true" aria-labelledby="titulo-erro-produto">
        <span aria-hidden="true">!</span>
        <h2 id="titulo-erro-produto">Não foi possível excluir</h2>
        <p>{{ erroOperacao }}</p>
        <div>
          <button class="botao primario" autofocus @click="erroOperacao = ''">Entendi</button>
        </div>
      </section>
    </div>
    <div v-if="toast" class="toast">✓ {{ toast }}</div>
  </main>
</template>
<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { categoriasAdmin, usuariosAdmin } from "@/data/admin";
import { api, ApiError } from "@/services/api";
import {
  produtosVendedor,
  type ProdutoVendedor,
  type StatusProduto,
  carregarProdutosVendedor,
} from "@/data/vendedor";
const busca = ref(""),
  categoria = ref("TODAS"),
  status = ref("TODOS"),
  modal = ref(false),
  selecionado = ref<ProdutoVendedor | null>(null),
  excluir = ref<ProdutoVendedor | null>(null),
  excluindo = ref(false),
  erroOperacao = ref(""),
  toast = ref("");
const form = reactive<{
  nome: string;
  categoria: string;
  tamanho: string;
  preco: number;
  estoque: number;
  estoqueMinimo: number;
  status: StatusProduto;
}>({
  nome: "",
  categoria: "",
  tamanho: "",
  preco: 0,
  estoque: 0,
  estoqueMinimo: 2,
  status: "ATIVO",
});
const filtrados = computed(() =>
  produtosVendedor.filter(
    (p) =>
      (!busca.value ||
        `${p.id} ${p.nome} ${p.categoria}`
          .toLowerCase()
          .includes(busca.value.toLowerCase())) &&
      (categoria.value === "TODAS" || p.categoria === categoria.value) &&
      (status.value === "TODOS" ||
        (status.value === "SEM_ESTOQUE"
          ? p.estoque === 0
          : p.status === status.value))
  )
);
function moeda(v: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(v);
}
function novo(): void {
  selecionado.value = null;
  Object.assign(form, {
    nome: "",
    categoria: "",
    tamanho: "",
    preco: 0,
    estoque: 0,
    estoqueMinimo: 2,
    status: "ATIVO",
  });
  modal.value = true;
}
function editar(p: ProdutoVendedor): void {
  selecionado.value = p;
  Object.assign(form, p);
  modal.value = true;
}
async function salvar(): Promise<void> {
  const categoriaSelecionada = categoriasAdmin.find(c => c.nome === form.categoria);
  const vendedorId = selecionado.value?.vendedorId ?? usuariosAdmin.find(u => u.papel === "VENDEDOR")?.id;
  if (!categoriaSelecionada || !vendedorId) return;
  const corpo = { name: form.nome, description: selecionado.value?.descricao ?? "Produto cadastrado pela administração da Vitrine.", price: form.preco, stock: form.estoque, minimumStock: form.estoqueMinimo, size: form.tamanho, color: selecionado.value?.cor ?? "Não informada", condition: selecionado.value?.condicao ?? "Bom estado", composition: selecionado.value?.composicao ?? "Não informada", categoryId: categoriaSelecionada.id, sellerId: vendedorId, status: form.status };
  if (selecionado.value) await api.patch(`/products/${selecionado.value.id}`, corpo); else await api.post("/products", corpo);
  await carregarProdutosVendedor(true);
  modal.value = false;
  notificar("Produto salvo com sucesso.");
}
function pedirExclusao(p: ProdutoVendedor): void {
  erroOperacao.value = "";
  excluir.value = p;
}
async function confirmarExclusao(): Promise<void> {
  if (!excluir.value || excluindo.value) return;
  excluindo.value = true;
  try {
    await api.delete(`/products/${excluir.value.id}`);
    await carregarProdutosVendedor(true);
    excluir.value = null;
    notificar("Produto excluído.");
  } catch (erro) {
    excluir.value = null;
    erroOperacao.value = mensagemErro(erro);
  } finally {
    excluindo.value = false;
  }
}
function mensagemErro(erro: unknown): string {
  if (erro instanceof ApiError) return erro.message;
  if (erro instanceof Error) return erro.message;
  return "Ocorreu um erro inesperado. Tente novamente.";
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 15px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 800;
  text-decoration: none;
}
.primario {
  border: 1px solid var(--p);
  background: var(--p);
  color: #fff;
}
.secundario {
  border: 1px solid var(--b);
  background: #fff;
  color: var(--p);
}
.filtros {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 12px;
  align-items: end;
  margin-bottom: 17px;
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
.tabela-card {
  overflow: hidden;
  border: 1px solid var(--b);
  border-radius: 10px;
  background: #fff;
}
.topo {
  display: flex;
  justify-content: space-between;
  padding: 16px 19px;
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
  grid-template-columns: 1.7fr 0.7fr 0.7fr 0.55fr 0.65fr 0.4fr 0.8fr;
  gap: 11px;
  align-items: center;
  padding: 12px 18px;
  border-top: 1px solid #e5e7eb;
  font-size: 11px;
}
.cab {
  padding-block: 9px;
  background: #f8fafc;
  color: var(--s);
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
}
.produto {
  display: flex;
  align-items: center;
  gap: 9px;
}
.produto > div:last-child {
  display: flex;
  min-width: 0;
  flex-direction: column;
}
.produto small {
  color: var(--s);
  font-size: 9px;
}
.miniatura {
  display: grid;
  width: 39px;
  height: 44px;
  place-items: center;
  border-radius: 6px;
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
.tema-4,
.tema-6,
.tema-8 {
  background: #e8e0d8;
}
.critico {
  color: #ba1a1a;
  font-weight: 800;
}
.status {
  width: max-content;
  padding: 5px 7px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 800;
}
.ativo {
  background: #dcfce7;
  color: #166534;
}
.pausado {
  background: #f1f5f9;
  color: #475569;
}
.acoes {
  display: flex;
  gap: 5px;
}
.acoes button {
  border: 0;
  background: none;
  color: var(--p);
  cursor: pointer;
  font-size: 10px;
  font-weight: 800;
}
.acoes .perigo {
  color: #ba1a1a;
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
.camada-erro {
  z-index: 110;
}
.modal,
.confirmacao {
  width: min(100%, 590px);
  padding: 23px;
  border-radius: 12px;
  background: #fff;
}
.modal header {
  display: flex;
  justify-content: space-between;
}
.modal h2,
.confirmacao h2 {
  margin: 0;
}
.modal header p {
  margin: 3px 0;
  color: var(--s);
  font-size: 11px;
}
.modal header button {
  border: 0;
  background: none;
  font-size: 24px;
}
.grade {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 13px;
  margin-top: 18px;
}
.grade label {
  display: flex;
  flex-direction: column;
  gap: 5px;
  color: var(--s);
  font-size: 10px;
  font-weight: 800;
}
.grade .largo {
  grid-column: 1/-1;
}
.grade input,
.grade select {
  height: 40px;
  padding: 8px;
  border: 1px solid var(--b);
  border-radius: 7px;
  background: #fff;
}
.modal footer,
.confirmacao > div {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  margin-top: 20px;
}
.confirmacao {
  text-align: center;
}
.confirmacao > span {
  display: grid;
  width: 45px;
  height: 45px;
  margin: auto;
  place-items: center;
  border-radius: 50%;
  background: #fee2e2;
  color: #991b1b;
}
.confirmacao p {
  color: var(--s);
}
.erro-operacao {
  max-width: 440px;
}
.erro-operacao > div {
  justify-content: center;
}
.botao:disabled,
.excluir:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
.excluir {
  border: 1px solid #ba1a1a;
  background: #ba1a1a;
  color: #fff;
}
.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  padding: 13px 17px;
  border-radius: 8px;
  background: #166534;
  color: #fff;
  font-size: 12px;
  font-weight: 800;
}
@media (max-width: 900px) {
  .tabela {
    overflow: auto;
  }
  .linha {
    min-width: 950px;
  }
  .filtros {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
