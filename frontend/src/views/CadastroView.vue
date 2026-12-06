<template>
  <div class="pagina-cadastro">
    <header class="cabecalho-cadastro">
      <div class="limite-cabecalho">
        <RouterLink class="marca" :to="{ name: 'home' }">Vitrine</RouterLink>
      </div>
    </header>

    <main class="conteudo-cadastro">
      <div class="estrutura-cadastro">
        <aside class="apresentacao-cadastro">
          <div>
            <span class="selo-moda">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4.9 7.5A8 8 0 0 1 18 5.1l1.5-.1-.1 4.2-4.1-.6 1.1-1.2A5.5 5.5 0 0 0 7.1 9"
                />
                <path
                  d="M19.1 16.5A8 8 0 0 1 6 18.9l-1.5.1.1-4.2 4.1.6-1.1 1.2a5.5 5.5 0 0 0 9.3-1.6"
                />
              </svg>
              Moda Circular
            </span>
            <h2>Peças curadas com história e autenticidade.</h2>
            <p>
              Compre e acompanhe seus pedidos com segurança em uma comunidade
              dedicada à moda consciente.
            </p>
          </div>

          <div class="cartao-protecao">
            <span class="circulo-decorativo circulo-superior"></span>
            <span class="circulo-decorativo circulo-inferior"></span>
            <div class="conteudo-protecao">
              <span class="icone-protecao">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 3 4.5 6v5.2c0 4.6 3.2 8.2 7.5 9.8 4.3-1.6 7.5-5.2 7.5-9.8V6L12 3Z"
                  />
                  <path d="m8.8 12 2.1 2.1 4.5-4.5" />
                </svg>
              </span>
              <strong>Compra Protegida Vitrine</strong>
              <span>Curadoria e garantia em cada transação</span>
            </div>
          </div>

          <div class="vantagem-cadastro">
            <span aria-hidden="true">✓</span>
            Cadastro rápido e gratuito para clientes
          </div>
        </aside>

        <section class="card-cadastro" aria-labelledby="titulo-cadastro">
          <div class="introducao-cadastro">
            <h1 id="titulo-cadastro">Crie sua conta</h1>
            <p>Cadastre-se para comprar produtos e acompanhar seus pedidos.</p>
          </div>

          <div v-if="cadastroConcluido" class="feedback sucesso" role="status">
            <span aria-hidden="true">✓</span>
            <span>Conta criada com sucesso.</span>
          </div>

          <div v-if="erroGeral" class="feedback erro" role="alert">
            <span aria-hidden="true">!</span>
            <span>{{ erroGeral }}</span>
          </div>

          <form novalidate @submit.prevent="criarConta">
            <div class="grupo-campo">
              <label for="nome-completo"
                >Nome completo <span aria-hidden="true">*</span></label
              >
              <input
                id="nome-completo"
                v-model.trim="nomeCompleto"
                name="fullName"
                type="text"
                autocomplete="name"
                placeholder="Digite seu nome completo"
                :aria-invalid="Boolean(erroNome)"
                :aria-describedby="erroNome ? 'nome-error' : undefined"
                @blur="nomeTocado = true"
              />
              <p v-if="erroNome" id="nome-error" class="erro-campo">
                <span aria-hidden="true">ⓘ</span>{{ erroNome }}
              </p>
            </div>

            <div class="grupo-campo">
              <label for="email-cadastro"
                >E-mail <span aria-hidden="true">*</span></label
              >
              <input
                id="email-cadastro"
                v-model.trim="email"
                name="email"
                type="email"
                autocomplete="email"
                placeholder="seuemail@exemplo.com"
                :aria-invalid="Boolean(erroEmail)"
                :aria-describedby="
                  erroEmail ? 'cadastro-email-error' : undefined
                "
                @blur="emailTocado = true"
              />
              <p v-if="erroEmail" id="cadastro-email-error" class="erro-campo">
                <span aria-hidden="true">ⓘ</span>{{ erroEmail }}
              </p>
            </div>

            <div class="grupo-campo">
              <label for="senha-cadastro"
                >Senha <span aria-hidden="true">*</span></label
              >
              <div class="campo-senha">
                <input
                  id="senha-cadastro"
                  v-model="senha"
                  name="password"
                  :type="exibirSenha ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Crie uma senha"
                  :aria-invalid="Boolean(erroSenha)"
                  aria-describedby="regras-senha"
                  @blur="senhaTocada = true"
                />
                <button
                  class="alternar-senha"
                  type="button"
                  :aria-label="exibirSenha ? 'Ocultar senha' : 'Mostrar senha'"
                  @click="exibirSenha = !exibirSenha"
                >
                  <svg
                    v-if="!exibirSenha"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"
                    />
                    <circle cx="12" cy="12" r="2.7" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="m3 3 18 18M10.6 6.1A9 9 0 0 1 12 6c6 0 9.5 6 9.5 6a15 15 0 0 1-2.1 2.8M6.2 6.2C3.8 8 2.5 12 2.5 12s3.5 6 9.5 6c1.4 0 2.7-.3 3.8-.8M9.9 9.9a3 3 0 0 0 4.2 4.2"
                    />
                  </svg>
                </button>
              </div>

              <div class="forca-senha" aria-live="polite">
                <div class="rotulo-forca">
                  <span>Força da senha:</span>
                  <strong :class="classeForca">{{ rotuloForca }}</strong>
                </div>
                <div class="barras-forca" aria-hidden="true">
                  <span
                    v-for="barra in 3"
                    :key="barra"
                    :class="classeBarra(barra)"
                  ></span>
                </div>
              </div>

              <ul id="regras-senha" class="regras-senha">
                <li
                  v-for="regra in regrasSenha"
                  :key="regra.texto"
                  :class="{ atendida: regra.atendida }"
                >
                  <span aria-hidden="true">{{
                    regra.atendida ? "✓" : "○"
                  }}</span>
                  {{ regra.texto }}
                </li>
              </ul>
              <p v-if="erroSenha" class="erro-campo">
                <span aria-hidden="true">ⓘ</span>{{ erroSenha }}
              </p>
            </div>

            <div class="grupo-campo">
              <label for="confirmar-senha"
                >Confirmar senha <span aria-hidden="true">*</span></label
              >
              <div class="campo-senha">
                <input
                  id="confirmar-senha"
                  v-model="confirmacaoSenha"
                  name="confirmPassword"
                  :type="exibirConfirmacao ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Digite a senha novamente"
                  :aria-invalid="Boolean(erroConfirmacao)"
                  :aria-describedby="
                    erroConfirmacao ? 'confirmacao-error' : undefined
                  "
                  @blur="confirmacaoTocada = true"
                />
                <button
                  class="alternar-senha"
                  type="button"
                  :aria-label="
                    exibirConfirmacao
                      ? 'Ocultar confirmação de senha'
                      : 'Mostrar confirmação de senha'
                  "
                  @click="exibirConfirmacao = !exibirConfirmacao"
                >
                  <svg
                    v-if="!exibirConfirmacao"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"
                    />
                    <circle cx="12" cy="12" r="2.7" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="m3 3 18 18M10.6 6.1A9 9 0 0 1 12 6c6 0 9.5 6 9.5 6a15 15 0 0 1-2.1 2.8M6.2 6.2C3.8 8 2.5 12 2.5 12s3.5 6 9.5 6c1.4 0 2.7-.3 3.8-.8M9.9 9.9a3 3 0 0 0 4.2 4.2"
                    />
                  </svg>
                </button>
              </div>
              <p
                v-if="erroConfirmacao"
                id="confirmacao-error"
                class="erro-campo"
              >
                <span aria-hidden="true">ⓘ</span>{{ erroConfirmacao }}
              </p>
            </div>

            <div class="grupo-termos">
              <label>
                <input v-model="aceitouTermos" type="checkbox" name="terms" />
                <span>
                  Li e aceito os
                  <RouterLink :to="{ name: 'termos' }"
                    >Termos de uso</RouterLink
                  >
                  e a
                  <RouterLink :to="{ name: 'privacidade' }"
                    >Política de privacidade</RouterLink
                  >.
                  <span class="obrigatorio" aria-hidden="true">*</span>
                </span>
              </label>
              <p v-if="erroTermos" class="erro-campo">
                <span aria-hidden="true">ⓘ</span>{{ erroTermos }}
              </p>
            </div>

            <button class="botao-cadastrar" type="submit" :disabled="enviando">
              <span
                v-if="enviando"
                class="carregando"
                aria-hidden="true"
              ></span>
              {{ enviando ? "Criando conta..." : "Criar conta" }}
            </button>
          </form>

          <p class="entrar-conta">
            Já possui uma conta?
            <RouterLink :to="{ name: 'login' }">Entrar</RouterLink>
          </p>
        </section>
      </div>
    </main>

    <footer class="rodape-cadastro">
      <div class="limite-rodape">
        <div class="copyright-cadastro">
          <strong>Vitrine</strong>
          <span>© 2026 Vitrine. Todos os direitos reservados.</span>
        </div>
        <nav aria-label="Links legais">
          <RouterLink :to="{ name: 'termos' }">Termos de uso</RouterLink>
          <RouterLink :to="{ name: 'privacidade' }"
            >Política de privacidade</RouterLink
          >
        </nav>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { api, ApiError } from "@/services/api";
import type { RespostaApi, UsuarioApi } from "@/types";

type NivelForca = "vazia" | "fraca" | "media" | "forte";

const router = useRouter();
const nomeCompleto = ref("");
const email = ref("");
const senha = ref("");
const confirmacaoSenha = ref("");
const aceitouTermos = ref(false);
const exibirSenha = ref(false);
const exibirConfirmacao = ref(false);
const nomeTocado = ref(false);
const emailTocado = ref(false);
const senhaTocada = ref(false);
const confirmacaoTocada = ref(false);
const formularioEnviado = ref(false);
const enviando = ref(false);
const cadastroConcluido = ref(false);
const erroGeral = ref("");

const validacoesSenha = computed(() => ({
  tamanho: senha.value.length >= 8,
  maiuscula: /[A-Z]/.test(senha.value),
  minuscula: /[a-z]/.test(senha.value),
  numero: /[0-9]/.test(senha.value),
}));

const regrasSenha = computed(() => [
  { texto: "Mínimo de 8 caracteres", atendida: validacoesSenha.value.tamanho },
  {
    texto: "Pelo menos uma letra maiúscula",
    atendida: validacoesSenha.value.maiuscula,
  },
  {
    texto: "Pelo menos uma letra minúscula",
    atendida: validacoesSenha.value.minuscula,
  },
  { texto: "Pelo menos um número", atendida: validacoesSenha.value.numero },
]);

const quantidadeRegrasAtendidas = computed(() => {
  return Object.values(validacoesSenha.value).filter(Boolean).length;
});

const nivelForca = computed<NivelForca>(() => {
  if (!senha.value) return "vazia";
  if (quantidadeRegrasAtendidas.value <= 2) return "fraca";
  if (quantidadeRegrasAtendidas.value === 3) return "media";
  return "forte";
});

const rotuloForca = computed(
  () =>
    ({
      vazia: "—",
      fraca: "Fraca",
      media: "Média",
      forte: "Forte",
    }[nivelForca.value])
);

const classeForca = computed(() => `forca-${nivelForca.value}`);
const senhaValida = computed(() => quantidadeRegrasAtendidas.value === 4);
const emailValido = computed(() =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)
);

const erroNome = computed(() => {
  if (!nomeTocado.value && !formularioEnviado.value) return "";
  if (!nomeCompleto.value) return "Informe seu nome completo.";
  if (nomeCompleto.value.length < 3)
    return "O nome deve possuir pelo menos 3 caracteres.";
  return "";
});

const erroEmail = computed(() => {
  if (!emailTocado.value && !formularioEnviado.value) return "";
  if (!email.value) return "Informe seu e-mail.";
  if (!emailValido.value) return "Informe um endereço de e-mail válido.";
  return "";
});

const erroSenha = computed(() => {
  if (!senhaTocada.value && !formularioEnviado.value) return "";
  if (!senha.value) return "Crie uma senha.";
  if (!senhaValida.value) return "A senha precisa atender a todas as regras.";
  return "";
});

const erroConfirmacao = computed(() => {
  if (!confirmacaoTocada.value && !formularioEnviado.value) return "";
  if (!confirmacaoSenha.value) return "Confirme sua senha.";
  if (confirmacaoSenha.value !== senha.value) return "As senhas não coincidem.";
  return "";
});

const erroTermos = computed(() => {
  if (!formularioEnviado.value || aceitouTermos.value) return "";
  return "Você precisa aceitar os termos para continuar.";
});

function classeBarra(indice: number): string {
  const barrasAtivas =
    nivelForca.value === "fraca"
      ? 1
      : nivelForca.value === "media"
      ? 2
      : nivelForca.value === "forte"
      ? 3
      : 0;

  return indice <= barrasAtivas ? `ativa ${classeForca.value}` : "";
}

async function criarConta(): Promise<void> {
  formularioEnviado.value = true;
  cadastroConcluido.value = false;
  erroGeral.value = "";

  if (
    erroNome.value ||
    erroEmail.value ||
    erroSenha.value ||
    erroConfirmacao.value ||
    erroTermos.value
  ) {
    erroGeral.value = "Verifique os campos destacados antes de continuar.";
    return;
  }

  enviando.value = true;
  try {
    await api.post<RespostaApi<UsuarioApi>>("/auth/register", { name: nomeCompleto.value, email: email.value, password: senha.value }, { autenticado: false });
    cadastroConcluido.value = true;
    await router.push({ name: "login", query: { cadastro: "sucesso" } });
  } catch (erro) {
    erroGeral.value = erro instanceof ApiError ? erro.message : "Não foi possível criar sua conta.";
  } finally {
    enviando.value = false;
  }
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.pagina-cadastro {
  --primaria: #212b3a;
  --primaria-hover: #374151;
  --texto: #121c2a;
  --secundaria: #585f6c;
  --borda: #c5c6cc;
  --fundo: #f8f9ff;
  --fundo-suave: #eff4ff;
  --fundo-azul: #dee9fc;
  --erro: #ba1a1a;
  --sucesso: #15803d;
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  background: var(--fundo);
  color: var(--texto);
  font-family: Inter, Arial, sans-serif;
  text-align: left;
}

.cabecalho-cadastro,
.rodape-cadastro {
  width: 100%;
  background: #fff;
  border-color: rgba(197, 198, 204, 0.5);
}

.cabecalho-cadastro {
  border-bottom: 1px solid rgba(197, 198, 204, 0.5);
}
.rodape-cadastro {
  margin-top: auto;
  border-top: 1px solid rgba(197, 198, 204, 0.5);
}

.limite-cabecalho,
.limite-rodape {
  width: min(100% - 48px, 1280px);
  margin: 0 auto;
}

.limite-cabecalho {
  display: flex;
  height: 64px;
  align-items: center;
}

.marca {
  padding: 4px;
  border-radius: 8px;
  color: var(--primaria);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-decoration: none;
}

.marca:hover {
  opacity: 0.78;
}

.marca:focus-visible,
.pagina-cadastro button:focus-visible,
.pagina-cadastro a:focus-visible,
.pagina-cadastro input:focus-visible {
  outline: 2px solid var(--primaria);
  outline-offset: 2px;
}

.conteudo-cadastro {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
}

.estrutura-cadastro {
  display: flex;
  width: 100%;
  max-width: 920px;
  align-items: stretch;
  justify-content: center;
  gap: 48px;
}

.apresentacao-cadastro {
  display: flex;
  width: 100%;
  max-width: 360px;
  flex-direction: column;
  justify-content: space-between;
  padding: 24px;
  border: 1px solid var(--fundo-azul);
  border-radius: 12px;
  background: var(--fundo-suave);
}

.selo-moda {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--fundo-azul);
  color: var(--primaria);
  font-size: 12px;
  font-weight: 600;
}

.selo-moda svg,
.icone-protecao svg,
.alternar-senha svg {
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.selo-moda svg {
  width: 16px;
  stroke-width: 1.8;
}

.apresentacao-cadastro h2 {
  margin: 24px 0 0;
  color: var(--primaria);
  font-size: 24px;
  line-height: 1.35;
}

.apresentacao-cadastro p {
  margin: 12px 0 0;
  color: var(--secundaria);
  font-size: 14px;
  line-height: 1.55;
}

.cartao-protecao {
  position: relative;
  display: flex;
  height: 192px;
  align-items: center;
  justify-content: center;
  margin: 24px 0;
  overflow: hidden;
  border: 1px solid var(--fundo-azul);
  border-radius: 8px;
  background: #fff;
}

.circulo-decorativo {
  position: absolute;
  border-radius: 50%;
  background: var(--fundo-azul);
  opacity: 0.8;
}
.circulo-superior {
  top: -32px;
  right: -32px;
  width: 144px;
  height: 144px;
}
.circulo-inferior {
  bottom: -40px;
  left: -24px;
  width: 160px;
  height: 160px;
  background: var(--fundo-suave);
}

.conteudo-protecao {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 8px;
  padding: 24px;
  color: var(--secundaria);
  font-size: 14px;
  text-align: center;
}

.conteudo-protecao strong {
  color: var(--primaria);
  font-size: 12px;
}

.icone-protecao {
  display: grid;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 50%;
  background: var(--fundo-suave);
  color: var(--primaria);
}

.icone-protecao svg {
  width: 24px;
  stroke-width: 1.7;
}

.vantagem-cadastro {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--secundaria);
  font-size: 14px;
}

.vantagem-cadastro > span {
  color: var(--sucesso);
  font-weight: 800;
}

.card-cadastro {
  width: 100%;
  max-width: 448px;
  padding: 32px;
  border: 1px solid rgba(197, 198, 204, 0.5);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 4px 18px rgba(18, 28, 42, 0.05);
}

.introducao-cadastro {
  margin-bottom: 24px;
}
.introducao-cadastro h1 {
  margin: 0;
  font-size: 32px;
  line-height: 1.25;
  letter-spacing: -0.01em;
}
.introducao-cadastro p {
  margin: 4px 0 0;
  color: var(--secundaria);
  font-size: 14px;
  line-height: 1.5;
}

.feedback {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
}

.feedback > span:first-child {
  display: grid;
  width: 20px;
  height: 20px;
  flex: 0 0 auto;
  place-items: center;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  font-weight: 700;
}
.feedback.sucesso {
  border: 1px solid #bbf7d0;
  background: #f0fdf4;
  color: var(--sucesso);
}
.feedback.erro {
  background: #ffdad6;
  color: #93000a;
}

.card-cadastro form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.grupo-campo > label {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  font-weight: 600;
}

.grupo-campo > label span,
.obrigatorio {
  color: var(--erro);
}

.grupo-campo input:not([type="checkbox"]) {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--borda);
  border-radius: 8px;
  background: #fff;
  color: var(--texto);
  font: inherit;
  font-size: 16px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.grupo-campo input::placeholder {
  color: rgba(88, 95, 108, 0.62);
}
.grupo-campo input[aria-invalid="true"] {
  border-color: var(--erro);
}

.campo-senha {
  position: relative;
}
.campo-senha input {
  padding-right: 48px !important;
}

.alternar-senha {
  position: absolute;
  top: 0;
  right: 0;
  display: grid;
  width: 46px;
  height: 100%;
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 0 8px 8px 0;
  background: transparent;
  color: var(--secundaria);
  cursor: pointer;
}

.alternar-senha:hover {
  color: var(--primaria);
}
.alternar-senha svg {
  width: 20px;
  stroke-width: 1.7;
}

.forca-senha {
  margin-top: 6px;
}
.rotulo-forca {
  display: flex;
  justify-content: space-between;
  color: var(--secundaria);
  font-size: 12px;
  font-weight: 600;
}
.forca-vazia {
  color: var(--secundaria);
}
.forca-fraca {
  color: var(--erro);
}
.forca-media {
  color: var(--primaria);
}
.forca-forte {
  color: var(--sucesso);
}

.barras-forca {
  display: grid;
  height: 6px;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  margin-top: 4px;
}
.barras-forca span {
  border-radius: 999px;
  background: var(--fundo-azul);
  transition: background 0.2s;
}
.barras-forca span.ativa.forca-fraca {
  background: var(--erro);
}
.barras-forca span.ativa.forca-media {
  background: var(--primaria);
}
.barras-forca span.ativa.forca-forte {
  background: var(--sucesso);
}

.regras-senha {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 12px 0 0;
  padding: 0;
  color: var(--secundaria);
  font-size: 13px;
  list-style: none;
}

.regras-senha li {
  display: flex;
  align-items: center;
  gap: 6px;
  transition: color 0.2s;
}
.regras-senha li.atendida {
  color: var(--sucesso);
}
.regras-senha li span {
  width: 16px;
  font-weight: 700;
  text-align: center;
}

.erro-campo {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 4px 0 0;
  color: var(--erro);
  font-size: 13px;
}

.grupo-termos label {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: var(--secundaria);
  cursor: pointer;
  font-size: 14px;
  line-height: 1.45;
}

.grupo-termos input {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
  margin: 3px 0 0;
  accent-color: var(--primaria);
}
.grupo-termos a,
.entrar-conta a,
.rodape-cadastro a {
  color: var(--primaria);
  font-weight: 600;
  text-decoration: none;
}
.grupo-termos a:hover,
.entrar-conta a:hover,
.rodape-cadastro a:hover {
  text-decoration: underline;
}

.botao-cadastrar {
  display: flex;
  width: 100%;
  min-height: 48px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border: 0;
  border-radius: 8px;
  background: var(--primaria);
  color: #fff;
  cursor: pointer;
  font: inherit;
  font-weight: 600;
  transition: background 0.2s, opacity 0.2s;
}

.botao-cadastrar:hover:not(:disabled) {
  background: var(--primaria-hover);
}
.botao-cadastrar:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.carregando {
  width: 17px;
  height: 17px;
  border: 2px solid rgba(255, 255, 255, 0.45);
  border-top-color: #fff;
  border-radius: 50%;
  animation: girar 0.7s linear infinite;
}

@keyframes girar {
  to {
    transform: rotate(360deg);
  }
}

.entrar-conta {
  margin: 24px 0 0;
  color: var(--secundaria);
  font-size: 14px;
  text-align: center;
}
.entrar-conta a {
  margin-left: 4px;
}

.limite-rodape {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding-top: 24px;
  padding-bottom: 24px;
}

.copyright-cadastro,
.limite-rodape nav {
  display: flex;
  align-items: center;
  gap: 12px;
}
.copyright-cadastro strong {
  font-size: 20px;
}
.copyright-cadastro span,
.limite-rodape nav {
  color: var(--secundaria);
  font-size: 14px;
}
.limite-rodape nav {
  gap: 24px;
}

@media (max-width: 900px) {
  .estrutura-cadastro {
    max-width: 520px;
  }
  .apresentacao-cadastro {
    display: none;
  }
  .card-cadastro {
    max-width: 520px;
  }
}

@media (max-width: 620px) {
  .limite-cabecalho,
  .limite-rodape {
    width: calc(100% - 32px);
  }

  .conteudo-cadastro {
    align-items: flex-start;
    padding: 24px 16px;
  }
  .card-cadastro {
    padding: 24px;
    border-radius: 10px;
  }
  .introducao-cadastro h1 {
    font-size: 28px;
  }

  .limite-rodape,
  .copyright-cadastro {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .limite-rodape nav {
    gap: 16px;
  }
}
</style>
