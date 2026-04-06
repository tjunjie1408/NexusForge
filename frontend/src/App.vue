<template>
  <div class="app-root min-h-screen bg-nexus-950 text-gray-200 font-body">
    <!-- Ambient background effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
      <div class="absolute inset-0 bg-grid-pattern bg-grid opacity-100"></div>
      <div class="absolute inset-0 bg-radial-glow"></div>
    </div>

    <!-- Navigation -->
    <header class="fixed top-0 left-0 right-0 z-50 border-b border-nexus-700/40"
            style="backdrop-filter: blur(16px); background: rgba(5, 5, 8, 0.85);">
      <nav class="max-w-[1920px] mx-auto px-6 h-14 flex items-center justify-between">
        <!-- Logo -->
        <router-link to="/" class="flex items-center gap-3 group">
          <div class="w-8 h-8 rounded bg-neon-green/10 border border-neon-green/30 
                      flex items-center justify-center group-hover:border-neon-green/60 
                      group-hover:shadow-neon-green transition-all duration-300">
            <svg viewBox="0 0 24 24" class="w-5 h-5 text-neon-green" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <span class="font-heading font-bold text-lg tracking-wider text-gray-100 
                       group-hover:text-neon-green transition-colors duration-300">
            NEXUS<span class="text-neon-green">FORGE</span>
          </span>
        </router-link>

        <!-- Nav Links -->
        <div class="flex items-center gap-1">
          <router-link v-for="link in navLinks" :key="link.to" :to="link.to"
            class="nav-link px-4 py-2 rounded text-sm font-heading font-semibold uppercase tracking-wider
                   text-gray-400 hover:text-neon-green transition-all duration-200 relative"
            active-class="nav-link-active">
            {{ link.label }}
          </router-link>
        </div>

        <!-- Status Area -->
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2 text-xs font-mono text-nexus-400">
            <div class="w-1.5 h-1.5 rounded-full bg-neon-green animate-glow-pulse"></div>
            <span>SYSTEM ONLINE</span>
          </div>
        </div>
      </nav>
    </header>

    <!-- Main Content -->
    <main class="relative z-10 pt-14">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
const navLinks = [
  { to: '/build-order', label: 'Build Order' },
  { to: '/tactical-map', label: 'Tactical Map' },
  { to: '/library', label: 'Library' },
]
</script>

<style scoped>
.nav-link::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 1px;
  background: #00ff88;
  transition: width 0.3s ease;
  box-shadow: 0 0 8px rgba(0, 255, 136, 0.3);
}
.nav-link:hover::after,
.nav-link-active::after {
  width: 60%;
}
.nav-link-active {
  color: #00ff88 !important;
}

/* Page transitions */
.page-enter-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.page-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
