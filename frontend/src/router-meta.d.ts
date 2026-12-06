import "vue-router";
import type { PapelSessao } from "@/stores/session";

declare module "vue-router" {
  interface RouteMeta {
    layout?: "auth";
    requiresAuth?: boolean;
    papeis?: PapelSessao[];
  }
}
