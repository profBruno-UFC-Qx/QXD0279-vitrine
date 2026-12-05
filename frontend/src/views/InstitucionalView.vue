<template>
  <main class="pagina-institucional">
    <nav>
      <RouterLink :to="{ name: 'home' }">Início</RouterLink><span>/</span
      ><strong>{{ conteudo.titulo }}</strong>
    </nav>
    <article>
      <p class="sobrelinha">VITRINE</p>
      <h1>{{ conteudo.titulo }}</h1>
      <p v-for="paragrafo in conteudo.paragrafos" :key="paragrafo">
        {{ paragrafo }}
      </p>
    </article>
  </main>
</template>

<script setup lang="ts">
import { computed } from "vue";

type TipoPagina = "sobre" | "contato" | "termos" | "privacidade";
const props = defineProps<{ tipo: TipoPagina }>();

const paginas: Record<TipoPagina, { titulo: string; paragrafos: string[] }> = {
  sobre: {
    titulo: "Sobre a Vitrine",
    paragrafos: [
      "A Vitrine é um marketplace acadêmico de moda circular criado para aproximar clientes e vendedores.",
      "O projeto demonstra uma aplicação SPA com áreas públicas e restritas para diferentes papéis de usuário.",
    ],
  },
  contato: {
    titulo: "Contato",
    paragrafos: [
      "Para dúvidas sobre este projeto acadêmico, utilize o repositório oficial da equipe no GitHub.",
      "Durante a fase de desenvolvimento, nenhum atendimento comercial real é realizado pela plataforma.",
    ],
  },
  termos: {
    titulo: "Termos de uso",
    paragrafos: [
      "Este ambiente é uma demonstração acadêmica. Produtos, pagamentos e usuários exibidos são fictícios.",
      "Ao utilizar a aplicação, o usuário concorda em fornecer apenas dados adequados para testes e demonstrações.",
    ],
  },
  privacidade: {
    titulo: "Política de privacidade",
    paragrafos: [
      "Durante a fase de protótipo, sessão e carrinho são armazenados localmente no navegador.",
      "Quando o backend for integrado, o tratamento de dados deverá seguir as regras de segurança e privacidade definidas para a aplicação.",
    ],
  },
};

const conteudo = computed(() => paginas[props.tipo]);
</script>

<style scoped>
.pagina-institucional {
  width: min(100% - 48px, 900px);
  margin: 0 auto;
  padding: 40px 0 90px;
  color: #121c2a;
  font-family: Inter, Arial, sans-serif;
  text-align: left;
}
.pagina-institucional nav {
  display: flex;
  gap: 7px;
  margin-bottom: 28px;
  color: #585f6c;
  font-size: 14px;
}
.pagina-institucional nav a {
  color: inherit;
  text-decoration: none;
}
.pagina-institucional article {
  padding: 40px;
  border: 1px solid #c5c6cc;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 4px 18px rgba(18, 28, 42, 0.05);
}
.sobrelinha {
  margin: 0;
  color: #585f6c !important;
  font-size: 11px !important;
  font-weight: 800;
  letter-spacing: 0.12em;
}
.pagina-institucional h1 {
  margin: 8px 0 24px;
  font-size: 34px;
}
.pagina-institucional article p {
  color: #44474c;
  font-size: 16px;
  line-height: 1.7;
}
@media (max-width: 560px) {
  .pagina-institucional article {
    padding: 26px;
  }
  .pagina-institucional h1 {
    font-size: 28px;
  }
}
</style>
