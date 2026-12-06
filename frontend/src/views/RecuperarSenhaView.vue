<template>
  <main class="pagina-recuperacao">
    <section class="cartao">
      <RouterLink class="marca" :to="{ name: 'home' }">Vitrine</RouterLink>
      <template v-if="!enviado">
        <h1>Recuperar senha</h1>
        <p>
          Informe o e-mail da sua conta para receber as instruções de
          recuperação.
        </p>
        <form novalidate @submit.prevent="enviar">
          <label for="email-recuperacao">E-mail</label>
          <input
            id="email-recuperacao"
            v-model.trim="email"
            type="email"
            autocomplete="email"
            :aria-invalid="Boolean(erro)"
            placeholder="seuemail@exemplo.com"
          />
          <small v-if="erro" role="alert">{{ erro }}</small>
          <button type="submit" :disabled="enviando">
            {{ enviando ? "Enviando..." : "Enviar instruções" }}
          </button>
        </form>
      </template>
      <template v-else>
        <span class="sucesso" aria-hidden="true">✓</span>
        <h1>Confira seu e-mail</h1>
        <p>
          Se existir uma conta vinculada a <strong>{{ email }}</strong
          >, as instruções serão enviadas.
        </p>
      </template>
      <RouterLink class="voltar" :to="{ name: 'login' }"
        >Voltar para o login</RouterLink
      >
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";

const email = ref("");
const tentouEnviar = ref(false);
const enviando = ref(false);
const enviado = ref(false);
const erro = computed(() =>
  tentouEnviar.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)
    ? "Informe um endereço de e-mail válido."
    : ""
);

function enviar(): void {
  tentouEnviar.value = true;
  if (erro.value) return;
  enviando.value = true;
  window.setTimeout(() => {
    enviando.value = false;
    enviado.value = true;
  }, 600);
}
</script>

<style scoped>
.pagina-recuperacao {
  display: grid;
  min-height: 100vh;
  padding: 24px;
  place-items: center;
  background: #f8f9ff;
  color: #121c2a;
  font-family: Inter, Arial, sans-serif;
  text-align: left;
}
.cartao {
  width: min(100%, 460px);
  padding: 40px;
  border: 1px solid #c5c6cc;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 12px 32px rgba(18, 28, 42, 0.08);
}
.marca {
  color: #212b3a;
  font-size: 22px;
  font-weight: 800;
  text-decoration: none;
}
.cartao h1 {
  margin: 28px 0 8px;
  font-size: 30px;
}
.cartao > p {
  margin: 0 0 24px;
  color: #585f6c;
  line-height: 1.6;
}
.cartao form {
  display: flex;
  flex-direction: column;
}
.cartao label {
  margin-bottom: 5px;
  font-size: 12px;
  font-weight: 700;
}
.cartao input {
  height: 44px;
  padding: 10px 12px;
  border: 1px solid #c5c6cc;
  border-radius: 8px;
  font: inherit;
}
.cartao input[aria-invalid="true"] {
  border-color: #ba1a1a;
}
.cartao small {
  margin-top: 5px;
  color: #ba1a1a;
}
.cartao button {
  height: 44px;
  margin-top: 20px;
  border: 0;
  border-radius: 8px;
  background: #212b3a;
  color: #fff;
  cursor: pointer;
  font-weight: 800;
}
.cartao button:disabled {
  cursor: wait;
  opacity: 0.65;
}
.voltar {
  display: block;
  margin-top: 24px;
  color: #374151;
  font-size: 14px;
  font-weight: 700;
  text-align: center;
}
.sucesso {
  display: grid;
  width: 52px;
  height: 52px;
  margin-top: 28px;
  place-items: center;
  border-radius: 50%;
  background: #dcfce7;
  color: #166534;
  font-size: 24px;
  font-weight: 800;
}
</style>
