<template>
  <main class="pagina-admin">
    <header class="cabecalho">
      <div>
        <span>Catálogo</span>
        <h1>Categorias</h1>
        <p>Organize os produtos e os filtros exibidos na loja.</p>
      </div>
      <button class="botao primario" @click="nova">+ Nova categoria</button>
    </header>
    <section class="filtros">
      <label
        >Buscar categoria<input
          v-model.trim="busca"
          placeholder="Nome ou descrição" /></label
      ><label
        >Status<select v-model="status">
          <option value="TODAS">Todas</option>
          <option value="ATIVA">Ativas</option>
          <option value="INATIVA">Inativas</option>
        </select></label
      ><button
        @click="
          busca = '';
          status = 'TODAS';
        "
      >
        Limpar filtros
      </button>
    </section>
    <section class="grade">
      <article v-for="c in filtradas" :key="c.id">
        <header>
          <span>C</span>
          <div>
            <h2>{{ c.nome }}</h2>
            <small>Categoria #{{ c.id }}</small>
          </div>
          <b :class="{ inativa: !c.ativa }">{{
            c.ativa ? "Ativa" : "Inativa"
          }}</b>
        </header>
        <p>{{ c.descricao }}</p>
        <div class="dados">
          <span
            ><strong>{{ totalProdutos(c.nome) }}</strong> produtos</span
          ><span
            ><strong>{{ estoque(c.nome) }}</strong> unidades</span
          >
        </div>
        <footer>
          <button @click="editar(c)">Editar</button
          ><button @click="c.ativa = !c.ativa">
            {{ c.ativa ? "Desativar" : "Ativar" }}</button
          ><button
            class="perigo"
            :disabled="totalProdutos(c.nome) > 0"
            @click="excluir = c"
          >
            Excluir
          </button>
        </footer>
      </article>
    </section>
    <div v-if="modal" class="fundo-modal" @click.self="modal = false">
      <form class="modal" @submit.prevent="salvar">
        <header>
          <div>
            <h2>{{ selecionada ? "Editar categoria" : "Nova categoria" }}</h2>
            <p>As categorias ativas aparecem nos filtros da loja.</p>
          </div>
          <button type="button" @click="modal = false">×</button>
        </header>
        <label>Nome *<input v-model.trim="form.nome" required /></label
        ><label
          >Descrição *<textarea
            v-model.trim="form.descricao"
            rows="3"
            required
          ></textarea></label
        ><label class="check"
          ><input v-model="form.ativa" type="checkbox" /> Categoria ativa</label
        >
        <footer>
          <button class="botao secundario" type="button" @click="modal = false">
            Cancelar</button
          ><button class="botao primario">Salvar categoria</button>
        </footer>
      </form>
    </div>
    <div v-if="excluir" class="fundo-modal" @click.self="excluir = null">
      <section class="confirmacao">
        <span>!</span>
        <h2>Excluir categoria?</h2>
        <p>
          A categoria <strong>{{ excluir.nome }}</strong> será removida
          permanentemente.
        </p>
        <div>
          <button class="botao secundario" @click="excluir = null">
            Voltar</button
          ><button class="botao excluir" @click="confirmarExclusao">
            Excluir
          </button>
        </div>
      </section>
    </div>
    <div v-if="toast" class="toast">✓ {{ toast }}</div>
  </main>
</template>
<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { categoriasAdmin, type CategoriaAdmin } from "@/data/admin";
import { produtosVendedor } from "@/data/vendedor";
const busca = ref(""),
  status = ref("TODAS"),
  modal = ref(false),
  selecionada = ref<CategoriaAdmin | null>(null),
  excluir = ref<CategoriaAdmin | null>(null),
  toast = ref("");
const form = reactive({ nome: "", descricao: "", ativa: true });
const filtradas = computed(() =>
  categoriasAdmin.filter(
    (c) =>
      (!busca.value ||
        `${c.nome} ${c.descricao}`
          .toLowerCase()
          .includes(busca.value.toLowerCase())) &&
      (status.value === "TODAS" ||
        (status.value === "ATIVA" ? c.ativa : !c.ativa))
  )
);
function totalProdutos(n: string): number {
  return produtosVendedor.filter((p) => p.categoria === n).length;
}
function estoque(n: string): number {
  return produtosVendedor
    .filter((p) => p.categoria === n)
    .reduce((s, p) => s + p.estoque, 0);
}
function nova(): void {
  selecionada.value = null;
  Object.assign(form, { nome: "", descricao: "", ativa: true });
  modal.value = true;
}
function editar(c: CategoriaAdmin): void {
  selecionada.value = c;
  Object.assign(form, c);
  modal.value = true;
}
function salvar(): void {
  if (selecionada.value) {
    const anterior = selecionada.value.nome;
    Object.assign(selecionada.value, form);
    produtosVendedor
      .filter((p) => p.categoria === anterior)
      .forEach((p) => (p.categoria = form.nome));
  } else
    categoriasAdmin.push({
      id: Math.max(...categoriasAdmin.map((c) => c.id)) + 1,
      ...form,
    });
  modal.value = false;
  notificar("Categoria salva com sucesso.");
}
function confirmarExclusao(): void {
  if (excluir.value && totalProdutos(excluir.value.nome) === 0) {
    const i = categoriasAdmin.findIndex((c) => c.id === excluir.value?.id);
    if (i >= 0) categoriasAdmin.splice(i, 1);
  }
  excluir.value = null;
  notificar("Categoria excluída.");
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
  padding: 10px 15px;
  border-radius: 8px;
  cursor: pointer;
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
  color: var(--p);
}
.filtros {
  display: grid;
  grid-template-columns: 2fr 1fr auto;
  gap: 12px;
  align-items: end;
  margin-bottom: 18px;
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
.grade {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}
.grade > article {
  padding: 18px;
  border: 1px solid var(--b);
  border-radius: 10px;
  background: #fff;
}
.grade article header {
  display: grid;
  grid-template-columns: 36px 1fr auto;
  gap: 9px;
  align-items: center;
}
.grade article header > span {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 8px;
  background: #eff4ff;
  font-weight: 900;
}
.grade h2 {
  margin: 0;
  font-size: 16px;
}
.grade small {
  color: var(--s);
  font-size: 9px;
}
.grade header b {
  padding: 5px 7px;
  border-radius: 999px;
  background: #dcfce7;
  color: #166534;
  font-size: 9px;
}
.grade header b.inativa {
  background: #f1f5f9;
  color: #475569;
}
.grade article > p {
  height: 38px;
  color: var(--s);
  font-size: 11px;
  line-height: 1.5;
}
.dados {
  display: flex;
  gap: 20px;
  padding: 11px;
  border-radius: 7px;
  background: #f8fafc;
}
.dados span {
  display: flex;
  flex-direction: column;
  color: var(--s);
  font-size: 9px;
}
.dados strong {
  color: var(--t);
  font-size: 14px;
}
.grade article footer {
  display: flex;
  gap: 8px;
  margin-top: 13px;
}
.grade article footer button {
  border: 0;
  background: none;
  color: var(--p);
  cursor: pointer;
  font-size: 10px;
  font-weight: 800;
}
.grade article footer .perigo {
  margin-left: auto;
  color: #ba1a1a;
}
.grade article footer button:disabled {
  color: #94a3b8;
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
.modal,
.confirmacao {
  width: min(100%, 510px);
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
  margin: 3px 0 18px;
  color: var(--s);
  font-size: 11px;
}
.modal header button {
  border: 0;
  background: none;
  font-size: 24px;
}
.modal > label:not(.check) {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 13px;
  color: var(--s);
  font-size: 10px;
  font-weight: 800;
}
.modal input,
.modal textarea {
  padding: 9px;
  border: 1px solid var(--b);
  border-radius: 7px;
  font: inherit;
}
.check {
  display: flex;
  gap: 7px;
  margin-top: 14px;
  font-size: 11px;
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
  .grade {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 600px) {
  .grade {
    grid-template-columns: 1fr;
  }
}
</style>
