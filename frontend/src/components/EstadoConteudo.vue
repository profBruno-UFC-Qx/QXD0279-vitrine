<template>
  <section
    class="estado-conteudo"
    :class="tipo"
    :aria-live="tipo === 'erro' ? 'assertive' : 'polite'"
  >
    <span class="icone" aria-hidden="true">{{ icone }}</span>
    <h2>{{ titulo }}</h2>
    <p>{{ descricao }}</p>
    <div v-if="$slots.default" class="acao"><slot /></div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  tipo: "vazio" | "erro" | "sucesso";
  titulo: string;
  descricao: string;
}>();
const icone = computed(
  () => ({ vazio: "◇", erro: "!", sucesso: "✓" }[props.tipo])
);
</script>

<style scoped>
.estado-conteudo {
  display: flex;
  min-height: 280px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 36px;
  color: #121c2a;
  font-family: Inter, Arial, sans-serif;
  text-align: center;
}
.icone {
  display: grid;
  width: 64px;
  height: 64px;
  place-items: center;
  border-radius: 50%;
  background: #eff4ff;
  color: #212b3a;
  font-size: 28px;
  font-weight: 800;
}
.erro .icone {
  background: #ffdad6;
  color: #93000a;
}
.sucesso .icone {
  background: #dcfce7;
  color: #166534;
}
.estado-conteudo h2 {
  margin: 18px 0 6px;
  font-size: 20px;
}
.estado-conteudo p {
  max-width: 380px;
  margin: 0;
  color: #585f6c;
  line-height: 1.5;
}
.acao {
  margin-top: 20px;
}
.acao :deep(button),
.acao :deep(a) {
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  justify-content: center;
  padding: 10px 18px;
  border: 1px solid #212b3a;
  border-radius: 8px;
  background: #212b3a;
  color: #fff;
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}
</style>
