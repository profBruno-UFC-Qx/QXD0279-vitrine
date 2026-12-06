<template>
  <main class="pagina-detalhes">
    <template v-if="pedido">
      <nav class="breadcrumb"><RouterLink :to="{ name: 'home' }">Início</RouterLink><span>/</span><RouterLink :to="{ name: 'meus-pedidos' }">Meus pedidos</RouterLink><span>/</span><strong>#{{ pedido.id }}</strong></nav>
      <header class="cabecalho">
        <div><RouterLink class="voltar" :to="{ name: 'meus-pedidos' }">← Voltar para meus pedidos</RouterLink><h1>Pedido #{{ pedido.id }}</h1><p>Realizado em {{ dataHora(pedido.data) }}</p></div>
        <span class="status" :class="classeStatus(statusAtual)">{{ rotulosStatus[statusAtual] }}</span>
      </header>

      <div v-if="statusAtual === 'CANCELADO'" class="alerta cancelado"><strong>Pedido cancelado</strong><span>{{ pedido.motivoCancelamento || 'Cancelamento solicitado pelo cliente.' }}</span></div>
      <div v-else-if="statusAtual === 'AGUARDANDO_PAGAMENTO'" class="alerta pagamento"><div><strong>Seu pedido está aguardando pagamento</strong><span>Conclua o pagamento PIX para iniciarmos a preparação.</span></div><button type="button">Pagar agora</button></div>

      <section v-if="statusAtual !== 'CANCELADO'" class="card acompanhamento">
        <div class="titulo"><div><h2>Acompanhamento</h2><p>{{ pedido.previsaoEntrega || 'A previsão será informada após o pagamento.' }}</p></div><span v-if="pedido.codigoRastreamento">{{ pedido.transportadora }}</span></div>
        <ol class="linha-tempo">
          <li v-for="(etapa, indice) in etapas" :key="etapa.titulo" :class="{ concluida: indice <= etapaAtual, atual: indice === etapaAtual }"><span>{{ indice < etapaAtual ? '✓' : indice + 1 }}</span><strong>{{ etapa.titulo }}</strong><small>{{ etapa.descricao }}</small></li>
        </ol>
        <div v-if="pedido.codigoRastreamento" class="rastreio"><div><small>Código de rastreamento</small><strong>{{ pedido.codigoRastreamento }}</strong></div><button type="button" @click="copiarCodigo">{{ copiado ? 'Código copiado!' : 'Copiar código' }}</button></div>
      </section>

      <div class="layout">
        <div class="principal">
          <section class="card itens"><h2>Itens do pedido</h2><article v-for="item in pedido.itens" :key="item.id"><div class="miniatura" :class="`tema-${item.tema}`">◇</div><div><strong>{{ item.nome }}</strong><span>{{ item.categoria }} · Tam. {{ item.tamanho }} · {{ item.cor }}</span><small>Quantidade: {{ item.quantidade }}</small></div><b>{{ moeda(item.precoUnitario * item.quantidade) }}</b></article></section>
          <section class="card endereco"><h2>Endereço de entrega</h2><p><strong>{{ pedido.cliente }}</strong><template v-for="linha in linhasEndereco" :key="linha"><br>{{ linha }}</template></p></section>
        </div>
        <aside class="lateral">
          <section class="card resumo"><h2>Resumo do pagamento</h2><dl><div><dt>Subtotal</dt><dd>{{ moeda(pedido.subtotal) }}</dd></div><div><dt>Frete</dt><dd>{{ moeda(pedido.frete) }}</dd></div><div><dt>Desconto</dt><dd class="verde">− {{ moeda(pedido.desconto) }}</dd></div><div class="total"><dt>Total</dt><dd>{{ moeda(pedido.total) }}</dd></div></dl><p><span>Forma de pagamento</span><strong>{{ pedido.formaPagamento }}</strong></p></section>
          <section class="card ajuda"><h2>Precisa de ajuda?</h2><p>Entre em contato informando o número do pedido.</p><button type="button">Falar com o suporte</button></section>
        </aside>
      </div>

      <footer class="acoes"><RouterLink class="botao secundario" :to="{ name: 'home' }">Comprar novamente</RouterLink><button v-if="podeCancelar" class="botao perigo" type="button" @click="modalCancelamento = true">Cancelar pedido</button></footer>
    </template>

    <section v-else class="nao-encontrado"><h1>Pedido não encontrado</h1><p>Não localizamos o pedido solicitado na sua conta.</p><RouterLink class="botao primario" :to="{ name: 'meus-pedidos' }">Voltar para meus pedidos</RouterLink></section>

    <div v-if="modalCancelamento" class="fundo-modal" @click.self="modalCancelamento = false"><section class="modal" role="dialog" aria-modal="true"><h2>Cancelar pedido?</h2><p>Essa ação não poderá ser desfeita. Se o pagamento já tiver sido aprovado, o estorno seguirá a forma de pagamento utilizada.</p><label>Motivo do cancelamento<select v-model="motivo"><option value="">Selecione um motivo</option><option>Desisti da compra</option><option>Dados de entrega incorretos</option><option>Escolhi o produto errado</option></select></label><div><button class="botao secundario" @click="modalCancelamento = false">Voltar</button><button class="botao perigo preenchido" :disabled="!motivo" @click="cancelarPedido">Confirmar cancelamento</button></div></section></div>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { buscarPedido, cancelarPedidoApi, pedidos, rotulosStatus, type StatusPedido } from '@/data/pedidos'

const route = useRoute()
const pedido = computed(() => pedidos.find(item => item.id === String(route.params.id)))
const statusAtual = ref<StatusPedido>(pedido.value?.status || 'PROCESSANDO')
const modalCancelamento = ref(false)
const motivo = ref('')
const copiado = ref(false)
const etapas = [
  { titulo: 'Pedido realizado', descricao: 'Recebemos sua compra' },
  { titulo: 'Pagamento confirmado', descricao: 'Pagamento aprovado' },
  { titulo: 'Em preparação', descricao: 'Separando os itens' },
  { titulo: 'Enviado', descricao: 'Pedido em transporte' },
  { titulo: 'Entregue', descricao: 'Entrega concluída' }
]
const linhasEndereco = computed(() => {
  if (!pedido.value?.endereco) return []
  const partes = pedido.value.endereco.split(',').map(parte => parte.trim()).filter(Boolean)
  if (partes.length < 4) return [pedido.value.endereco]
  const cep = partes.pop() ?? ''
  const cidadeEstado = partes.pop() ?? ''
  const bairro = partes.pop() ?? ''
  return [partes.join(', '), `${bairro} · ${cidadeEstado}`, cep]
})
const mapaEtapas: Record<StatusPedido, number> = { AGUARDANDO_PAGAMENTO: 0, PROCESSANDO: 2, ENVIADO: 3, ENTREGUE: 4, CANCELADO: 0 }
const etapaAtual = computed(() => mapaEtapas[statusAtual.value])
const podeCancelar = computed(() => ['AGUARDANDO_PAGAMENTO', 'PROCESSANDO'].includes(statusAtual.value))
watch(pedido, valor => { if (valor) statusAtual.value = valor.status })
onMounted(() => { void buscarPedido(String(route.params.id)).catch(() => undefined) })

function moeda(valor: number): string { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor) }
function dataHora(valor: string): string { return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(valor)) }
function classeStatus(valor: StatusPedido): string { return valor.toLowerCase().replace('_', '-') }
async function cancelarPedido(): Promise<void> { if (!pedido.value) return; await cancelarPedidoApi(pedido.value.id); statusAtual.value = 'CANCELADO'; modalCancelamento.value = false }
async function copiarCodigo(): Promise<void> {
  if (!pedido.value?.codigoRastreamento) return
  try { await navigator.clipboard.writeText(pedido.value.codigoRastreamento) } catch { /* navegador sem permissão */ }
  copiado.value = true
  window.setTimeout(() => { copiado.value = false }, 1800)
}
</script>

<style scoped>
*{box-sizing:border-box}.pagina-detalhes{--p:#212b3a;--t:#121c2a;--s:#585f6c;--b:#c5c6cc;--soft:#eff4ff;max-width:1180px;margin:auto;padding:36px 24px 80px;color:var(--t);font-family:Inter,Arial,sans-serif;text-align:left}.breadcrumb{display:flex;gap:7px;margin-bottom:18px;color:var(--s);font-size:14px}.breadcrumb a{color:inherit;text-decoration:none}.cabecalho{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:24px}.voltar{display:inline-block;margin-bottom:12px;color:var(--s);font-size:13px;text-decoration:none}.cabecalho h1{margin:0;font-size:30px}.cabecalho p{margin:5px 0 0;color:var(--s)}.status{padding:7px 12px;border-radius:999px;font-size:13px;font-weight:700}.enviado{background:#e0f2fe;color:#075985}.entregue{background:#dcfce7;color:#166534}.processando{background:#fef3c7;color:#92400e}.aguardando-pagamento{background:#f3e8ff;color:#6b21a8}.cancelado{background:#fee2e2;color:#991b1b}.card{padding:22px;border:1px solid var(--b);border-radius:12px;background:#fff;box-shadow:0 2px 8px rgba(18,28,42,.04)}.card h2{margin:0 0 17px;font-size:19px}.alerta{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:20px;padding:15px 18px;border-radius:9px}.alerta div,.alerta.cancelado{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.alerta span{font-size:13px}.alerta.cancelado{background:#fee2e2;color:#991b1b}.alerta.pagamento{background:#f3e8ff;color:#6b21a8}.alerta button{padding:8px 13px;border:0;border-radius:7px;background:#6b21a8;color:#fff;font-weight:700}.acompanhamento{margin-bottom:22px}.titulo{display:flex;justify-content:space-between}.titulo h2{margin-bottom:4px}.titulo p{margin:0;color:var(--s);font-size:13px}.titulo>span{color:var(--s);font-size:13px}.linha-tempo{display:flex;justify-content:space-between;margin:28px 0 10px;padding:0;list-style:none}.linha-tempo li{position:relative;display:flex;width:20%;align-items:center;flex-direction:column;text-align:center}.linha-tempo li:not(:last-child)::after{position:absolute;z-index:0;top:15px;left:60%;width:80%;height:2px;background:var(--b);content:''}.linha-tempo li span{z-index:1;display:grid;width:32px;height:32px;place-items:center;border:2px solid var(--b);border-radius:50%;background:#fff;color:var(--s);font-weight:700}.linha-tempo .concluida span{border-color:var(--p);background:var(--p);color:#fff}.linha-tempo .concluida:not(:last-child)::after{background:var(--p)}.linha-tempo strong{margin-top:8px;font-size:12px}.linha-tempo small{max-width:120px;margin-top:2px;color:var(--s);font-size:10px}.rastreio{display:flex;align-items:center;justify-content:space-between;margin-top:22px;padding:13px 16px;border-radius:8px;background:var(--soft)}.rastreio div{display:flex;flex-direction:column;gap:3px}.rastreio small{color:var(--s)}.rastreio button{border:0;background:none;color:var(--p);cursor:pointer;font-weight:700}.layout{display:grid;grid-template-columns:minmax(0,2fr) 350px;gap:22px}.principal,.lateral{display:flex;flex-direction:column;gap:22px}.itens article{display:grid;grid-template-columns:68px 1fr auto;gap:14px;align-items:center;padding:14px 0;border-top:1px solid #e5e7eb}.miniatura{display:grid;width:68px;height:78px;place-items:center;border-radius:8px;color:#64748b}.tema-1{background:#dbe4ec}.tema-2{background:#f0ece3}.tema-3{background:#e3e5e8}.itens article>div:nth-child(2){display:flex;flex-direction:column;gap:4px}.itens span,.itens small{color:var(--s);font-size:12px}.endereco p{margin:0;color:var(--s);line-height:1.7}.endereco strong{color:var(--t)}.resumo dl{display:flex;flex-direction:column;gap:10px;margin:0}.resumo dl div{display:flex;justify-content:space-between;color:var(--s);font-size:13px}.resumo dd{margin:0}.resumo .verde{color:#15803d}.resumo .total{margin-top:4px;padding-top:13px;border-top:1px solid var(--b);color:var(--t);font-size:17px;font-weight:700}.resumo>p{display:flex;flex-direction:column;gap:4px;margin:18px 0 0;padding-top:14px;border-top:1px solid var(--b)}.resumo>p span{color:var(--s);font-size:11px}.ajuda p{color:var(--s);font-size:13px}.ajuda button{padding:9px 13px;border:1px solid var(--b);border-radius:7px;background:#fff;color:var(--p);font-weight:700}.acoes{display:flex;justify-content:flex-end;gap:10px;margin-top:24px}.botao{padding:10px 16px;border-radius:8px;cursor:pointer;font-weight:700;text-decoration:none}.primario{background:var(--p);color:#fff}.secundario{border:1px solid var(--b);background:#fff;color:var(--p)}.perigo{border:1px solid #ba1a1a;background:#fff;color:#ba1a1a}.perigo.preenchido{background:#ba1a1a;color:#fff}.perigo:disabled{opacity:.45}.nao-encontrado{margin:80px auto;max-width:600px;text-align:center}.fundo-modal{position:fixed;z-index:100;inset:0;display:grid;place-items:center;padding:20px;background:rgba(18,28,42,.55)}.modal{width:100%;max-width:470px;padding:25px;border-radius:12px;background:#fff}.modal h2{margin:0}.modal p{color:var(--s);line-height:1.5}.modal label{display:flex;flex-direction:column;gap:7px;font-size:13px;font-weight:700}.modal select{height:42px;padding:8px;border:1px solid var(--b);border-radius:7px;background:#fff}.modal>div{display:flex;justify-content:flex-end;gap:10px;margin-top:22px}@media(max-width:850px){.layout{grid-template-columns:1fr}.linha-tempo small{display:none}.cabecalho{align-items:flex-start;gap:15px;flex-direction:column}}
</style>
