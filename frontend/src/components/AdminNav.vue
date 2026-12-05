<template>
  <section class="admin-nav">
    <div class="identidade"><span>AM</span><div><strong>Administração</strong><small>Vitrine</small></div></div>
    <nav aria-label="Navegação administrativa">
      <RouterLink :to="{name:'admin-dashboard'}">Visão geral</RouterLink>
      <RouterLink :to="{name:'admin-usuarios'}">Usuários</RouterLink>
      <RouterLink :to="{name:'admin-produtos'}">Produtos</RouterLink>
      <RouterLink :to="{name:'admin-categorias'}">Categorias</RouterLink>
      <RouterLink :to="{name:'admin-estoque'}">Estoque</RouterLink>
      <RouterLink :to="{name:'admin-pedidos'}">Pedidos</RouterLink>
    </nav>
    <RouterLink class="perfil" :to="{name:'perfil',query:{papel:'administrador'}}">Meu perfil</RouterLink>
  </section>
</template>

<style scoped>
*{box-sizing:border-box}.admin-nav{display:flex;align-items:center;gap:20px;margin-bottom:28px;padding:13px 16px;border:1px solid #c5c6cc;border-radius:12px;background:#fff;box-shadow:0 2px 8px rgba(18,28,42,.04)}.identidade{display:flex;align-items:center;gap:9px;flex:0 0 auto}.identidade>span{display:grid;width:38px;height:38px;place-items:center;border-radius:9px;background:#212b3a;color:#fff;font-size:11px;font-weight:800}.identidade div{display:flex;flex-direction:column}.identidade small{color:#585f6c;font-size:10px}.admin-nav nav{display:flex;align-items:center;gap:3px}.admin-nav a{padding:8px 10px;border-radius:7px;color:#585f6c;font-size:12px;font-weight:700;text-decoration:none;white-space:nowrap}.admin-nav nav a:hover,.admin-nav nav a.router-link-active{background:#eff4ff;color:#212b3a}.perfil{margin-left:auto;border:1px solid #c5c6cc}@media(max-width:1000px){.admin-nav{align-items:flex-start;flex-wrap:wrap}.admin-nav nav{order:3;width:100%;overflow-x:auto}.perfil{margin-left:auto}}
</style>
