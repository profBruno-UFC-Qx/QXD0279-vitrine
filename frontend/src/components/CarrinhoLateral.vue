<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="aberto"
        class="fundo-carrinho"
        aria-hidden="true"
        @click="fechar"
      ></div>
    </Transition>

    <Transition name="slide">
      <aside
        v-if="aberto"
        ref="painel"
        class="painel-carrinho"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-carrinho"
        tabindex="-1"
        @keydown="manterFoco"
      >
        <header class="cabecalho-carrinho">
          <div class="titulo-carrinho">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="9" cy="20" r="1"></circle>
              <circle cx="19" cy="20" r="1"></circle>
              <path d="M3 4h2l2.5 11h11l2-7H6"></path>
            </svg>
            <h2 id="titulo-carrinho">Meu carrinho</h2>
            <span
              >{{ totalItens }} {{ totalItens === 1 ? "item" : "itens" }}</span
            >
          </div>
          <button
            class="fechar-carrinho"
            type="button"
            aria-label="Fechar carrinho"
            @click="fechar"
          >
            ×
          </button>
        </header>

        <div
          v-if="carregando"
          class="lista-carrinho skeleton-lista"
          aria-label="Carregando carrinho"
        >
          <article v-for="item in 3" :key="item" class="skeleton-card">
            <span class="skeleton imagem-skeleton"></span>
            <div>
              <span class="skeleton linha-grande"></span
              ><span class="skeleton linha-media"></span
              ><span class="skeleton linha-curta"></span>
            </div>
          </article>
        </div>

        <EstadoConteudo
          v-else-if="erroCarregamento"
          tipo="erro"
          titulo="Não foi possível carregar seu carrinho"
          descricao="Ocorreu um problema ao buscar os itens. Verifique sua conexão e tente novamente."
        >
          <button class="botao primario" type="button" @click="tentarNovamente">
            Tentar novamente
          </button>
        </EstadoConteudo>

        <EstadoConteudo
          v-else-if="!itens.length"
          tipo="vazio"
          titulo="Seu carrinho está vazio"
          descricao="Encontre peças especiais e adicione seus produtos favoritos."
        >
          <button
            class="botao primario"
            type="button"
            @click="continuarComprando"
          >
            Ver produtos
          </button>
        </EstadoConteudo>

        <template v-else>
          <div class="lista-carrinho">
            <article
              v-for="item in itens"
              :key="item.id"
              class="item-carrinho"
              :class="{ indisponivel: !item.disponivel }"
            >
              <div class="linha-produto">
                <div
                  class="imagem-produto"
                  :class="`tema-${item.tema}`"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24">
                    <path
                      d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"
                    ></path>
                    <path d="M3 6h18"></path>
                  </svg>
                </div>
                <div class="dados-produto">
                  <div v-if="!item.disponivel" class="badge-indisponivel">
                    ! Produto indisponível
                  </div>
                  <h3>{{ item.nome }}</h3>
                  <p>
                    {{ item.categoria }} · Tam. {{ item.tamanho }} ·
                    {{ item.cor }}
                  </p>
                  <small>Preço unitário: {{ formatarMoeda(item.preco) }}</small>
                </div>
              </div>

              <div
                v-if="item.disponivel && item.estoque === 1"
                class="ultima-unidade"
              >
                <span aria-hidden="true">!</span> Última unidade disponível
              </div>

              <div class="acoes-item">
                <div
                  class="quantidade"
                  :class="{ desabilitada: !item.disponivel }"
                >
                  <button
                    type="button"
                    :disabled="!item.disponivel || item.quantidade <= 1"
                    :aria-label="`Diminuir quantidade de ${item.nome}`"
                    @click="alterarQuantidade(item.id, -1)"
                  >
                    −
                  </button>
                  <span>{{ item.quantidade }}</span>
                  <button
                    type="button"
                    :disabled="
                      !item.disponivel || item.quantidade >= item.estoque
                    "
                    :aria-label="`Aumentar quantidade de ${item.nome}`"
                    @click="alterarQuantidade(item.id, 1)"
                  >
                    +
                  </button>
                </div>
                <div class="preco-remover">
                  <strong :class="{ riscado: !item.disponivel }">{{
                    formatarMoeda(item.preco * item.quantidade)
                  }}</strong>
                  <button type="button" @click="removerItem(item.id)">
                    Remover
                  </button>
                </div>
              </div>
            </article>

            <div v-if="itemRemovido" class="aviso-remocao" role="status">
              <span>Produto removido do carrinho.</span>
              <button type="button" @click="desfazerRemocao">Desfazer</button>
            </div>
          </div>

          <footer class="resumo-carrinho">
            <div class="linhas-resumo">
              <div>
                <span>Subtotal</span
                ><strong>{{ formatarMoeda(subtotal) }}</strong>
              </div>
              <div v-if="desconto">
                <span>Desconto</span
                ><strong class="desconto"
                  >− {{ formatarMoeda(desconto) }}</strong
                >
              </div>
              <div><span>Frete</span><span>Calculado no checkout</span></div>
              <div class="total">
                <strong>Total estimado</strong
                ><strong>{{ formatarMoeda(total) }}</strong>
              </div>
            </div>
            <p>
              O valor final e o frete serão confirmados antes da conclusão do
              pedido.
            </p>
            <div
              v-if="temIndisponivel"
              class="alerta-indisponivel"
              role="alert"
            >
              <span aria-hidden="true">!</span> Remova os produtos indisponíveis
              para continuar.
            </div>
            <button
              class="botao finalizar"
              type="button"
              :disabled="temIndisponivel"
              @click="finalizarCompra"
            >
              Finalizar compra
            </button>
            <button class="continuar" type="button" @click="continuarComprando">
              Continuar comprando
            </button>
          </footer>
        </template>
      </aside>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import { useCartStore, type ItemCarrinho } from "@/stores/cart";
import EstadoConteudo from "@/components/EstadoConteudo.vue";

interface ItemRemovido {
  item: ItemCarrinho;
  indice: number;
}

const props = defineProps<{
  aberto: boolean;
}>();
const router = useRouter();
const cartStore = useCartStore();
const { itens, totalItens, subtotal, desconto, total, temIndisponivel } =
  storeToRefs(cartStore);

const emit = defineEmits(["fechar"]);
const painel = ref<HTMLElement | null>(null);
const carregando = ref(false);
const erroCarregamento = ref(false);
const itemRemovido = ref<ItemRemovido | null>(null);
const focoAnterior = ref<HTMLElement | null>(null);
let temporizadorRemocao: number | undefined;
let overflowAnterior = "";

watch(
  () => props.aberto,
  async (aberto) => {
    if (aberto) {
      focoAnterior.value = document.activeElement as HTMLElement | null;
      overflowAnterior = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      await nextTick();
      painel.value?.focus();
    } else {
      document.body.style.overflow = overflowAnterior;
      focoAnterior.value?.focus();
    }
  }
);

function fechar(): void {
  emit("fechar");
}

function continuarComprando(): void {
  fechar();
}

function finalizarCompra(): void {
  if (temIndisponivel.value || !itens.value.length) return;
  fechar();
  router.push({ name: "checkout" });
}

async function alterarQuantidade(id: number, alteracao: number): Promise<void> {
  try { await cartStore.alterarQuantidade(id, alteracao); } catch { erroCarregamento.value = true; }
}

async function removerItem(id: number): Promise<void> {
  if (temporizadorRemocao) window.clearTimeout(temporizadorRemocao);
  try { itemRemovido.value = await cartStore.removerItem(id); } catch { erroCarregamento.value = true; return; }
  if (!itemRemovido.value) return;
  temporizadorRemocao = window.setTimeout(() => {
    itemRemovido.value = null;
  }, 5000);
}

async function desfazerRemocao(): Promise<void> {
  if (!itemRemovido.value) return;
  await cartStore.restaurarItem(itemRemovido.value.item);
  itemRemovido.value = null;
  if (temporizadorRemocao) window.clearTimeout(temporizadorRemocao);
}

async function tentarNovamente(): Promise<void> {
  erroCarregamento.value = false;
  carregando.value = true;
  try { await cartStore.carregar(); } catch { erroCarregamento.value = true; } finally { carregando.value = false; }
}

function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

function aoPressionarTecla(evento: KeyboardEvent): void {
  if (props.aberto && evento.key === "Escape") fechar();
}

function manterFoco(evento: KeyboardEvent): void {
  if (evento.key !== "Tab" || !painel.value) return;
  const elementos = Array.from(
    painel.value.querySelectorAll<HTMLElement>(
      'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )
  );
  if (!elementos.length) return;
  const primeiro = elementos[0];
  const ultimo = elementos[elementos.length - 1];

  if (evento.shiftKey && document.activeElement === primeiro) {
    evento.preventDefault();
    ultimo.focus();
  } else if (!evento.shiftKey && document.activeElement === ultimo) {
    evento.preventDefault();
    primeiro.focus();
  }
}

onMounted(() => document.addEventListener("keydown", aoPressionarTecla));
onBeforeUnmount(() => {
  document.removeEventListener("keydown", aoPressionarTecla);
  document.body.style.overflow = overflowAnterior;
  if (temporizadorRemocao) window.clearTimeout(temporizadorRemocao);
});
</script>

<style scoped>
* {
  box-sizing: border-box;
}
.fundo-carrinho {
  position: fixed;
  z-index: 80;
  inset: 0;
  background: rgba(18, 28, 42, 0.5);
}
.painel-carrinho {
  --primaria: #212b3a;
  --texto: #121c2a;
  --secundaria: #585f6c;
  --borda: #c5c6cc;
  --suave: #eff4ff;
  --azul: #dee9fc;
  --erro: #ba1a1a;
  --sucesso: #15803d;
  position: fixed;
  z-index: 90;
  top: 0;
  right: 0;
  display: flex;
  width: 460px;
  max-width: 100%;
  height: 100vh;
  flex-direction: column;
  background: #fff;
  color: var(--texto);
  box-shadow: -12px 0 40px rgba(18, 28, 42, 0.18);
  font-family: Inter, Arial, sans-serif;
  text-align: left;
  outline: none;
}
.cabecalho-carrinho {
  display: flex;
  min-height: 68px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 24px;
  border-bottom: 1px solid var(--borda);
}
.titulo-carrinho {
  display: flex;
  align-items: center;
  gap: 10px;
}
.titulo-carrinho svg {
  width: 24px;
  height: 24px;
  fill: none;
  stroke: var(--primaria);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.8;
}
.titulo-carrinho h2 {
  margin: 0;
  font-size: 20px;
}
.titulo-carrinho > span {
  color: var(--secundaria);
  font-size: 14px;
}
.fechar-carrinho {
  display: grid;
  width: 38px;
  height: 38px;
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--secundaria);
  cursor: pointer;
  font-size: 28px;
}
.fechar-carrinho:hover {
  background: var(--suave);
  color: var(--texto);
}
.lista-carrinho {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  padding: 16px 24px;
  overflow-y: auto;
}
.item-carrinho {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border: 1px solid rgba(197, 198, 204, 0.75);
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(18, 28, 42, 0.04);
}
.item-carrinho.indisponivel {
  border-color: var(--erro);
  background: rgba(255, 218, 214, 0.3);
}
.linha-produto {
  display: flex;
  gap: 12px;
}
.imagem-produto {
  display: grid;
  width: 80px;
  height: 96px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 8px;
  color: #64748b;
}
.imagem-produto svg {
  width: 34px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.2;
}
.tema-1 {
  background: linear-gradient(145deg, #dbe4ec, #b9c8d8);
}
.tema-2 {
  background: linear-gradient(145deg, #f0ece3, #d9cfbd);
}
.tema-3 {
  background: linear-gradient(145deg, #e3e5e8, #bdc3ca);
}
.dados-produto {
  min-width: 0;
  flex: 1;
}
.dados-produto h3 {
  margin: 0;
  color: var(--texto);
  font-size: 15px;
  line-height: 1.35;
}
.dados-produto p {
  margin: 4px 0;
  color: var(--secundaria);
  font-size: 12px;
  line-height: 1.4;
}
.dados-produto small {
  color: #44474c;
  font-size: 12px;
}
.badge-indisponivel {
  display: inline-flex;
  margin-bottom: 6px;
  padding: 3px 7px;
  border-radius: 999px;
  background: #ffdad6;
  color: var(--erro);
  font-size: 11px;
  font-weight: 700;
}
.ultima-unidade {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 5px;
  padding: 4px 9px;
  border: 1px solid #f4d28b;
  border-radius: 999px;
  background: #fff8e8;
  color: #855b00;
  font-size: 11px;
  font-weight: 700;
}
.ultima-unidade span {
  display: grid;
  width: 14px;
  height: 14px;
  place-items: center;
  border: 1px solid currentColor;
  border-radius: 50%;
  font-size: 9px;
}
.acoes-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 9px;
  border-top: 1px solid rgba(197, 198, 204, 0.5);
}
.quantidade {
  display: flex;
  align-items: center;
  overflow: hidden;
  border: 1px solid var(--borda);
  border-radius: 8px;
}
.quantidade button {
  width: 32px;
  height: 30px;
  padding: 0;
  border: 0;
  background: #fff;
  color: var(--texto);
  cursor: pointer;
  font-size: 17px;
}
.quantidade button:hover:not(:disabled) {
  background: var(--suave);
}
.quantidade button:disabled {
  cursor: not-allowed;
  opacity: 0.35;
}
.quantidade span {
  display: grid;
  width: 32px;
  height: 30px;
  place-items: center;
  border-right: 1px solid var(--borda);
  border-left: 1px solid var(--borda);
  font-size: 13px;
  font-weight: 700;
}
.quantidade.desabilitada {
  opacity: 0.55;
}
.preco-remover {
  display: flex;
  align-items: center;
  gap: 10px;
}
.preco-remover strong {
  font-size: 15px;
}
.preco-remover strong.riscado {
  color: var(--secundaria);
  font-weight: 400;
  text-decoration: line-through;
}
.preco-remover button {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--secundaria);
  cursor: pointer;
  font-size: 12px;
  text-decoration: underline;
}
.preco-remover button:hover {
  color: var(--erro);
}
.aviso-remocao {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid rgba(197, 198, 204, 0.7);
  border-radius: 8px;
  background: var(--suave);
  color: #44474c;
  font-size: 13px;
}
.aviso-remocao button {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--primaria);
  cursor: pointer;
  font-weight: 700;
  text-decoration: underline;
}
.resumo-carrinho {
  flex: 0 0 auto;
  padding: 16px 24px;
  border-top: 1px solid var(--borda);
  background: #fff;
}
.linhas-resumo {
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 13px;
}
.linhas-resumo > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  color: var(--secundaria);
}
.linhas-resumo strong {
  color: var(--texto);
}
.linhas-resumo .desconto {
  color: var(--sucesso);
}
.linhas-resumo .total {
  margin-top: 2px;
  padding-top: 10px;
  border-top: 1px solid var(--borda);
  color: var(--texto);
  font-size: 16px;
}
.linhas-resumo .total strong:last-child {
  font-size: 20px;
}
.resumo-carrinho > p {
  margin: 8px 0 12px;
  color: var(--secundaria);
  font-size: 11px;
  line-height: 1.4;
}
.alerta-indisponivel {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding: 10px;
  border: 1px solid rgba(186, 26, 26, 0.35);
  border-radius: 8px;
  background: rgba(255, 218, 214, 0.4);
  color: var(--erro);
  font-size: 12px;
  font-weight: 600;
}
.alerta-indisponivel span {
  display: grid;
  width: 17px;
  height: 17px;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid currentColor;
  border-radius: 50%;
}
.botao {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 9px;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
}
.botao.primario {
  padding: 11px 20px;
  background: var(--primaria);
  color: #fff;
}
.botao.primario:hover {
  background: #374151;
}
.botao.finalizar {
  width: 100%;
  min-height: 46px;
  background: var(--primaria);
  color: #fff;
}
.botao.finalizar:hover:not(:disabled) {
  background: #374151;
}
.botao.finalizar:disabled {
  cursor: not-allowed;
  opacity: 0.42;
}
.continuar {
  width: 100%;
  padding: 9px;
  border: 0;
  background: transparent;
  color: var(--primaria);
  cursor: pointer;
  font-weight: 700;
}
.continuar:hover {
  text-decoration: underline;
}
.estado-central {
  display: flex;
  min-height: 0;
  flex: 1;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 48px 28px;
  text-align: center;
}
.icone-estado {
  display: grid;
  width: 80px;
  height: 80px;
  margin-bottom: 24px;
  place-items: center;
  border-radius: 50%;
  background: var(--suave);
  color: var(--primaria);
}
.icone-estado svg {
  width: 38px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
}
.icone-estado.erro {
  width: 64px;
  height: 64px;
  background: rgba(255, 218, 214, 0.6);
  color: var(--erro);
  font-size: 28px;
  font-weight: 800;
}
.estado-central h3 {
  margin: 0 0 8px;
  font-size: 20px;
}
.estado-central p {
  max-width: 330px;
  margin: 0 0 24px;
  color: var(--secundaria);
  line-height: 1.55;
}
.skeleton-lista {
  overflow: hidden;
}
.skeleton-card {
  display: grid;
  grid-template-columns: 80px 1fr;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--borda);
  border-radius: 10px;
}
.skeleton {
  display: block;
  border-radius: 6px;
  background: linear-gradient(90deg, #eff4ff 25%, #dee9fc 50%, #eff4ff 75%);
  background-size: 200% 100%;
  animation: pulso 1.2s infinite;
}
.imagem-skeleton {
  width: 80px;
  height: 96px;
}
.skeleton-card > div {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.linha-grande {
  width: 95%;
  height: 16px;
}
.linha-media {
  width: 70%;
  height: 13px;
}
.linha-curta {
  width: 45%;
  height: 13px;
}
@keyframes pulso {
  to {
    background-position: -200% 0;
  }
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.22s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.28s ease;
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}
.painel-carrinho button:focus-visible {
  outline: 2px solid var(--primaria);
  outline-offset: 2px;
}
</style>
