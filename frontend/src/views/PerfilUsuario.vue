<template>
  <main class="pagina-perfil">
    <header class="cabecalho-pagina">
      <nav aria-label="Navegação estrutural" class="breadcrumb">
        <RouterLink :to="{ name: 'home' }">Início</RouterLink>
        <span aria-hidden="true">/</span>
        <strong aria-current="page">Meu perfil</strong>
      </nav>

      <div class="titulo-e-acao">
        <div>
          <div class="linha-titulo">
            <h1>Meu perfil</h1>
            <span class="badge-papel">{{ rotuloPapel }}</span>
          </div>
          <p>Visualize e atualize as informações da sua conta.</p>
        </div>
        <button
          v-if="!editandoPerfil"
          class="botao primario"
          type="button"
          @click="abrirEdicao"
        >
          <span aria-hidden="true">✎</span> Editar perfil
        </button>
      </div>
    </header>

    <div v-if="mensagem" class="mensagem" :class="tipoMensagem" role="status">
      <span aria-hidden="true">{{
        tipoMensagem === "sucesso" ? "✓" : "!"
      }}</span>
      {{ mensagem }}
    </div>

    <section class="card card-perfil" aria-labelledby="informacoes-perfil">
      <h2 id="informacoes-perfil" class="somente-leitor">
        Informações principais do perfil
      </h2>

      <div class="resumo-perfil">
        <div class="identidade">
          <div class="avatar" aria-hidden="true">{{ iniciais }}</div>
          <div>
            <div class="nome-e-papel">
              <h3>{{ usuario.nome }}</h3>
              <span class="badge-papel">{{ rotuloPapel }}</span>
            </div>
            <p>{{ usuario.email }}</p>
            <span class="conta-ativa"><i></i> Conta ativa</span>
          </div>
        </div>
        <button
          v-if="!editandoPerfil && papelAtual !== 'ADMINISTRADOR'"
          class="botao secundario"
          type="button"
          @click="abrirEdicao"
        >
          <span aria-hidden="true">✎</span> Editar perfil
        </button>
      </div>

      <dl v-if="!editandoPerfil" class="dados-perfil">
        <div>
          <dt>Nome completo</dt>
          <dd>{{ usuario.nome }}</dd>
        </div>
        <div>
          <dt>E-mail</dt>
          <dd>{{ usuario.email }}</dd>
        </div>
        <div>
          <dt>Papel do usuário</dt>
          <dd>
            {{ rotuloPapel }} <span title="Definido pelo sistema">🔒</span>
          </dd>
        </div>
        <div>
          <dt>Status da conta</dt>
          <dd class="texto-sucesso">Ativa</dd>
        </div>
      </dl>

      <form
        v-else
        class="formulario-perfil"
        novalidate
        @submit.prevent="salvarPerfil"
      >
        <div class="grade-formulario">
          <div class="grupo-campo">
            <label for="nome-perfil">Nome completo</label>
            <input
              id="nome-perfil"
              ref="campoNome"
              v-model.trim="nomeEdicao"
              type="text"
              autocomplete="name"
              :aria-invalid="Boolean(erroNome)"
            />
            <p v-if="erroNome" class="erro-campo">{{ erroNome }}</p>
          </div>
          <div class="grupo-campo">
            <label for="email-perfil">E-mail</label>
            <input
              id="email-perfil"
              v-model.trim="emailEdicao"
              type="email"
              autocomplete="email"
              :aria-invalid="Boolean(erroEmail)"
            />
            <p v-if="erroEmail" class="erro-campo">{{ erroEmail }}</p>
          </div>
          <div class="grupo-campo">
            <label for="papel-perfil">Papel do usuário</label>
            <input
              id="papel-perfil"
              :value="rotuloPapel"
              type="text"
              disabled
            />
          </div>
          <div class="grupo-campo">
            <label for="status-perfil">Status da conta</label>
            <input id="status-perfil" value="Ativa" type="text" disabled />
          </div>
        </div>
        <div class="acoes-formulario">
          <button
            class="botao secundario"
            type="button"
            :disabled="salvandoPerfil"
            @click="cancelarEdicao"
          >
            Cancelar
          </button>
          <button
            class="botao primario"
            type="submit"
            :disabled="salvandoPerfil"
          >
            {{ salvandoPerfil ? "Salvando..." : "Salvar alterações" }}
          </button>
        </div>
      </form>
    </section>

    <section
      class="card card-destaque"
      :class="{ administrador: papelAtual === 'ADMINISTRADOR' }"
    >
      <div class="cabecalho-card">
        <span class="icone-card" aria-hidden="true">{{ iconeResumo }}</span>
        <div>
          <h2>{{ tituloResumo }}</h2>
          <p>{{ descricaoResumo }}</p>
        </div>
      </div>

      <div v-if="papelAtual === 'VENDEDOR'" class="lista-metricas">
        <div
          v-for="metrica in metricasAtuais"
          :key="metrica.rotulo"
          class="metrica-linha"
        >
          <span>{{ metrica.rotulo }}</span
          ><strong>{{ metrica.valor }}</strong>
        </div>
      </div>
      <div
        v-else
        class="metricas"
        :class="
          papelAtual === 'ADMINISTRADOR' ? 'quatro-colunas' : 'tres-colunas'
        "
      >
        <div
          v-for="metrica in metricasAtuais"
          :key="metrica.rotulo"
          class="metrica"
        >
          <strong>{{ metrica.valor }}</strong
          ><span>{{ metrica.rotulo }}</span>
        </div>
      </div>

      <div
        class="atalhos"
        :class="{ 'quatro-atalhos': papelAtual === 'ADMINISTRADOR' }"
      >
        <button
          v-for="(atalho, indice) in atalhosAtuais"
          :key="atalho.destino"
          :class="
            papelAtual === 'ADMINISTRADOR'
              ? 'atalho'
              : ['botao', indice === 0 ? 'primario' : 'secundario']
          "
          type="button"
          @click="executarAtalho(atalho.destino)"
        >
          <span>{{ atalho.rotulo }}</span
          ><b v-if="papelAtual === 'ADMINISTRADOR'" aria-hidden="true">›</b>
        </button>
      </div>
    </section>

    <div class="grade-acoes">
      <section class="card card-acao" aria-labelledby="seguranca-conta">
        <div class="cabecalho-card compacto">
          <span class="icone-card" aria-hidden="true">♢</span>
          <h2 id="seguranca-conta">Segurança da conta</h2>
        </div>
        <p>Mantenha sua senha atualizada para proteger sua conta.</p>
        <button class="botao secundario" type="button" @click="abrirModalSenha">
          Alterar senha
        </button>
      </section>

      <section class="card card-acao" aria-labelledby="sessao-conta">
        <div class="cabecalho-card compacto">
          <span class="icone-card" aria-hidden="true">↪</span>
          <h2 id="sessao-conta">Sessão</h2>
        </div>
        <p>Encerre sua sessão neste dispositivo.</p>
        <button class="botao secundario" type="button" @click="sair">
          Sair da conta
        </button>
      </section>
    </div>

    <div
      v-if="modalSenhaAberto"
      class="fundo-modal"
      role="presentation"
      @click.self="fecharModalSenha"
    >
      <section
        class="modal-senha"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal-senha"
      >
        <div class="cabecalho-modal">
          <h2 id="titulo-modal-senha">Alterar senha</h2>
          <button type="button" aria-label="Fechar" @click="fecharModalSenha">
            ×
          </button>
        </div>

        <form novalidate @submit.prevent="atualizarSenha">
          <div class="grupo-campo campo-modal">
            <label for="senha-atual">Senha atual</label>
            <div class="envoltorio-senha">
              <input
                id="senha-atual"
                v-model="senhaAtual"
                :type="mostrarSenhaAtual ? 'text' : 'password'"
                autocomplete="current-password"
              />
              <button
                type="button"
                :aria-label="
                  mostrarSenhaAtual ? 'Ocultar senha' : 'Mostrar senha'
                "
                @click="mostrarSenhaAtual = !mostrarSenhaAtual"
              >
                {{ mostrarSenhaAtual ? "Ocultar" : "Mostrar" }}
              </button>
            </div>
          </div>
          <div class="grupo-campo campo-modal">
            <label for="nova-senha">Nova senha</label>
            <div class="envoltorio-senha">
              <input
                id="nova-senha"
                v-model="novaSenha"
                :type="mostrarNovaSenha ? 'text' : 'password'"
                autocomplete="new-password"
              />
              <button
                type="button"
                :aria-label="
                  mostrarNovaSenha ? 'Ocultar senha' : 'Mostrar senha'
                "
                @click="mostrarNovaSenha = !mostrarNovaSenha"
              >
                {{ mostrarNovaSenha ? "Ocultar" : "Mostrar" }}
              </button>
            </div>
          </div>
          <ul class="regras-senha">
            <li
              v-for="regra in regrasSenha"
              :key="regra.texto"
              :class="{ atendida: regra.atendida }"
            >
              <span>{{ regra.atendida ? "✓" : "○" }}</span
              >{{ regra.texto }}
            </li>
          </ul>
          <div class="grupo-campo campo-modal">
            <label for="confirmar-nova-senha">Confirmar nova senha</label>
            <div class="envoltorio-senha">
              <input
                id="confirmar-nova-senha"
                v-model="confirmacaoNovaSenha"
                :type="mostrarConfirmacao ? 'text' : 'password'"
                autocomplete="new-password"
              />
              <button
                type="button"
                :aria-label="
                  mostrarConfirmacao ? 'Ocultar senha' : 'Mostrar senha'
                "
                @click="mostrarConfirmacao = !mostrarConfirmacao"
              >
                {{ mostrarConfirmacao ? "Ocultar" : "Mostrar" }}
              </button>
            </div>
          </div>
          <p v-if="erroNovaSenha" class="erro-campo">{{ erroNovaSenha }}</p>
          <div class="acoes-formulario">
            <button
              class="botao secundario"
              type="button"
              :disabled="atualizandoSenha"
              @click="fecharModalSenha"
            >
              Cancelar
            </button>
            <button
              class="botao primario"
              type="submit"
              :disabled="atualizandoSenha"
            >
              {{ atualizandoSenha ? "Atualizando..." : "Atualizar senha" }}
            </button>
          </div>
        </form>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useSessionStore } from "@/stores/session";
import { useCartStore } from "@/stores/cart";
import { pedidos } from "@/data/pedidos";
import { categoriasAdmin, usuariosAdmin } from "@/data/admin";
import { pedidosVendedor, produtosVendedor } from "@/data/vendedor";
import type { PapelUsuario, UsuarioAutenticado } from "@/types";
import type { RespostaApi, UsuarioApi } from "@/types";
import { api, ApiError } from "@/services/api";

type TipoMensagem = "sucesso" | "erro";
type UsuarioPerfil = Pick<UsuarioAutenticado, "nome" | "email" | "papel">;

interface Metrica {
  valor: string;
  rotulo: string;
}

interface AtalhoPerfil {
  rotulo: string;
  destino: string;
}

const rotulosPapel: Record<PapelUsuario, string> = {
  CLIENTE: "Cliente",
  VENDEDOR: "Vendedor",
  ADMINISTRADOR: "Administrador",
};

const router = useRouter();
const sessionStore = useSessionStore();
const cartStore = useCartStore();
const papelAtual = computed<PapelUsuario>(() =>
  sessionStore.papel === "VISITANTE" ? "CLIENTE" : sessionStore.papel
);

const usuario = ref<UsuarioPerfil>({
  nome: sessionStore.nome,
  email: sessionStore.email,
  papel: papelAtual.value,
});
const editandoPerfil = ref(false);
const nomeEdicao = ref("");
const emailEdicao = ref("");
const formularioPerfilEnviado = ref(false);
const salvandoPerfil = ref(false);
const campoNome = ref<HTMLInputElement | null>(null);
const mensagem = ref("");
const tipoMensagem = ref<TipoMensagem>("sucesso");

const modalSenhaAberto = ref(false);
const senhaAtual = ref("");
const novaSenha = ref("");
const confirmacaoNovaSenha = ref("");
const mostrarSenhaAtual = ref(false);
const mostrarNovaSenha = ref(false);
const mostrarConfirmacao = ref(false);
const formularioSenhaEnviado = ref(false);
const atualizandoSenha = ref(false);

const rotuloPapel = computed(() => rotulosPapel[papelAtual.value]);
const iniciais = computed(() =>
  usuario.value.nome
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase()
);
const emailValido = computed(() =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEdicao.value)
);

const tituloResumo = computed(
  () =>
    ({
      CLIENTE: "Minha atividade",
      VENDEDOR: "Resumo de vendas",
      ADMINISTRADOR: "Acesso administrativo",
    }[papelAtual.value])
);
const descricaoResumo = computed(
  () =>
    ({
      CLIENTE: "Resumo das suas compras na Vitrine",
      VENDEDOR: "Acompanhe pedidos e disponibilidade dos produtos",
      ADMINISTRADOR: "Visão geral da plataforma e atalhos de gerenciamento",
    }[papelAtual.value])
);
const iconeResumo = computed(
  () => ({ CLIENTE: "▣", VENDEDOR: "◇", ADMINISTRADOR: "▦" }[papelAtual.value])
);

const metricasAtuais = computed<Metrica[]>(
  () =>
    ({
      CLIENTE: [
        { valor: String(pedidos.length), rotulo: "Pedidos realizados" },
        { valor: String(pedidos.filter(pedido => !["ENTREGUE", "CANCELADO"].includes(pedido.status)).length), rotulo: "Pedidos em andamento" },
        { valor: String(cartStore.totalItens), rotulo: "Itens no carrinho" },
      ],
      VENDEDOR: [
        { valor: "24", rotulo: "Pedidos recebidos" },
        { valor: "5", rotulo: "Aguardando processamento" },
        { valor: "3", rotulo: "Produtos com estoque baixo" },
      ],
      ADMINISTRADOR: [
        { valor: String(usuariosAdmin.length), rotulo: "Usuários" },
        { valor: String(produtosVendedor.length), rotulo: "Produtos" },
        {
          valor: String(
            pedidosVendedor.filter((pedido) =>
              ["NOVO", "PAGO", "EM_PREPARACAO"].includes(pedido.status)
            ).length
          ),
          rotulo: "Pedidos pendentes",
        },
        { valor: String(categoriasAdmin.length), rotulo: "Categorias" },
      ],
    }[papelAtual.value])
);

const atalhosAtuais = computed<AtalhoPerfil[]>(
  () =>
    ({
      CLIENTE: [{ rotulo: "Ver meus pedidos", destino: "meus-pedidos" }],
      VENDEDOR: [
        { rotulo: "Ver pedidos", destino: "vendedor-pedidos" },
        { rotulo: "Gerenciar estoque", destino: "vendedor-estoque" },
      ],
      ADMINISTRADOR: [
        { rotulo: "Gerenciar usuários", destino: "admin-usuarios" },
        { rotulo: "Gerenciar produtos", destino: "admin-produtos" },
        { rotulo: "Gerenciar categorias", destino: "admin-categorias" },
        { rotulo: "Gerenciar pedidos", destino: "admin-pedidos" },
      ],
    }[papelAtual.value])
);

const erroNome = computed(() => {
  if (!formularioPerfilEnviado.value) return "";
  if (!nomeEdicao.value) return "Informe seu nome completo.";
  return nomeEdicao.value.length < 3
    ? "O nome deve possuir pelo menos 3 caracteres."
    : "";
});

const erroEmail = computed(() => {
  if (!formularioPerfilEnviado.value) return "";
  if (!emailEdicao.value) return "Informe seu e-mail.";
  return emailValido.value ? "" : "Informe um endereço de e-mail válido.";
});

const validacoesSenha = computed(() => ({
  tamanho: novaSenha.value.length >= 8,
  maiuscula: /[A-Z]/.test(novaSenha.value),
  minuscula: /[a-z]/.test(novaSenha.value),
  numero: /[0-9]/.test(novaSenha.value),
}));

const regrasSenha = computed(() => [
  { texto: "Mínimo de 8 caracteres", atendida: validacoesSenha.value.tamanho },
  { texto: "Uma letra maiúscula", atendida: validacoesSenha.value.maiuscula },
  { texto: "Uma letra minúscula", atendida: validacoesSenha.value.minuscula },
  { texto: "Um número", atendida: validacoesSenha.value.numero },
]);

const erroNovaSenha = computed(() => {
  if (!formularioSenhaEnviado.value) return "";
  if (!senhaAtual.value) return "Informe sua senha atual.";
  if (!Object.values(validacoesSenha.value).every(Boolean))
    return "A nova senha precisa atender a todas as regras.";
  if (novaSenha.value !== confirmacaoNovaSenha.value)
    return "As senhas não coincidem.";
  return "";
});

watch(
  () => [sessionStore.nome, sessionStore.email, sessionStore.papel] as const,
  ([nome, email, papel]) => {
    if (papel === "VISITANTE") return;
    usuario.value = { nome, email, papel };
    editandoPerfil.value = false;
    mensagem.value = "";
  }
);

async function abrirEdicao(): Promise<void> {
  nomeEdicao.value = usuario.value.nome;
  emailEdicao.value = usuario.value.email;
  formularioPerfilEnviado.value = false;
  editandoPerfil.value = true;
  mensagem.value = "";
  await nextTick();
  campoNome.value?.focus();
}

function cancelarEdicao(): void {
  editandoPerfil.value = false;
  formularioPerfilEnviado.value = false;
}

async function salvarPerfil(): Promise<void> {
  formularioPerfilEnviado.value = true;
  if (erroNome.value || erroEmail.value) return;
  salvandoPerfil.value = true;
  try {
    const resposta = await api.patch<RespostaApi<UsuarioApi>>("/users/me", { name: nomeEdicao.value, email: emailEdicao.value });
    usuario.value = { ...usuario.value, nome: resposta.data.name, email: resposta.data.email };
    sessionStore.atualizarPerfil(resposta.data.name, resposta.data.email);
    salvandoPerfil.value = false;
    editandoPerfil.value = false;
    exibirMensagem("Perfil atualizado com sucesso.", "sucesso");
  } catch (erro) { exibirMensagem(erro instanceof ApiError ? erro.message : "Não foi possível atualizar o perfil.", "erro"); }
  finally { salvandoPerfil.value = false; }
}

function abrirModalSenha(): void {
  modalSenhaAberto.value = true;
  formularioSenhaEnviado.value = false;
  senhaAtual.value = "";
  novaSenha.value = "";
  confirmacaoNovaSenha.value = "";
  mostrarSenhaAtual.value = false;
  mostrarNovaSenha.value = false;
  mostrarConfirmacao.value = false;
}

function fecharModalSenha(): void {
  if (!atualizandoSenha.value) modalSenhaAberto.value = false;
}

async function atualizarSenha(): Promise<void> {
  formularioSenhaEnviado.value = true;
  if (erroNovaSenha.value) return;
  atualizandoSenha.value = true;
  try {
    await api.patch("/users/me/password", { currentPassword: senhaAtual.value, newPassword: novaSenha.value });
    modalSenhaAberto.value = false;
    exibirMensagem("Senha atualizada com sucesso.", "sucesso");
  } catch (erro) { exibirMensagem(erro instanceof ApiError ? erro.message : "Não foi possível atualizar a senha.", "erro"); }
  finally { atualizandoSenha.value = false; }
}

function exibirMensagem(texto: string, tipo: TipoMensagem): void {
  mensagem.value = texto;
  tipoMensagem.value = tipo;
}

async function sair(): Promise<void> {
  await sessionStore.sair();
  router.push({ name: "login" });
}

function executarAtalho(destino: string): void {
  router.push({ name: destino });
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}
.pagina-perfil {
  --primaria: #212b3a;
  --primaria-hover: #374151;
  --texto: #121c2a;
  --secundaria: #585f6c;
  --borda: #c5c6cc;
  --fundo-suave: #eff4ff;
  --azul-suave: #dee9fc;
  --erro: #ba1a1a;
  --sucesso: #15803d;
  width: 100%;
  max-width: 1152px;
  margin: 0 auto;
  padding: 48px 24px 80px;
  color: var(--texto);
  font-family: Inter, Arial, sans-serif;
  text-align: left;
}
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 12px;
  color: var(--secundaria);
  font-size: 14px;
}
.breadcrumb a {
  color: inherit;
  text-decoration: none;
}
.breadcrumb a:hover {
  color: var(--primaria);
}
.breadcrumb strong {
  color: var(--texto);
}
.cabecalho-pagina {
  margin-bottom: 48px;
}
.titulo-e-acao {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}
.linha-titulo,
.nome-e-papel {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.linha-titulo h1 {
  margin: 0;
  font-size: 32px;
  line-height: 1.25;
}
.titulo-e-acao p {
  margin: 4px 0 0;
  color: var(--secundaria);
}
.badge-papel {
  display: inline-flex;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--azul-suave);
  color: #3d4757;
  font-size: 12px;
  font-weight: 700;
}
.card {
  border: 1px solid var(--borda);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(18, 28, 42, 0.05);
}
.card-perfil {
  padding: 48px;
  margin-bottom: 24px;
}
.resumo-perfil {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--borda);
}
.identidade {
  display: flex;
  align-items: center;
  gap: 24px;
  min-width: 0;
}
.avatar {
  display: grid;
  width: 80px;
  height: 80px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: var(--primaria);
  color: #fff;
  font-size: 24px;
  font-weight: 700;
}
.nome-e-papel h3 {
  margin: 0;
  font-size: 20px;
}
.identidade p {
  margin: 4px 0;
  color: var(--secundaria);
  word-break: break-word;
}
.conta-ativa {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--sucesso);
  font-size: 12px;
  font-weight: 700;
}
.conta-ativa i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--sucesso);
}
.dados-perfil {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin: 0;
  padding-top: 24px;
}
.dados-perfil dt {
  color: var(--secundaria);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}
.dados-perfil dd {
  margin: 4px 0 0;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.texto-sucesso {
  color: var(--sucesso);
}
.formulario-perfil {
  padding-top: 24px;
}
.grade-formulario {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}
.grupo-campo label {
  display: block;
  margin-bottom: 4px;
  color: var(--secundaria);
  font-size: 12px;
  font-weight: 700;
}
.grupo-campo input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--borda);
  border-radius: 8px;
  background: #fff;
  color: var(--texto);
  font: inherit;
}
.grupo-campo input:disabled {
  background: var(--fundo-suave);
  color: var(--secundaria);
  cursor: not-allowed;
}
.grupo-campo input[aria-invalid="true"] {
  border-color: var(--erro);
}
.erro-campo {
  margin: 5px 0 0;
  color: var(--erro);
  font-size: 13px;
}
.acoes-formulario {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}
.botao {
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 20px;
  border-radius: 8px;
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  transition: background 0.2s, opacity 0.2s;
}
.botao.primario {
  border: 1px solid var(--primaria);
  background: var(--primaria);
  color: #fff;
}
.botao.primario:hover:not(:disabled) {
  background: var(--primaria-hover);
}
.botao.secundario {
  border: 1px solid var(--borda);
  background: #fff;
  color: var(--texto);
}
.botao.secundario:hover:not(:disabled) {
  background: var(--fundo-suave);
}
.botao:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
.mensagem {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
}
.mensagem span {
  display: grid;
  width: 20px;
  height: 20px;
  place-items: center;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  font-weight: 800;
}
.mensagem.sucesso {
  border: 1px solid #bbf7d0;
  background: #f0fdf4;
  color: var(--sucesso);
}
.mensagem.erro {
  background: #ffdad6;
  color: #93000a;
}
.card-destaque {
  padding: 24px;
  margin-bottom: 24px;
}
.cabecalho-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}
.cabecalho-card.compacto {
  margin-bottom: 12px;
}
.icone-card {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 8px;
  background: var(--fundo-suave);
  color: var(--primaria);
  font-size: 20px;
  font-weight: 800;
}
.cabecalho-card h2 {
  margin: 0;
  font-size: 20px;
}
.cabecalho-card p {
  margin: 3px 0 0;
  color: var(--secundaria);
  font-size: 14px;
}
.metricas {
  display: grid;
  gap: 12px;
  margin-bottom: 24px;
}
.tres-colunas {
  grid-template-columns: repeat(3, 1fr);
}
.quatro-colunas {
  grid-template-columns: repeat(4, 1fr);
}
.metrica {
  padding: 16px;
  border: 1px solid var(--borda);
  border-radius: 8px;
  background: var(--fundo-suave);
}
.metrica strong {
  display: block;
  font-size: 24px;
}
.metrica span {
  display: block;
  margin-top: 4px;
  color: var(--secundaria);
  font-size: 14px;
}
.lista-metricas {
  margin-bottom: 24px;
}
.metrica-linha {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(197, 198, 204, 0.6);
}
.metrica-linha span {
  color: var(--secundaria);
  font-size: 14px;
}
.metrica-linha strong {
  font-size: 20px;
}
.atalhos {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--borda);
}
.quatro-atalhos {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
.atalho {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--borda);
  border-radius: 8px;
  background: #fff;
  color: var(--texto);
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  text-align: left;
}
.atalho:hover {
  background: var(--fundo-suave);
}
.atalho b {
  font-size: 22px;
}
.grade-acoes {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}
.card-acao {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 24px;
}
.card-acao > p {
  flex: 1;
  margin: 0 0 24px;
  color: var(--secundaria);
}
.fundo-modal {
  position: fixed;
  z-index: 100;
  inset: 0;
  display: grid;
  padding: 16px;
  place-items: center;
  background: rgba(18, 28, 42, 0.45);
}
.modal-senha {
  width: min(100%, 480px);
  max-height: calc(100vh - 32px);
  padding: 24px;
  overflow-y: auto;
  border: 1px solid var(--borda);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 16px 50px rgba(18, 28, 42, 0.2);
}
.cabecalho-modal {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}
.cabecalho-modal h2 {
  margin: 0;
  font-size: 20px;
}
.cabecalho-modal > button {
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--secundaria);
  cursor: pointer;
  font-size: 25px;
}
.cabecalho-modal > button:hover {
  background: var(--fundo-suave);
}
.campo-modal {
  margin-bottom: 16px;
}
.envoltorio-senha {
  position: relative;
}
.envoltorio-senha input {
  padding-right: 72px;
}
.envoltorio-senha button {
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
  padding: 0 10px;
  border: 0;
  background: transparent;
  color: var(--secundaria);
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
}
.regras-senha {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: -4px 0 16px;
  padding: 0;
  color: var(--secundaria);
  font-size: 13px;
  list-style: none;
}
.regras-senha li {
  display: flex;
  gap: 6px;
}
.regras-senha li.atendida {
  color: var(--sucesso);
}
.regras-senha li span {
  width: 15px;
  font-weight: 800;
}
.somente-leitor {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.pagina-perfil button:focus-visible,
.pagina-perfil a:focus-visible,
.pagina-perfil input:focus-visible {
  outline: 2px solid var(--primaria);
  outline-offset: 2px;
}
@media (max-width: 900px) {
  .dados-perfil {
    grid-template-columns: repeat(2, 1fr);
  }
  .quatro-atalhos {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 680px) {
  .pagina-perfil {
    padding: 24px 16px 56px;
  }
  .cabecalho-pagina {
    margin-bottom: 24px;
  }
  .titulo-e-acao,
  .resumo-perfil {
    align-items: stretch;
    flex-direction: column;
  }
  .titulo-e-acao .botao,
  .resumo-perfil > .botao {
    width: 100%;
  }
  .linha-titulo h1 {
    font-size: 28px;
  }
  .card-perfil {
    padding: 24px;
  }
  .identidade {
    align-items: flex-start;
    flex-direction: column;
  }
  .dados-perfil,
  .grade-formulario,
  .tres-colunas,
  .quatro-colunas,
  .grade-acoes {
    grid-template-columns: 1fr;
  }
  .quatro-atalhos {
    grid-template-columns: 1fr;
  }
  .acoes-formulario {
    flex-direction: column-reverse;
  }
  .acoes-formulario .botao,
  .atalhos .botao {
    width: 100%;
  }
}
</style>
