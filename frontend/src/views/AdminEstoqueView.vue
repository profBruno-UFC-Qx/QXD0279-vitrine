<template>
  <main class="pagina-admin">
    <header class="cabecalho">
      <div>
        <span>Operação</span>
        <h1>Estoque geral</h1>
        <p>Controle a disponibilidade de todos os produtos da plataforma.</p>
      </div>
      <button
        class="botao primario"
        :disabled="!pendentes.length"
        @click="salvar"
      >
        {{
          salvando ? "Salvando..." : `Salvar alterações (${pendentes.length})`
        }}
      </button>
    </header>
    <section class="metricas">
      <article>
        <small>Unidades disponíveis</small><strong>{{ unidades }}</strong>
      </article>
      <article>
        <small>Estoque saudável</small><strong>{{ saudaveis }}</strong>
      </article>
      <article>
        <small>Estoque baixo</small><strong>{{ baixos }}</strong>
      </article>
      <article>
        <small>Sem estoque</small><strong>{{ zerados }}</strong>
      </article>
    </section>
    <section class="filtros">
      <label
        >Buscar<input
          v-model.trim="busca"
          placeholder="Produto, categoria ou código" /></label
      ><label
        >Situação<select v-model="filtro">
          <option value="TODOS">Todos</option>
          <option value="CRITICO">Críticos</option>
          <option value="ZERADO">Sem estoque</option>
          <option value="SAUDAVEL">Saudáveis</option>
        </select></label
      ><button
        @click="
          busca = '';
          filtro = 'TODOS';
        "
      >
        Limpar
      </button>
    </section>
    <section class="tabela-card">
      <div class="topo">
        <h2>Inventário</h2>
        <span>{{ filtrados.length }} produtos</span>
      </div>
      <div class="tabela">
        <div class="linha cab">
          <span>Produto</span><span>Situação</span><span>Quantidade</span
          ><span>Mínimo</span><span>Ajuste rápido</span><span></span>
        </div>
        <article
          v-for="p in filtrados"
          :key="p.id"
          class="linha"
          :class="{ alterado: rascunhos[p.id] }"
        >
          <div class="produto">
            <div class="miniatura" :class="`tema-${p.tema}`">◇</div>
            <div>
              <strong>{{ p.nome }}</strong
              ><small>#{{ p.id }} · {{ p.categoria }}</small>
            </div>
          </div>
          <span class="situacao" :class="situacao(p).classe">{{
            situacao(p).rotulo
          }}</span>
          <div class="qtd">
            <button @click="ajustar(p, -1)">−</button
            ><input
              :value="quantidade(p)"
              type="number"
              min="0"
              @input="definir(p, $event)"
            /><button @click="ajustar(p, 1)">+</button>
          </div>
          <input
            class="minimo"
            :value="minimo(p)"
            type="number"
            min="0"
            @input="definirMinimo(p, $event)"
          />
          <div class="atalhos">
            <button @click="ajustar(p, 5)">+5</button
            ><button @click="ajustar(p, 10)">+10</button
            ><button @click="ajustar(p, -quantidade(p))">Zerar</button>
          </div>
          <button
            v-if="rascunhos[p.id]"
            class="desfazer"
            @click="delete rascunhos[p.id]"
          >
            Desfazer</button
          ><span v-else class="salvo">Salvo</span>
        </article>
      </div>
    </section>
    <div v-if="toast" class="toast">✓ {{ toast }}</div>
  </main>
</template>
<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { produtosVendedor, type ProdutoVendedor } from "@/data/vendedor";
interface R {
  estoque: number;
  minimo: number;
}
const busca = ref(""),
  filtro = ref("TODOS"),
  salvando = ref(false),
  toast = ref("");
const rascunhos = reactive<Record<number, R>>({});
const pendentes = computed(() => Object.keys(rascunhos)),
  unidades = computed(() =>
    produtosVendedor.reduce((s, p) => s + p.estoque, 0)
  ),
  baixos = computed(
    () =>
      produtosVendedor.filter(
        (p) => p.estoque > 0 && p.estoque <= p.estoqueMinimo
      ).length
  ),
  zerados = computed(
    () => produtosVendedor.filter((p) => p.estoque === 0).length
  ),
  saudaveis = computed(
    () => produtosVendedor.length - baixos.value - zerados.value
  );
const filtrados = computed(() =>
  produtosVendedor.filter(
    (p) =>
      (!busca.value ||
        `${p.id} ${p.nome} ${p.categoria}`
          .toLowerCase()
          .includes(busca.value.toLowerCase())) &&
      (filtro.value === "TODOS" ||
        (filtro.value === "ZERADO"
          ? quantidade(p) === 0
          : filtro.value === "CRITICO"
          ? quantidade(p) <= minimo(p)
          : quantidade(p) > minimo(p)))
  )
);
function quantidade(p: ProdutoVendedor): number {
  return rascunhos[p.id]?.estoque ?? p.estoque;
}
function minimo(p: ProdutoVendedor): number {
  return rascunhos[p.id]?.minimo ?? p.estoqueMinimo;
}
function obter(p: ProdutoVendedor): R {
  return (
    rascunhos[p.id] ||
    (rascunhos[p.id] = { estoque: p.estoque, minimo: p.estoqueMinimo })
  );
}
function ajustar(p: ProdutoVendedor, n: number): void {
  obter(p).estoque = Math.max(0, quantidade(p) + n);
}
function definir(p: ProdutoVendedor, e: Event): void {
  obter(p).estoque = Math.max(
    0,
    Number((e.target as HTMLInputElement).value) || 0
  );
}
function definirMinimo(p: ProdutoVendedor, e: Event): void {
  obter(p).minimo = Math.max(
    0,
    Number((e.target as HTMLInputElement).value) || 0
  );
}
function situacao(p: ProdutoVendedor) {
  const q = quantidade(p),
    m = minimo(p);
  return q === 0
    ? { rotulo: "Sem estoque", classe: "zerado" }
    : q <= m
    ? { rotulo: "Estoque baixo", classe: "baixo" }
    : { rotulo: "Saudável", classe: "saudavel" };
}
function salvar(): void {
  salvando.value = true;
  window.setTimeout(() => {
    Object.entries(rascunhos).forEach(([id, r]) => {
      const p = produtosVendedor.find((x) => x.id === Number(id));
      if (p) {
        p.estoque = r.estoque;
        p.estoqueMinimo = r.minimo;
        if (!r.estoque) p.status = "PAUSADO";
      }
    });
    Object.keys(rascunhos).forEach((id) => delete rascunhos[Number(id)]);
    salvando.value = false;
    toast.value = "Estoque geral atualizado.";
    window.setTimeout(() => (toast.value = ""), 2300);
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
.primario {
  border: 1px solid var(--p);
  background: var(--p);
  color: #fff;
}
.primario:disabled {
  opacity: 0.45;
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
  font-size: 22px;
}
.filtros {
  display: grid;
  grid-template-columns: 2fr 1fr auto;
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
  grid-template-columns: 1.8fr 0.8fr 1fr 0.55fr 0.9fr 0.55fr;
  gap: 11px;
  align-items: center;
  padding: 12px 18px;
  border-top: 1px solid #e5e7eb;
  font-size: 11px;
}
.linha.alterado {
  background: #fffbeb;
}
.cab {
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
.situacao {
  width: max-content;
  padding: 5px 7px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 800;
}
.saudavel {
  background: #dcfce7;
  color: #166534;
}
.baixo {
  background: #fef3c7;
  color: #92400e;
}
.zerado {
  background: #fee2e2;
  color: #991b1b;
}
.qtd {
  display: flex;
  width: max-content;
  overflow: hidden;
  border: 1px solid var(--b);
  border-radius: 6px;
}
.qtd button {
  width: 27px;
  border: 0;
  background: #f8fafc;
}
.qtd input {
  width: 42px;
  border: 0;
  text-align: center;
}
.minimo {
  width: 52px;
  padding: 7px;
  border: 1px solid var(--b);
  border-radius: 6px;
}
.atalhos {
  display: flex;
  gap: 4px;
}
.atalhos button {
  padding: 6px;
  border: 1px solid var(--b);
  border-radius: 5px;
  background: #fff;
  font-size: 9px;
}
.desfazer {
  border: 0;
  background: none;
  color: #92400e;
  font-size: 9px;
  font-weight: 800;
}
.salvo {
  color: var(--s);
  font-size: 9px;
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
    min-width: 900px;
  }
  .metricas {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
