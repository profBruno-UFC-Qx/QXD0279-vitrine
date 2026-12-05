<template>
  <main class="pagina-acesso-negado">
    <section class="cartao" aria-labelledby="titulo-acesso-negado">
      <span class="icone" aria-hidden="true">!</span>
      <p class="categoria">ACESSO RESTRITO</p>
      <h1 id="titulo-acesso-negado">
        Você não tem permissão para acessar esta página
      </h1>
      <p class="descricao">
        Sua conta está autenticada como <strong>{{ rotuloPapel }}</strong
        >, mas esta área pertence a outro tipo de usuário.
      </p>
      <div class="aviso">
        <span aria-hidden="true">ⓘ</span>
        <p>
          Se você acredita que deveria ter acesso, entre com uma conta que
          possua a permissão necessária.
        </p>
      </div>
      <div class="acoes">
        <button type="button" @click="router.back()">
          Voltar à página anterior
        </button>
        <RouterLink :to="destinoPrincipal">Ir para minha área</RouterLink>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useSessionStore } from "@/stores/session";

const router = useRouter();
const sessionStore = useSessionStore();

const rotuloPapel = computed(
  () =>
    ({
      CLIENTE: "Cliente",
      VENDEDOR: "Vendedor",
      ADMINISTRADOR: "Administrador",
      VISITANTE: "Visitante",
    }[sessionStore.papel])
);

const destinoPrincipal = computed(() => {
  if (sessionStore.papel === "ADMINISTRADOR")
    return { name: "admin-dashboard" };
  if (sessionStore.papel === "VENDEDOR") return { name: "vendedor-pedidos" };
  return { name: "home" };
});
</script>

<style scoped>
* {
  box-sizing: border-box;
}
.pagina-acesso-negado {
  display: grid;
  min-height: calc(100vh - 64px);
  padding: 48px 24px;
  place-items: center;
  background: #f8f9ff;
  color: #121c2a;
  font-family: Inter, Arial, sans-serif;
  text-align: center;
}
.cartao {
  width: min(100%, 620px);
  padding: 48px;
  border: 1px solid #c5c6cc;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 12px 36px rgba(18, 28, 42, 0.08);
}
.icone {
  display: grid;
  width: 64px;
  height: 64px;
  margin: 0 auto 20px;
  place-items: center;
  border-radius: 50%;
  background: #ffdad6;
  color: #93000a;
  font-size: 30px;
  font-weight: 800;
}
.categoria {
  margin: 0 0 8px;
  color: #585f6c;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.12em;
}
.cartao h1 {
  max-width: 500px;
  margin: 0 auto;
  font-size: 30px;
  line-height: 1.25;
}
.descricao {
  max-width: 500px;
  margin: 16px auto 0;
  color: #585f6c;
  line-height: 1.6;
}
.aviso {
  display: flex;
  gap: 10px;
  margin: 28px 0;
  padding: 14px;
  border-radius: 9px;
  background: #eff4ff;
  color: #3d4757;
  text-align: left;
}
.aviso span {
  font-weight: 800;
}
.aviso p {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
}
.acoes {
  display: flex;
  justify-content: center;
  gap: 12px;
}
.acoes button,
.acoes a {
  min-height: 42px;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}
.acoes button {
  border: 1px solid #c5c6cc;
  background: #fff;
  color: #212b3a;
}
.acoes a {
  border: 1px solid #212b3a;
  background: #212b3a;
  color: #fff;
}
.acoes button:hover {
  background: #eff4ff;
}
.acoes a:hover {
  background: #374151;
}
@media (max-width: 560px) {
  .cartao {
    padding: 32px 20px;
  }
  .cartao h1 {
    font-size: 25px;
  }
  .acoes {
    flex-direction: column;
  }
  .acoes a,
  .acoes button {
    width: 100%;
  }
}
</style>
