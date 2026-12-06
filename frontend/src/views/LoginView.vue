<template>
  <div class="pagina-login">
    <header class="cabecalho-login">
      <div class="limite-cabecalho">
        <RouterLink class="marca" :to="{ name: 'home' }">Vitrine</RouterLink>
      </div>
    </header>

    <main class="conteudo-login">
      <div class="painel-login">
        <aside class="apresentacao-login">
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
            <h2>Peças com história, curadoria de confiança.</h2>
            <p>
              Compre e venda roupas selecionadas com transparência, segurança e
              impacto positivo.
            </p>
          </div>

          <div class="imagem-editorial">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuB81qz7rI5LaIOPNDXaKKLMb8sH_fC263rQp55FNbzlL0IHptZEBjqEc7873HiOdwklspU7tx-qErXcoxnIUb3jVb2VT_NcJ-INNhyZ8a9m20THKIz3P6IkBbtFqKVuT8CJAqJr5tbUtRqqyq--bKFiNWUA6BQOlAh7a_QY1NYBBDMMVFGDVDYpTcqb8UkHs7zQubb_qeoooDghasicMc5r1dNbp3NGw3VUOvXQo2hL"
              alt="Roupas dobradas em uma composição de moda circular"
            />
          </div>

          <div class="seguranca">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 3 4.5 6v5.2c0 4.6 3.2 8.2 7.5 9.8 4.3-1.6 7.5-5.2 7.5-9.8V6L12 3Z"
              />
              <path d="m8.8 12 2.1 2.1 4.5-4.5" />
            </svg>
            <span>Transações protegidas pela Vitrine</span>
          </div>
        </aside>

        <section class="area-formulario" aria-labelledby="titulo-login">
          <div class="introducao-login">
            <h1 id="titulo-login">Entre na sua conta</h1>
            <p>
              Acesse sua conta para acompanhar seus pedidos e continuar suas
              compras.
            </p>
          </div>

          <div v-if="erroGeral" class="erro-geral" role="alert">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v5.3M12 16.5h.01" />
            </svg>
            <span>{{ erroGeral }}</span>
          </div>

          <div v-if="mensagemSucesso" class="sucesso-geral" role="status">
            <span aria-hidden="true">✓</span>
            <span>{{ mensagemSucesso }}</span>
          </div>

          <form novalidate @submit.prevent="entrar">
            <div class="grupo-campo">
              <label for="email"
                >E-mail <span aria-hidden="true">*</span></label
              >
              <input
                id="email"
                v-model.trim="email"
                name="email"
                type="email"
                autocomplete="email"
                placeholder="seuemail@exemplo.com"
                :aria-invalid="Boolean(erroEmail)"
                :aria-describedby="erroEmail ? 'email-error' : undefined"
                @blur="emailTocado = true"
              />
              <p v-if="erroEmail" id="email-error" class="erro-campo">
                <span aria-hidden="true">ⓘ</span>{{ erroEmail }}
              </p>
            </div>

            <div class="grupo-campo">
              <label for="password"
                >Senha <span aria-hidden="true">*</span></label
              >
              <div class="campo-senha">
                <input
                  id="password"
                  v-model="senha"
                  name="password"
                  :type="exibirSenha ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="Digite sua senha"
                  :aria-invalid="Boolean(erroSenha)"
                  :aria-describedby="erroSenha ? 'password-error' : undefined"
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
              <p v-if="erroSenha" id="password-error" class="erro-campo">
                <span aria-hidden="true">ⓘ</span>{{ erroSenha }}
              </p>
            </div>

            <div class="opcoes-login">
              <label class="lembrar">
                <input v-model="lembrar" type="checkbox" name="remember" />
                <span>Lembrar de mim</span>
              </label>
              <RouterLink :to="{ name: 'recuperar-senha' }"
                >Esqueci minha senha</RouterLink
              >
            </div>

            <button class="botao-entrar" type="submit" :disabled="enviando">
              <span
                v-if="enviando"
                class="carregando"
                aria-hidden="true"
              ></span>
              {{ enviando ? "Entrando..." : "Entrar" }}
            </button>
          </form>

          <p class="criar-conta">
            Ainda não possui uma conta?
            <RouterLink to="/cadastro">Criar conta</RouterLink>
          </p>
        </section>
      </div>
    </main>

    <footer class="rodape-login">
      <div class="limite-rodape">
        <div class="copyright-login">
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
import { useRoute, useRouter } from "vue-router";
import { useSessionStore } from "@/stores/session";
import { ApiError } from "@/services/api";

const email = ref("");
const senha = ref("");
const lembrar = ref(false);
const exibirSenha = ref(false);
const emailTocado = ref(false);
const senhaTocada = ref(false);
const formularioEnviado = ref(false);
const enviando = ref(false);
const erroGeral = ref("");
const mensagemSucesso = ref("");
const route = useRoute();
const router = useRouter();
const sessionStore = useSessionStore();

if (route.query.motivo === "expirada") {
  erroGeral.value = "Sua sessão expirou. Entre novamente para continuar.";
}
if (route.query.cadastro === "sucesso") {
  mensagemSucesso.value = "Conta criada com sucesso. Entre com seu e-mail e senha.";
}

const emailValido = computed(() =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)
);

const erroEmail = computed(() => {
  if (!emailTocado.value && !formularioEnviado.value) return "";
  if (!email.value) return "Informe seu e-mail.";
  if (!emailValido.value) return "Informe um endereço de e-mail válido.";
  return "";
});

const erroSenha = computed(() => {
  if (!senhaTocada.value && !formularioEnviado.value) return "";
  return senha.value ? "" : "Informe sua senha.";
});

async function entrar(): Promise<void> {
  formularioEnviado.value = true;
  erroGeral.value = "";

  if (erroEmail.value || erroSenha.value) return;

  enviando.value = true;
  try {
    const papel = await sessionStore.entrar(email.value, senha.value);
    const redirecionamento =
      typeof route.query.redirect === "string" ? route.query.redirect : "";
    if (redirecionamento.startsWith("/")) router.push(redirecionamento);
    else if (papel === "ADMINISTRADOR")
      router.push({ name: "admin-dashboard" });
    else if (papel === "VENDEDOR") router.push({ name: "vendedor-pedidos" });
    else router.push({ name: "home" });
  } catch (erro) {
    erroGeral.value = erro instanceof ApiError ? erro.message : "Não foi possível entrar.";
  } finally {
    enviando.value = false;
  }
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.pagina-login {
  --cor-primaria: #212b3a;
  --cor-primaria-hover: #374151;
  --texto: #121c2a;
  --texto-secundario: #585f6c;
  --borda: #c5c6cc;
  --fundo: #f8f9ff;
  --fundo-suave: #eff4ff;
  --fundo-azul: #dee9fc;
  --erro: #ba1a1a;
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  background: var(--fundo);
  color: var(--texto);
  font-family: Inter, Arial, sans-serif;
  text-align: left;
}

.cabecalho-login,
.rodape-login {
  width: 100%;
  background: #fff;
  border-color: rgba(197, 198, 204, 0.5);
}

.cabecalho-login {
  border-bottom: 1px solid rgba(197, 198, 204, 0.5);
}
.rodape-login {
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
  color: var(--cor-primaria);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-decoration: none;
}

.marca:hover {
  opacity: 0.78;
}

.marca:focus-visible,
.pagina-login button:focus-visible,
.pagina-login a:focus-visible,
.pagina-login input:focus-visible {
  outline: 2px solid var(--cor-primaria);
  outline-offset: 2px;
}

.conteudo-login {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
}

.painel-login {
  display: grid;
  width: 100%;
  max-width: 920px;
  grid-template-columns: 5fr 7fr;
  overflow: hidden;
  border: 1px solid rgba(197, 198, 204, 0.45);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 4px 24px rgba(18, 28, 42, 0.06);
}

.apresentacao-login {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  justify-content: space-between;
  padding: 24px;
  overflow: hidden;
  border-right: 1px solid rgba(197, 198, 204, 0.35);
  background: var(--fundo-suave);
}

.selo-moda {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--fundo-azul);
  color: #3d4757;
  font-size: 12px;
  font-weight: 600;
}

.selo-moda svg,
.seguranca svg,
.erro-geral svg,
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

.apresentacao-login h2 {
  margin: 24px 0 0;
  font-size: 24px;
  line-height: 1.35;
}

.apresentacao-login p {
  margin: 12px 0 0;
  color: var(--texto-secundario);
  font-size: 14px;
  line-height: 1.55;
}

.imagem-editorial {
  aspect-ratio: 4 / 3;
  margin: 24px 0;
  overflow: hidden;
  border-radius: 8px;
  background: var(--fundo-azul);
}

.imagem-editorial img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

.seguranca {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--texto-secundario);
  font-size: 14px;
}

.seguranca svg {
  width: 19px;
  flex: 0 0 auto;
  color: var(--cor-primaria);
  stroke-width: 1.8;
}

.area-formulario {
  display: flex;
  width: 100%;
  max-width: 480px;
  min-width: 0;
  flex-direction: column;
  justify-content: center;
  margin: 0 auto;
  padding: 48px;
}

.introducao-login {
  margin-bottom: 24px;
}

.introducao-login h1 {
  margin: 0;
  font-size: 32px;
  line-height: 1.25;
  letter-spacing: -0.01em;
}

.introducao-login p {
  margin: 8px 0 0;
  color: var(--texto-secundario);
  font-size: 16px;
  line-height: 1.5;
}

.erro-geral {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 24px;
  padding: 12px;
  border-radius: 8px;
  background: #ffdad6;
  color: #93000a;
  font-size: 14px;
  line-height: 1.4;
}

.erro-geral svg {
  width: 18px;
  flex: 0 0 auto;
  stroke-width: 1.8;
}

.sucesso-geral {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
  padding: 12px;
  border: 1px solid #bbf7d0;
  border-radius: 8px;
  background: #f0fdf4;
  color: #15803d;
  font-size: 14px;
  line-height: 1.4;
}

.sucesso-geral > span:first-child {
  font-weight: 800;
}

.area-formulario form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.grupo-campo label {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  font-weight: 600;
}

.grupo-campo label span {
  color: var(--erro);
}

.grupo-campo input:not([type="checkbox"]) {
  width: 100%;
  padding: 12px;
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
  color: var(--texto-secundario);
  cursor: pointer;
}

.alternar-senha:hover {
  color: var(--cor-primaria);
}
.alternar-senha svg {
  width: 20px;
  stroke-width: 1.7;
}

.erro-campo {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 4px 0 0;
  color: var(--erro);
  font-size: 13px;
}

.opcoes-login {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
}

.lembrar {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.lembrar input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--cor-primaria);
}

.opcoes-login a,
.criar-conta a,
.rodape-login a {
  color: var(--cor-primaria);
  font-weight: 500;
  text-decoration: none;
}

.opcoes-login a:hover,
.criar-conta a:hover,
.rodape-login a:hover {
  text-decoration: underline;
}

.botao-entrar {
  display: flex;
  width: 100%;
  min-height: 48px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border: 0;
  border-radius: 8px;
  background: var(--cor-primaria);
  color: #fff;
  cursor: pointer;
  font: inherit;
  font-weight: 600;
  transition: background 0.2s, opacity 0.2s;
}

.botao-entrar:hover:not(:disabled) {
  background: var(--cor-primaria-hover);
}
.botao-entrar:disabled {
  cursor: not-allowed;
  opacity: 0.55;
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

.criar-conta {
  margin: 24px 0 0;
  color: var(--texto-secundario);
  font-size: 14px;
  text-align: center;
}

.criar-conta a {
  margin-left: 3px;
  font-weight: 700;
}

.limite-rodape {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding-top: 24px;
  padding-bottom: 24px;
}

.copyright-login,
.limite-rodape nav {
  display: flex;
  align-items: center;
  gap: 12px;
}

.copyright-login strong {
  font-size: 20px;
}
.copyright-login span,
.limite-rodape nav {
  color: var(--texto-secundario);
  font-size: 14px;
}
.limite-rodape nav {
  gap: 24px;
}

@media (max-width: 850px) {
  .painel-login {
    max-width: 520px;
    grid-template-columns: 1fr;
  }
  .apresentacao-login {
    display: none;
  }
}

@media (max-width: 620px) {
  .limite-cabecalho,
  .limite-rodape {
    width: calc(100% - 32px);
  }

  .conteudo-login {
    align-items: flex-start;
    padding: 24px 16px;
  }
  .painel-login {
    border-radius: 10px;
  }
  .area-formulario {
    padding: 32px 24px;
  }
  .introducao-login h1 {
    font-size: 28px;
  }
  .opcoes-login {
    align-items: flex-start;
    flex-direction: column;
  }

  .limite-rodape,
  .copyright-login {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .limite-rodape nav {
    gap: 16px;
  }
}
</style>
