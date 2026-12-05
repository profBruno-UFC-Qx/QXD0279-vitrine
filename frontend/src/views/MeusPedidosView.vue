<template>
  <main class="pagina-pedidos">
    <nav class="breadcrumb"><RouterLink :to="{ name: 'home' }">Início</RouterLink><span>/</span><strong>Meus pedidos</strong></nav>

    <header class="cabecalho">
      <div><h1>Meus pedidos</h1><p>Acompanhe suas compras e consulte pedidos anteriores.</p></div>
      <RouterLink class="botao primario" :to="{ name: 'home' }">Continuar comprando</RouterLink>
    </header>

    <section class="filtros" aria-label="Filtros dos pedidos">
      <label class="busca"><span>Buscar pedido</span><input v-model.trim="busca" type="search" placeholder="Ex.: VT-2026-001"></label>
      <label><span>Status</span><select v-model="status"><option value="TODOS">Todos os status</option><option v-for="(rotulo, valor) in rotulosStatus" :key="valor" :value="valor">{{ rotulo }}</option></select></label>
      <label><span>Período</span><select v-model="periodo"><option value="TODOS">Todo o período</option><option value="30">Últimos 30 dias</option><option value="90">Últimos 3 meses</option></select></label>
      <button class="limpar" type="button" @click="limparFiltros">Limpar filtros</button>
    </section>

    <section v-if="pedidosPaginados.length" class="lista" aria-label="Lista de pedidos">
      <article v-for="pedido in pedidosPaginados" :key="pedido.id" class="pedido">
        <header>
          <div><small>Número do pedido</small><strong>#{{ pedido.id }}</strong></div>
          <div><small>Realizado em</small><strong>{{ data(pedido.data) }}</strong></div>
          <div><small>Total</small><strong>{{ moeda(pedido.total) }}</strong></div>
          <span class="status" :class="classeStatus(pedido.status)">{{ rotulosStatus[pedido.status] }}</span>
        </header>
        <div class="conteudo">
          <div class="produtos">
            <div v-for="item in pedido.itens.slice(0, 3)" :key="item.id" class="miniatura" :class="`tema-${item.tema}`" :title="item.nome">◇</div>
            <div><strong>{{ resumoItens(pedido) }}</strong><span>{{ totalItens(pedido) }} {{ totalItens(pedido) === 1 ? 'item' : 'itens' }} · {{ pedido.formaPagamento }}</span></div>
          </div>
          <div class="entrega"><small>{{ pedido.status === 'ENTREGUE' ? 'Entrega' : 'Previsão de entrega' }}</small><strong>{{ pedido.previsaoEntrega || 'Disponível após o pagamento' }}</strong></div>
          <RouterLink class="botao secundario" :to="{ name: 'detalhes-pedido', params: { id: pedido.id } }">Ver detalhes</RouterLink>
        </div>
      </article>
    </section>

    <section v-else class="vazio"><span>⌕</span><h2>Nenhum pedido encontrado</h2><p>Tente alterar os filtros ou volte para conhecer os produtos da Vitrine.</p><button class="botao secundario" type="button" @click="limparFiltros">Limpar filtros</button></section>

    <footer v-if="totalPaginas > 1" class="paginacao">
      <button :disabled="pagina === 1" @click="pagina--">Anterior</button><span>Página {{ pagina }} de {{ totalPaginas }}</span><button :disabled="pagina === totalPaginas" @click="pagina++">Próxima</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { pedidos, rotulosStatus, type Pedido, type StatusPedido } from '@/data/pedidos'

const busca = ref('')
const status = ref<StatusPedido | 'TODOS'>('TODOS')
const periodo = ref<'TODOS' | '30' | '90'>('TODOS')
const pagina = ref(1)
const porPagina = 4

const filtrados = computed(() => pedidos.filter(pedido => {
  const correspondeBusca = pedido.id.toLowerCase().includes(busca.value.toLowerCase())
  const correspondeStatus = status.value === 'TODOS' || pedido.status === status.value
  if (periodo.value === 'TODOS') return correspondeBusca && correspondeStatus
  const limite = new Date('2026-12-04T23:59:59')
  limite.setDate(limite.getDate() - Number(periodo.value))
  return correspondeBusca && correspondeStatus && new Date(pedido.data) >= limite
}))
const totalPaginas = computed(() => Math.max(1, Math.ceil(filtrados.value.length / porPagina)))
const pedidosPaginados = computed(() => filtrados.value.slice((pagina.value - 1) * porPagina, pagina.value * porPagina))
watch([busca, status, periodo], () => { pagina.value = 1 })

function limparFiltros(): void { busca.value = ''; status.value = 'TODOS'; periodo.value = 'TODOS' }
function moeda(valor: number): string { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor) }
function data(valor: string): string { return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(valor)) }
function totalItens(pedido: Pedido): number { return pedido.itens.reduce((total, item) => total + item.quantidade, 0) }
function resumoItens(pedido: Pedido): string { return pedido.itens.length === 1 ? pedido.itens[0].nome : `${pedido.itens[0].nome} e mais ${pedido.itens.length - 1}` }
function classeStatus(valor: StatusPedido): string { return valor.toLowerCase().replace('_', '-') }
</script>

<style scoped>
*{box-sizing:border-box}.pagina-pedidos{--p:#212b3a;--t:#121c2a;--s:#585f6c;--b:#c5c6cc;--soft:#eff4ff;max-width:1180px;margin:auto;padding:36px 24px 80px;color:var(--t);font-family:Inter,Arial,sans-serif;text-align:left}.breadcrumb{display:flex;gap:7px;margin-bottom:18px;color:var(--s);font-size:14px}.breadcrumb a{color:inherit;text-decoration:none}.cabecalho{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:28px}.cabecalho h1{margin:0;font-size:32px}.cabecalho p{margin:6px 0 0;color:var(--s)}.botao{display:inline-flex;align-items:center;justify-content:center;padding:11px 17px;border-radius:8px;font-weight:700;text-decoration:none}.primario{background:var(--p);color:#fff}.secundario{border:1px solid var(--b);background:#fff;color:var(--p)}.filtros{display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:14px;align-items:end;margin-bottom:22px;padding:20px;border:1px solid var(--b);border-radius:12px;background:#fff}.filtros label{display:flex;flex-direction:column;gap:6px}.filtros label span{color:var(--s);font-size:12px;font-weight:700}.filtros input,.filtros select{height:42px;padding:8px 11px;border:1px solid var(--b);border-radius:8px;background:#fff;font:inherit}.limpar{height:42px;border:0;background:transparent;color:var(--p);cursor:pointer;font-weight:700}.lista{display:flex;flex-direction:column;gap:15px}.pedido{overflow:hidden;border:1px solid var(--b);border-radius:12px;background:#fff;box-shadow:0 2px 8px rgba(18,28,42,.04)}.pedido>header{display:grid;grid-template-columns:1.2fr 1fr 1fr auto;gap:20px;align-items:center;padding:16px 20px;border-bottom:1px solid #e5e7eb;background:#fafcff}.pedido header div{display:flex;flex-direction:column;gap:3px}.pedido small{color:var(--s);font-size:11px}.status{padding:6px 10px;border-radius:999px;font-size:12px;font-weight:700}.enviado{background:#e0f2fe;color:#075985}.entregue{background:#dcfce7;color:#166534}.processando{background:#fef3c7;color:#92400e}.aguardando-pagamento{background:#f3e8ff;color:#6b21a8}.cancelado{background:#fee2e2;color:#991b1b}.conteudo{display:grid;grid-template-columns:minmax(0,2fr) minmax(200px,1fr) auto;gap:22px;align-items:center;padding:18px 20px}.produtos{display:flex;align-items:center}.miniatura{display:grid;width:46px;height:54px;margin-right:-7px;place-items:center;border:3px solid #fff;border-radius:8px;color:#64748b}.tema-1{background:#dbe4ec}.tema-2{background:#f0ece3}.tema-3{background:#e3e5e8}.produtos>div:last-child{display:flex;min-width:0;flex-direction:column;gap:4px;margin-left:16px}.produtos span,.entrega small{color:var(--s);font-size:12px}.entrega{display:flex;flex-direction:column;gap:4px}.entrega strong{font-size:13px}.vazio{padding:70px;border:1px solid var(--b);border-radius:12px;background:#fff;text-align:center}.vazio>span{font-size:40px}.vazio h2{margin:12px 0 5px}.vazio p{color:var(--s)}.paginacao{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:25px}.paginacao button{padding:8px 13px;border:1px solid var(--b);border-radius:7px;background:#fff;cursor:pointer}.paginacao button:disabled{cursor:not-allowed;opacity:.45}.paginacao span{color:var(--s);font-size:13px}@media(max-width:850px){.filtros{grid-template-columns:1fr 1fr}.busca{grid-column:1/-1}.pedido>header{grid-template-columns:1fr 1fr}.conteudo{grid-template-columns:1fr}.cabecalho{align-items:flex-start;gap:16px;flex-direction:column}}
</style>
