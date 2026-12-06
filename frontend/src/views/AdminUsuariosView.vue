<template>
  <main class="pagina-admin">
    <header class="cabecalho">
      <div>
        <span>Administração</span>
        <h1>Usuários</h1>
        <p>Gerencie dados, papéis e permissões de acesso.</p>
      </div>
      <button class="botao primario" @click="novoUsuario">
        + Novo usuário
      </button>
    </header>
    <section class="metricas">
      <article>
        <small>Total</small><strong>{{ usuariosAdmin.length }}</strong>
      </article>
      <article>
        <small>Clientes</small><strong>{{ contar("CLIENTE") }}</strong>
      </article>
      <article>
        <small>Vendedores</small><strong>{{ contar("VENDEDOR") }}</strong>
      </article>
      <article>
        <small>Bloqueados</small><strong>{{ bloqueados }}</strong>
      </article>
    </section>
    <section class="filtros">
      <label class="busca"
        >Buscar<input
          v-model.trim="busca"
          placeholder="Nome ou e-mail" /></label
      ><label
        >Papel<select v-model="papel">
          <option value="TODOS">Todos</option>
          <option value="CLIENTE">Cliente</option>
          <option value="VENDEDOR">Vendedor</option>
          <option value="ADMINISTRADOR">Administrador</option>
        </select></label
      ><label
        >Status<select v-model="status">
          <option value="TODOS">Todos</option>
          <option value="ATIVO">Ativo</option>
          <option value="BLOQUEADO">Bloqueado</option>
        </select></label
      ><button @click="limpar">Limpar</button>
    </section>
    <section class="tabela-card">
      <div class="topo">
        <h2>Usuários cadastrados</h2>
        <span>{{ filtrados.length }} resultados</span>
      </div>
      <div class="tabela">
        <div class="linha cab">
          <span>Usuário</span><span>Papel</span><span>Status</span
          ><span>Cadastro</span><span>Pedidos</span><span></span>
        </div>
        <article v-for="usuario in filtrados" :key="usuario.id" class="linha">
          <div class="usuario">
            <span>{{ iniciais(usuario.nome) }}</span>
            <div>
              <strong>{{ usuario.nome }}</strong
              ><small>{{ usuario.email }}</small>
            </div>
          </div>
          <span class="papel" :class="usuario.papel.toLowerCase()">{{
            rotulosPapelAdmin[usuario.papel]
          }}</span
          ><span class="status" :class="usuario.status.toLowerCase()"
            ><i></i
            >{{ usuario.status === "ATIVO" ? "Ativo" : "Bloqueado" }}</span
          ><time>{{ data(usuario.cadastro) }}</time
          ><strong>{{ usuario.pedidos }}</strong>
          <div class="acoes">
            <button @click="editar(usuario)">Editar</button
            ><button
              class="perigo"
              :disabled="usuario.papel === 'ADMINISTRADOR'"
              @click="pedirExclusao(usuario)"
            >
              Excluir
            </button>
          </div>
        </article>
      </div>
    </section>
    <div v-if="modal" class="fundo-modal" @click.self="modal = false">
      <form class="modal" @submit.prevent="salvar">
        <header>
          <div>
            <h2>{{ selecionado ? "Editar usuário" : "Novo usuário" }}</h2>
            <p>
              {{
                selecionado
                  ? `Usuário #${selecionado.id}`
                  : "Cadastre um acesso para a plataforma."
              }}
            </p>
          </div>
          <button type="button" @click="modal = false">×</button>
        </header>
        <div class="grade">
          <label
            >Nome completo *<input v-model.trim="form.nome" required /></label
          ><label
            >E-mail *<input
              v-model.trim="form.email"
              type="email"
              required /></label
          ><label
            >Papel *<select v-model="form.papel">
              <option value="CLIENTE">Cliente</option>
              <option value="VENDEDOR">Vendedor</option>
              <option value="ADMINISTRADOR">Administrador</option>
            </select></label
          ><label
            >Status *<select v-model="form.status">
              <option value="ATIVO">Ativo</option>
              <option value="BLOQUEADO">Bloqueado</option>
            </select></label
          >
        </div>
        <div class="aviso">
          A alteração do papel modifica as permissões e áreas disponíveis para
          este usuário.
        </div>
        <footer>
          <button class="botao secundario" type="button" @click="modal = false">
            Cancelar</button
          ><button class="botao primario" :disabled="salvando">
            {{ salvando ? "Salvando..." : "Salvar usuário" }}
          </button>
        </footer>
      </form>
    </div>
    <div v-if="excluir" class="fundo-modal" @click.self="excluir = null">
      <section class="confirmacao">
        <span>!</span>
        <h2>Excluir usuário?</h2>
        <p>
          O acesso de <strong>{{ excluir.nome }}</strong> será removido. Essa
          ação não pode ser desfeita.
        </p>
        <div>
          <button class="botao secundario" @click="excluir = null">
            Voltar</button
          ><button class="botao excluir" :disabled="excluindo" @click="confirmarExclusao">
            {{ excluindo ? "Excluindo..." : "Excluir definitivamente" }}
          </button>
        </div>
      </section>
    </div>
    <div v-if="erroOperacao" class="fundo-modal camada-erro" @click.self="erroOperacao = ''">
      <section class="confirmacao erro-operacao" role="alertdialog" aria-modal="true" aria-labelledby="titulo-erro-operacao">
        <span aria-hidden="true">!</span>
        <h2 id="titulo-erro-operacao">Não foi possível concluir</h2>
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
import { ApiError } from "@/services/api";
import {
  usuariosAdmin,
  rotulosPapelAdmin,
  type PapelAdmin,
  type StatusUsuario,
  type UsuarioAdmin,
  salvarUsuarioApi,
  excluirUsuarioApi,
} from "@/data/admin";
const busca = ref(""),
  papel = ref<PapelAdmin | "TODOS">("TODOS"),
  status = ref<StatusUsuario | "TODOS">("TODOS"),
  modal = ref(false),
  selecionado = ref<UsuarioAdmin | null>(null),
  excluir = ref<UsuarioAdmin | null>(null),
  salvando = ref(false),
  excluindo = ref(false),
  erroOperacao = ref(""),
  toast = ref("");
const form = reactive<{
  nome: string;
  email: string;
  papel: PapelAdmin;
  status: StatusUsuario;
}>({ nome: "", email: "", papel: "CLIENTE", status: "ATIVO" });
const filtrados = computed(() =>
  usuariosAdmin.filter(
    (u) =>
      (!busca.value ||
        `${u.nome} ${u.email}`
          .toLowerCase()
          .includes(busca.value.toLowerCase())) &&
      (papel.value === "TODOS" || u.papel === papel.value) &&
      (status.value === "TODOS" || u.status === status.value)
  )
);
const bloqueados = computed(
  () => usuariosAdmin.filter((u) => u.status === "BLOQUEADO").length
);
function contar(p: PapelAdmin): number {
  return usuariosAdmin.filter((u) => u.papel === p).length;
}
function iniciais(n: string): string {
  return n
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
}
function data(v: string): string {
  return new Intl.DateTimeFormat("pt-BR").format(new Date(`${v}T12:00:00`));
}
function limpar(): void {
  busca.value = "";
  papel.value = "TODOS";
  status.value = "TODOS";
}
function novoUsuario(): void {
  erroOperacao.value = "";
  selecionado.value = null;
  Object.assign(form, {
    nome: "",
    email: "",
    papel: "CLIENTE",
    status: "ATIVO",
  });
  modal.value = true;
}
function editar(u: UsuarioAdmin): void {
  erroOperacao.value = "";
  selecionado.value = u;
  Object.assign(form, u);
  modal.value = true;
}
async function salvar(): Promise<void> {
  if (salvando.value) return;
  salvando.value = true;
  try {
    await salvarUsuarioApi(form, selecionado.value?.id);
    modal.value = false;
    notificar("Usuário salvo com sucesso.");
  } catch (erro) {
    erroOperacao.value = mensagemErro(erro);
  } finally {
    salvando.value = false;
  }
}
function pedirExclusao(u: UsuarioAdmin): void {
  if (u.papel !== "ADMINISTRADOR") excluir.value = u;
}
async function confirmarExclusao(): Promise<void> {
  if (!excluir.value || excluindo.value) return;
  excluindo.value = true;
  try {
    await excluirUsuarioApi(excluir.value.id);
    excluir.value = null;
    notificar("Usuário excluído.");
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
.metricas {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 17px;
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
  font: inherit;
}
.filtros > button {
  height: 39px;
  border: 0;
  background: none;
  color: var(--p);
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
  border-bottom: 1px solid #e5e7eb;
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
  grid-template-columns: 1.7fr 0.8fr 0.8fr 0.8fr 0.5fr 0.8fr;
  gap: 12px;
  align-items: center;
  padding: 13px 19px;
  border-bottom: 1px solid #e5e7eb;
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
.usuario {
  display: flex;
  align-items: center;
  gap: 9px;
}
.usuario > span {
  display: grid;
  width: 33px;
  height: 33px;
  place-items: center;
  border-radius: 50%;
  background: #eff4ff;
  font-size: 9px;
  font-weight: 900;
}
.usuario div {
  display: flex;
  min-width: 0;
  flex-direction: column;
}
.usuario small {
  overflow: hidden;
  color: var(--s);
  font-size: 9px;
  text-overflow: ellipsis;
}
.papel,
.status {
  width: max-content;
  padding: 5px 7px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 800;
}
.cliente {
  background: #e0f2fe;
  color: #075985;
}
.vendedor {
  background: #ede9fe;
  color: #5b21b6;
}
.administrador {
  background: #e2e8f0;
  color: #1e293b;
}
.status {
  display: flex;
  align-items: center;
  gap: 5px;
}
.status i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
.ativo {
  background: #dcfce7;
  color: #166534;
}
.bloqueado {
  background: #fee2e2;
  color: #991b1b;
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
.acoes button:disabled {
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
.camada-erro {
  z-index: 110;
}
.modal,
.confirmacao {
  width: min(100%, 540px);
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
  margin-top: 19px;
}
.grade label {
  display: flex;
  flex-direction: column;
  gap: 5px;
  color: var(--s);
  font-size: 10px;
  font-weight: 800;
}
.grade input,
.grade select {
  height: 40px;
  padding: 8px;
  border: 1px solid var(--b);
  border-radius: 7px;
  background: #fff;
  font: inherit;
}
.aviso {
  margin-top: 15px;
  padding: 10px;
  border-radius: 7px;
  background: #eff4ff;
  color: var(--s);
  font-size: 10px;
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
  margin: 0 auto 12px;
  place-items: center;
  border-radius: 50%;
  background: #fee2e2;
  color: #991b1b;
  font-weight: 900;
}
.confirmacao p {
  color: var(--s);
  line-height: 1.5;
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
@media (max-width: 850px) {
  .tabela {
    overflow-x: auto;
  }
  .linha {
    min-width: 900px;
  }
  .metricas {
    grid-template-columns: 1fr 1fr;
  }
  .filtros {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
