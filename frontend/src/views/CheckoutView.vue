<template>
  <main class="pagina-checkout">
    <nav class="breadcrumb" aria-label="Navegação estrutural">
      <RouterLink :to="{ name: 'home' }">Início</RouterLink><span>/</span><span>Carrinho</span><span>/</span><strong>Finalizar compra</strong>
    </nav>

    <section v-if="pedidoConcluido" class="confirmacao-pedido">
      <span class="icone-sucesso" aria-hidden="true">✓</span>
      <h1>Pedido realizado com sucesso!</h1>
      <p>Recebemos seu pedido e enviaremos as atualizações para seu e-mail.</p>
      <strong>Pedido #{{ numeroPedido }}</strong>
      <div>
        <button class="botao primario" type="button" @click="acompanharPedido">Acompanhar pedido</button>
        <RouterLink class="botao secundario" :to="{ name: 'home' }">Continuar comprando</RouterLink>
      </div>
    </section>

    <template v-else>
      <header class="cabecalho-pagina">
        <h1>Finalizar compra</h1>
        <p>Confirme seus dados para concluir o pedido.</p>
      </header>

      <ol class="etapas-checkout" aria-label="Etapas da compra">
        <li class="concluida"><span>✓</span><strong>Carrinho</strong></li>
        <li class="atual"><span>2</span><strong>Entrega</strong></li>
        <li><span>3</span><strong>Revisão</strong></li>
        <li><span>4</span><strong>Confirmação</strong></li>
      </ol>

      <div v-if="erroGeral" class="alerta-erro" role="alert">{{ erroGeral }}</div>

      <div class="layout-checkout">
        <form id="checkout-form" class="coluna-formulario" novalidate @submit.prevent="confirmarPedido">
          <section class="card">
            <div class="titulo-card"><div><span>1</span><h2>Dados do cliente</h2></div><RouterLink :to="{ name: 'perfil' }">Editar perfil</RouterLink></div>
            <dl class="dados-cliente">
              <div><dt>Nome completo</dt><dd>Mariana Costa</dd></div>
              <div><dt>E-mail</dt><dd>mariana.costa@exemplo.com</dd></div>
            </dl>
          </section>

          <section class="card">
            <div class="titulo-card"><div><span>2</span><h2>Endereço de entrega</h2></div></div>
            <div class="grade-endereco">
              <div class="campo cep"><label for="cep">CEP *</label><div class="campo-com-botao"><input id="cep" v-model="endereco.cep" maxlength="9" placeholder="00000-000" @input="formatarCep"/><button type="button" @click="buscarCep">{{ buscandoCep ? 'Buscando...' : 'Buscar CEP' }}</button></div><small v-if="erroCampo('cep')">Informe um CEP válido.</small></div>
              <div class="campo rua"><label for="rua">Rua *</label><input id="rua" v-model.trim="endereco.rua" type="text"/></div>
              <div class="campo numero"><label for="numero">Número *</label><input id="numero" v-model.trim="endereco.numero" type="text"/></div>
              <div class="campo complemento"><label for="complemento">Complemento</label><input id="complemento" v-model.trim="endereco.complemento" type="text" placeholder="Apartamento, bloco..."/></div>
              <div class="campo bairro"><label for="bairro">Bairro *</label><input id="bairro" v-model.trim="endereco.bairro" type="text"/></div>
              <div class="campo cidade"><label for="cidade">Cidade *</label><input id="cidade" v-model.trim="endereco.cidade" type="text"/></div>
              <div class="campo estado"><label for="estado">Estado *</label><select id="estado" v-model="endereco.estado"><option value="">Selecione</option><option value="CE">CE</option><option value="SP">SP</option><option value="RJ">RJ</option><option value="MG">MG</option></select></div>
            </div>
            <p v-if="erroEndereco" class="erro-campo">Preencha todos os campos obrigatórios do endereço.</p>
            <label class="checkbox"><input v-model="salvarEndereco" type="checkbox"/> Salvar este endereço para compras futuras</label>
          </section>

          <section class="card">
            <div class="titulo-card"><div><span>3</span><h2>Forma de entrega</h2></div></div>
            <div class="opcoes-entrega">
              <label :class="{ selecionada: entrega === 'padrao' }"><input v-model="entrega" value="padrao" type="radio"/><div><strong>Entrega padrão</strong><span>5 a 8 dias úteis</span></div><b>R$ 14,90</b></label>
              <label :class="{ selecionada: entrega === 'expressa' }"><input v-model="entrega" value="expressa" type="radio"/><div><strong>Entrega expressa</strong><span>2 a 3 dias úteis</span></div><b>R$ 29,90</b></label>
            </div>
          </section>

          <section class="card">
            <div class="titulo-card"><div><span>4</span><h2>Forma de pagamento</h2></div></div>
            <div class="abas-pagamento">
              <label :class="{ selecionada: pagamento === 'pix' }"><input v-model="pagamento" value="pix" type="radio"/>PIX</label>
              <label :class="{ selecionada: pagamento === 'cartao' }"><input v-model="pagamento" value="cartao" type="radio"/>Cartão de crédito</label>
            </div>
            <div v-if="pagamento === 'pix'" class="info-pix"><strong>Pagamento rápido e seguro</strong><p>O código PIX será exibido após a confirmação do pedido. O pagamento deve ser feito em até 30 minutos.</p></div>
            <div v-else class="grade-cartao">
              <div class="campo nome-cartao"><label for="nome-cartao">Nome impresso no cartão *</label><input id="nome-cartao" v-model.trim="cartao.nome" autocomplete="cc-name"/></div>
              <div class="campo numero-cartao"><label for="numero-cartao">Número do cartão *</label><input id="numero-cartao" v-model="cartao.numero" autocomplete="cc-number" maxlength="19" placeholder="0000 0000 0000 0000" @input="formatarCartao"/></div>
              <div class="campo"><label for="validade">Validade *</label><input id="validade" v-model="cartao.validade" autocomplete="cc-exp" maxlength="5" placeholder="MM/AA"/></div>
              <div class="campo"><label for="cvv">CVV *</label><input id="cvv" v-model="cartao.cvv" autocomplete="cc-csc" maxlength="4" placeholder="000"/></div>
              <div class="campo parcelas"><label for="parcelas">Parcelas</label><select id="parcelas" v-model="cartao.parcelas"><option value="1">1x sem juros</option><option value="2">2x sem juros</option><option value="3">3x sem juros</option></select></div>
              <p v-if="erroCartao" class="erro-campo parcelas">Preencha corretamente os dados do cartão.</p>
            </div>
          </section>
        </form>

        <aside class="card resumo-pedido">
          <h2>Revisão do pedido</h2>
          <div class="produtos-resumo">
            <article v-for="item in itens" :key="item.id">
              <div class="miniatura" :class="`tema-${item.tema}`" aria-hidden="true">◇</div>
              <div><strong>{{ item.nome }}</strong><span>Quantidade: {{ item.quantidade }}</span></div>
              <b>{{ moeda(item.preco * item.quantidade) }}</b>
            </article>
          </div>
          <dl class="totais">
            <div><dt>Subtotal</dt><dd>{{ moeda(subtotal) }}</dd></div>
            <div><dt>Frete</dt><dd>{{ moeda(frete) }}</dd></div>
            <div><dt>Desconto</dt><dd class="desconto">− {{ moeda(desconto) }}</dd></div>
            <div class="total"><dt>Total</dt><dd>{{ moeda(total) }}</dd></div>
          </dl>
          <button class="botao primario confirmar" form="checkout-form" type="submit" :disabled="processando">
            {{ processando ? 'Processando pedido...' : 'Confirmar pedido' }}
          </button>
          <RouterLink class="voltar" :to="{ name: 'home' }">Voltar e continuar comprando</RouterLink>
          <p>Ao confirmar, você concorda com os Termos de uso e a Política de privacidade.</p>
        </aside>
      </div>
    </template>
  </main>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const formEnviado = ref(false)
const buscandoCep = ref(false)
const salvarEndereco = ref(false)
const entrega = ref<'padrao' | 'expressa'>('padrao')
const pagamento = ref<'pix' | 'cartao'>('pix')
const processando = ref(false)
const pedidoConcluido = ref(false)
const numeroPedido = ref('VT-2026-006')
const erroGeral = ref('')

const endereco = reactive({ cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '' })
const cartao = reactive({ nome: '', numero: '', validade: '', cvv: '', parcelas: '1' })
const itens = [
  { id: 1, nome: 'Jaqueta Jeans Vintage Oversized', quantidade: 1, preco: 189.90, tema: 1 },
  { id: 2, nome: 'Camisa de Linho Manga Longa', quantidade: 2, preco: 119.90, tema: 2 },
  { id: 3, nome: 'Calça Alfaiataria Reta', quantidade: 1, preco: 149.90, tema: 3 }
]

const subtotal = 579.60
const desconto = 20
const frete = computed(() => entrega.value === 'expressa' ? 29.90 : 14.90)
const total = computed(() => subtotal + frete.value - desconto)
const erroEndereco = computed(() => formEnviado.value && (!/^\d{5}-?\d{3}$/.test(endereco.cep) || !endereco.rua || !endereco.numero || !endereco.bairro || !endereco.cidade || !endereco.estado))
const erroCartao = computed(() => formEnviado.value && pagamento.value === 'cartao' && (!cartao.nome || cartao.numero.replace(/\D/g, '').length < 16 || !/^\d{2}\/\d{2}$/.test(cartao.validade) || cartao.cvv.length < 3))

function erroCampo(campo: string): boolean {
  return formEnviado.value && campo === 'cep' && !/^\d{5}-?\d{3}$/.test(endereco.cep)
}

function formatarCep(): void {
  const numeros = endereco.cep.replace(/\D/g, '').slice(0, 8)
  endereco.cep = numeros.length > 5 ? `${numeros.slice(0, 5)}-${numeros.slice(5)}` : numeros
}

function buscarCep(): void {
  if (!/^\d{5}-?\d{3}$/.test(endereco.cep)) { formEnviado.value = true; return }
  buscandoCep.value = true
  window.setTimeout(() => {
    Object.assign(endereco, { rua: 'Rua das Flores', bairro: 'Centro', cidade: 'Fortaleza', estado: 'CE' })
    buscandoCep.value = false
  }, 650)
}

function formatarCartao(): void {
  cartao.numero = cartao.numero.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
}

function confirmarPedido(): void {
  formEnviado.value = true
  erroGeral.value = ''
  if (erroEndereco.value || erroCartao.value) {
    erroGeral.value = 'Revise os campos obrigatórios antes de confirmar o pedido.'
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  processando.value = true
  window.setTimeout(() => { processando.value = false; pedidoConcluido.value = true; window.scrollTo({ top: 0, behavior: 'smooth' }) }, 900)
}

function acompanharPedido(): void { router.push({ name: 'detalhes-pedido', params: { id: numeroPedido.value } }) }
function moeda(valor: number): string { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor) }
</script>

<style scoped>
*{box-sizing:border-box}.pagina-checkout{--p:#212b3a;--ph:#374151;--t:#121c2a;--s:#585f6c;--b:#c5c6cc;--soft:#eff4ff;--blue:#dee9fc;--err:#ba1a1a;--ok:#15803d;width:100%;max-width:1180px;margin:0 auto;padding:36px 24px 80px;color:var(--t);font-family:Inter,Arial,sans-serif;text-align:left}.breadcrumb{display:flex;gap:7px;margin-bottom:18px;color:var(--s);font-size:14px}.breadcrumb a{color:inherit;text-decoration:none}.breadcrumb strong{color:var(--t)}.cabecalho-pagina h1{margin:0;font-size:32px}.cabecalho-pagina p{margin:5px 0 0;color:var(--s)}
.etapas-checkout{display:flex;align-items:flex-start;justify-content:space-between;margin:30px 0;padding:0;counter-reset:item;list-style:none}.etapas-checkout li{position:relative;display:flex;width:25%;align-items:center;flex-direction:column;gap:7px;color:var(--s);font-size:13px}.etapas-checkout li:not(:last-child)::after{position:absolute;z-index:-1;top:16px;left:60%;width:80%;height:2px;background:var(--b);content:''}.etapas-checkout li span{display:grid;width:34px;height:34px;place-items:center;border:2px solid var(--b);border-radius:50%;background:#fff;font-weight:700}.etapas-checkout li.atual,.etapas-checkout li.concluida{color:var(--p)}.etapas-checkout li.atual span,.etapas-checkout li.concluida span{border-color:var(--p);background:var(--p);color:#fff}.etapas-checkout li.concluida::after{background:var(--p)}
.layout-checkout{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:24px;align-items:start}.coluna-formulario{display:flex;flex-direction:column;gap:20px}.card{padding:24px;border:1px solid var(--b);border-radius:12px;background:#fff;box-shadow:0 2px 8px rgba(18,28,42,.04)}.titulo-card{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}.titulo-card>div{display:flex;align-items:center;gap:10px}.titulo-card h2{margin:0;font-size:20px}.titulo-card>div>span{display:grid;width:29px;height:29px;place-items:center;border-radius:50%;background:var(--soft);font-weight:700}.titulo-card a{color:var(--p);font-size:13px;font-weight:700}.dados-cliente{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:0}.dados-cliente dt{color:var(--s);font-size:12px;font-weight:700}.dados-cliente dd{margin:4px 0 0;font-weight:600}
.grade-endereco{display:grid;grid-template-columns:repeat(6,1fr);gap:16px}.campo{grid-column:span 2}.campo.cep{grid-column:span 2}.campo.rua{grid-column:span 4}.campo.numero{grid-column:span 2}.campo.complemento{grid-column:span 4}.campo.bairro{grid-column:span 2}.campo.cidade{grid-column:span 3}.campo.estado{grid-column:span 1}.campo label{display:block;margin-bottom:5px;color:var(--s);font-size:12px;font-weight:700}.campo input,.campo select{width:100%;height:42px;padding:9px 11px;border:1px solid var(--b);border-radius:8px;background:#fff;color:var(--t);font:inherit}.campo-com-botao{display:flex}.campo-com-botao input{border-radius:8px 0 0 8px}.campo-com-botao button{padding:0 12px;border:0;border-radius:0 8px 8px 0;background:var(--p);color:#fff;cursor:pointer;font-weight:700}.campo small,.erro-campo{display:block;margin-top:5px;color:var(--err);font-size:12px}.checkbox{display:flex;align-items:center;gap:8px;margin-top:17px;color:var(--s);font-size:13px}.checkbox input{accent-color:var(--p)}
.opcoes-entrega,.abas-pagamento{display:grid;grid-template-columns:1fr 1fr;gap:12px}.opcoes-entrega label{display:grid;grid-template-columns:auto 1fr auto;gap:10px;padding:14px;border:1px solid var(--b);border-radius:9px;cursor:pointer}.opcoes-entrega label.selecionada,.abas-pagamento label.selecionada{border-color:var(--p);background:var(--soft)}.opcoes-entrega input,.abas-pagamento input{accent-color:var(--p)}.opcoes-entrega div{display:flex;flex-direction:column;gap:3px}.opcoes-entrega span{color:var(--s);font-size:12px}.abas-pagamento label{display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;border:1px solid var(--b);border-radius:9px;cursor:pointer;font-weight:700}.info-pix{margin-top:16px;padding:16px;border-radius:9px;background:var(--soft)}.info-pix p{margin:5px 0 0;color:var(--s);font-size:13px;line-height:1.5}.grade-cartao{display:grid;grid-template-columns:repeat(2,1fr);gap:15px;margin-top:18px}.nome-cartao,.numero-cartao,.parcelas{grid-column:1/-1}
.resumo-pedido{position:sticky;top:20px}.resumo-pedido h2{margin:0 0 18px;font-size:20px}.produtos-resumo{display:flex;flex-direction:column;gap:13px}.produtos-resumo article{display:grid;grid-template-columns:48px 1fr auto;gap:10px;align-items:center}.miniatura{display:grid;width:48px;height:57px;place-items:center;border-radius:7px;color:#64748b}.tema-1{background:#dbe4ec}.tema-2{background:#f0ece3}.tema-3{background:#e3e5e8}.produtos-resumo article div:nth-child(2){display:flex;min-width:0;flex-direction:column;gap:3px}.produtos-resumo strong{font-size:12px}.produtos-resumo span{color:var(--s);font-size:11px}.produtos-resumo b{font-size:12px}.totais{display:flex;flex-direction:column;gap:9px;margin:20px 0;padding-top:16px;border-top:1px solid var(--b)}.totais div{display:flex;justify-content:space-between;color:var(--s);font-size:13px}.totais dd{margin:0}.totais .desconto{color:var(--ok)}.totais .total{margin-top:3px;padding-top:12px;border-top:1px solid var(--b);color:var(--t);font-size:18px;font-weight:700}.botao{display:inline-flex;align-items:center;justify-content:center;padding:11px 18px;border-radius:8px;font:inherit;font-weight:700;text-decoration:none}.botao.primario{border:1px solid var(--p);background:var(--p);color:#fff}.botao.primario:hover:not(:disabled){background:var(--ph)}.botao.secundario{border:1px solid var(--b);background:#fff;color:var(--t)}.confirmar{width:100%;cursor:pointer}.confirmar:disabled{cursor:not-allowed;opacity:.55}.voltar{display:block;margin-top:11px;color:var(--p);font-size:13px;font-weight:700;text-align:center}.resumo-pedido>p{margin:13px 0 0;color:var(--s);font-size:11px;line-height:1.5;text-align:center}.alerta-erro{margin:0 0 20px;padding:12px;border-radius:8px;background:#ffdad6;color:#93000a}.confirmacao-pedido{max-width:680px;margin:70px auto;padding:55px;border:1px solid var(--b);border-radius:12px;background:#fff;box-shadow:0 5px 25px rgba(18,28,42,.07);text-align:center}.icone-sucesso{display:grid;width:70px;height:70px;margin:0 auto 20px;place-items:center;border-radius:50%;background:#f0fdf4;color:var(--ok);font-size:32px}.confirmacao-pedido h1{margin:0}.confirmacao-pedido p{color:var(--s)}.confirmacao-pedido>strong{display:block;margin:22px 0;font-size:19px}.confirmacao-pedido>div{display:flex;justify-content:center;gap:12px}
</style>
