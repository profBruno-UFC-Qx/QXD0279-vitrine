import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import { pinia } from "./stores";
import { useSessionStore } from "./stores/session";

async function iniciar(): Promise<void> {
  const app = createApp(App).use(pinia).use(router);
  await useSessionStore(pinia).restaurarSessao();
  app.mount("#app");
}

void iniciar();
