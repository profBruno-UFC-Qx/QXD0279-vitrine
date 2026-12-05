<template>
  <main class="pagina-vendedor">
    <VendedorNav />
    <header class="cabecalho"><div><span class="sobrelinha">Vendas</span><h1>Pedidos recebidos</h1><p>Acompanhe as vendas e mantenha os clientes informados sobre cada etapa.</p></div><button class="botao secundario" type="button" @click="exportar">{{ exportando ? 'Gerando arquivo...' : 'Exportar pedidos' }}</button></header>

    <section class="metricas">
      <article><span class="icone azul">▣</span><div><small>Pedidos no período</small><strong>{{ pedidosVendedor.length }}</strong><em>Últimos 30 dias</em></div></article>
      <article><span class="icone amarelo">◷</span><div><small>Precisam de ação</small><strong>{{ precisamAcao }}</strong><em>Pagamento aprovado ou preparando</em></div></article>
      <article><span class="icone verde">R$</span><div><small>Valor vendido</small><strong>{{ moeda(valorVendido) }}</strong><em>Pedidos não cancelados</em></div></article>
      <article><span class="icone vermelho">!</span><div><small>Cancelamentos</small><strong>{{ cancelados }}</strong><em>{{ taxaCancelamento }}% dos pedidos</em></div></article>
    </section>

    <section class="card filtros">
      <label class="busca"><span>Buscar</span><input v-model.trim="busca" type="search" placeholder="Pedido, cliente ou e-mail"></label>
      <label><span>Status</span><select v-model="status"><option value="TODOS">Todos os status</option><option v-for="(rotulo, valor) in rotulosStatusVenda" :key="valor" :value="valor">{{ rotulo }}</option></select></label>
      <label><span>Ordenar</span><select v-model="ordem"><option value="RECENTES">Mais recentes</option><option value="ANTIGOS">Mais antigos</option><option value="MAIOR_VALOR">Maior valor</option></select></label>
      <button type="button" @click="limpar">Limpar</button>
    </section>

    <section class="card tabela-card">
      <div class="topo-tabela"><div><h2>Todos os pedidos</h2><p>{{ filtrados.length }} pedidos encontrados</p></div><div class="legenda"><i></i> Atualizações feitas aqui aparecem nos detalhes do pedido</div></div>
      <div v-if="filtrados.length" class="tabela">
        <div class="linha cabecalho-tabela"><span>Pedido</span><span>Cliente</span><span>Itens</span><span>Total</span><span>Status</span><span>Data</span><span></span></div>
        <article v-for="pedido in filtrados" :key="pedido.id" class="linha">
          <div class="pedido-id"><strong>#{{ pedido.id }}</strong><small>{{ pedido.pagamento }}</small></div>
          <div class="cliente"><span>{{ iniciais(pedido.cliente) }}</span><div><strong>{{ pedido.cliente }}</strong><small>{{ pedido.email }}</small></div></div>
          <div class="itens"><div class="miniatura" :class="`tema-${pedido.itens[0].tema}`">◇</div><span>{{ quantidadeItens(pedido) }} {{ quantidadeItens(pedido) === 1 ? 'item' : 'itens' }}</span></div>
          <strong>{{ moeda(totalPedido(pedido)) }}</strong>
          <span class="status" :class="classeStatus(pedido.status)">{{ rotulosStatusVenda[pedido.status] }}</span>
          <time>{{ dataCurta(pedido.data) }}</time>
          <RouterLink class="acao" :to="{ name: 'vendedor-pedido-detalhes', params: { id: pedido.id } }">Ver pedido →</RouterLink>
        </article>
      </div>
      <div v-else class="vazio"><strong>Nenhum pedido encontrado</strong><p>Altere os filtros para consultar outros pedidos.</p><button @click="limpar">Limpar filtros</button></div>
    </section>

    <div v-if="mensagem" class="toast" role="status">✓ {{ mensagem }}</div>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import VendedorNav from '@/components/VendedorNav.vue'
import { pedidosVendedor, rotulosStatusVenda, totalPedido, type PedidoVendedor, type StatusPedidoVendedor } from '@/data/vendedor'

const busca = ref('')
const status = ref<StatusPedidoVendedor | 'TODOS'>('TODOS')
const ordem = ref<'RECENTES' | 'ANTIGOS' | 'MAIOR_VALOR'>('RECENTES')
const exportando = ref(false)
const mensagem = ref('')
const filtrados = computed(() => pedidosVendedor.filter(pedido => {
  const termo = busca.value.toLowerCase()
  return (!termo || `${pedido.id} ${pedido.cliente} ${pedido.email}`.toLowerCase().includes(termo)) && (status.value === 'TODOS' || pedido.status === status.value)
}).slice().sort((a, b) => ordem.value === 'MAIOR_VALOR' ? totalPedido(b) - totalPedido(a) : ordem.value === 'ANTIGOS' ? +new Date(a.data) - +new Date(b.data) : +new Date(b.data) - +new Date(a.data)))
const precisamAcao = computed(() => pedidosVendedor.filter(p => ['PAGO', 'EM_PREPARACAO'].includes(p.status)).length)
const cancelados = computed(() => pedidosVendedor.filter(p => p.status === 'CANCELADO').length)
const taxaCancelamento = computed(() => Math.round(cancelados.value / pedidosVendedor.length * 100))
const valorVendido = computed(() => pedidosVendedor.filter(p => p.status !== 'CANCELADO').reduce((soma, pedido) => soma + totalPedido(pedido), 0))

function moeda(valor:number):string{return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(valor)}
function dataCurta(valor:string):string{return new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(valor))}
function iniciais(nome:string):string{return nome.split(' ').slice(0,2).map(parte=>parte[0]).join('')}
function quantidadeItens(pedido:PedidoVendedor):number{return pedido.itens.reduce((soma,item)=>soma+item.quantidade,0)}
function classeStatus(valor:StatusPedidoVendedor):string{return valor.toLowerCase().replace('_','-')}
function limpar():void{busca.value='';status.value='TODOS';ordem.value='RECENTES'}
function exportar():void{exportando.value=true;window.setTimeout(()=>{exportando.value=false;mensagem.value='Relatório de pedidos preparado com sucesso.';window.setTimeout(()=>mensagem.value='',2500)},700)}
</script>

<style scoped>
*{box-sizing:border-box}.pagina-vendedor{--p:#212b3a;--t:#121c2a;--s:#585f6c;--b:#c5c6cc;--soft:#eff4ff;max-width:1240px;margin:auto;padding:28px 24px 80px;color:var(--t);font-family:Inter,Arial,sans-serif;text-align:left}.cabecalho{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:24px}.sobrelinha{color:#585f6c;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.08em}.cabecalho h1{margin:4px 0;font-size:32px}.cabecalho p{margin:0;color:var(--s)}.botao{padding:10px 16px;border-radius:8px;cursor:pointer;font-weight:700}.secundario{border:1px solid var(--b);background:#fff;color:var(--p)}.metricas{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px}.metricas article{display:flex;align-items:center;gap:13px;padding:17px;border:1px solid var(--b);border-radius:11px;background:#fff}.icone{display:grid;width:42px;height:42px;flex:0 0 auto;place-items:center;border-radius:9px;font-size:12px;font-weight:800}.azul{background:#e0f2fe;color:#075985}.amarelo{background:#fef3c7;color:#92400e}.verde{background:#dcfce7;color:#166534}.vermelho{background:#fee2e2;color:#991b1b}.metricas div{display:flex;min-width:0;flex-direction:column}.metricas small{color:var(--s);font-size:11px}.metricas strong{margin:2px 0;font-size:21px}.metricas em{overflow:hidden;color:var(--s);font-size:10px;font-style:normal;text-overflow:ellipsis;white-space:nowrap}.card{border:1px solid var(--b);border-radius:11px;background:#fff;box-shadow:0 2px 8px rgba(18,28,42,.04)}.filtros{display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:14px;align-items:end;margin-bottom:20px;padding:17px}.filtros label{display:flex;flex-direction:column;gap:5px}.filtros label span{color:var(--s);font-size:11px;font-weight:700}.filtros input,.filtros select{height:40px;padding:8px 10px;border:1px solid var(--b);border-radius:7px;background:#fff;font:inherit}.filtros button{height:40px;border:0;background:transparent;color:var(--p);cursor:pointer;font-weight:700}.tabela-card{overflow:hidden}.topo-tabela{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid #e5e7eb}.topo-tabela h2{margin:0;font-size:18px}.topo-tabela p{margin:3px 0 0;color:var(--s);font-size:12px}.legenda{display:flex;align-items:center;gap:6px;color:var(--s);font-size:11px}.legenda i{width:7px;height:7px;border-radius:50%;background:#15803d}.linha{display:grid;grid-template-columns:1.05fr 1.35fr .75fr .8fr 1fr .9fr .8fr;gap:12px;align-items:center;padding:14px 20px;border-bottom:1px solid #e5e7eb;font-size:12px}.cabecalho-tabela{padding-top:10px;padding-bottom:10px;background:#f8fafc;color:var(--s);font-size:10px;font-weight:800;text-transform:uppercase}.pedido-id,.cliente div{display:flex;min-width:0;flex-direction:column;gap:3px}.linha small{overflow:hidden;color:var(--s);font-size:10px;text-overflow:ellipsis;white-space:nowrap}.cliente{display:flex;min-width:0;align-items:center;gap:8px}.cliente>span{display:grid;width:31px;height:31px;flex:0 0 auto;place-items:center;border-radius:50%;background:var(--soft);font-size:10px;font-weight:800}.itens{display:flex;align-items:center;gap:7px}.miniatura{display:grid;width:30px;height:35px;place-items:center;border-radius:5px;background:#e5e7eb;color:#64748b}.tema-1,.tema-5{background:#dbe4ec}.tema-3,.tema-7{background:#e3e5e8}.tema-6,.tema-8{background:#e8e0d8}.status{width:max-content;padding:5px 8px;border-radius:999px;font-size:10px;font-weight:800}.novo{background:#e0f2fe;color:#075985}.pago{background:#ede9fe;color:#5b21b6}.em-preparacao{background:#fef3c7;color:#92400e}.enviado{background:#dbeafe;color:#1e40af}.entregue{background:#dcfce7;color:#166534}.cancelado{background:#fee2e2;color:#991b1b}.linha time{color:var(--s)}.acao{color:var(--p);font-weight:800;text-decoration:none}.vazio{padding:60px;text-align:center}.vazio p{color:var(--s)}.vazio button{border:0;background:none;color:var(--p);cursor:pointer;font-weight:800}.toast{position:fixed;right:24px;bottom:24px;padding:13px 17px;border-radius:8px;background:#166534;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.18);font-size:13px;font-weight:700}@media(max-width:1000px){.metricas{grid-template-columns:repeat(2,1fr)}.tabela{overflow-x:auto}.linha{min-width:1050px}.filtros{grid-template-columns:1fr 1fr}}@media(max-width:650px){.metricas{grid-template-columns:1fr}.cabecalho{align-items:flex-start;flex-direction:column}}
</style>
