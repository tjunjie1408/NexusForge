<template>
  <div class="landing-page">
    <!-- ====== HERO SECTION ====== -->
    <section class="relative min-h-[92vh] flex items-center justify-center overflow-hidden">
      <!-- Animated grid background -->
      <div class="absolute inset-0">
        <div class="absolute inset-0 bg-grid-pattern bg-grid opacity-40"></div>
        <!-- Radial glow center -->
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full"
             style="background: radial-gradient(circle, rgba(0,255,136,0.06) 0%, transparent 70%);"></div>
        <!-- Floating orbs -->
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
        <div class="orb orb-3"></div>
      </div>

      <!-- Scan line overlay -->
      <div class="scan-overlay"></div>

      <!-- Hero Content -->
      <div class="relative z-10 text-center max-w-4xl mx-auto px-6">
        <!-- Status Badge -->
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8 animate-fade-in"
             style="background: rgba(0,255,136,0.06); border: 1px solid rgba(0,255,136,0.15);">
          <div class="w-1.5 h-1.5 rounded-full bg-neon-green animate-glow-pulse"></div>
          <span class="text-xs font-mono uppercase tracking-[0.2em] text-neon-green/70">
            Tactical Simulation Platform v1.0
          </span>
        </div>

        <!-- Title -->
        <h1 class="font-heading font-bold text-6xl md:text-8xl tracking-tight mb-6 animate-slide-up">
          <span class="text-gray-100">NEXUS</span><span class="text-neon-green text-glow-green">FORGE</span>
        </h1>

        <!-- Subtitle -->
        <p class="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-4 animate-slide-up font-light leading-relaxed"
           style="animation-delay: 0.1s;">
          A next-generation build order simulator and tactical sandbox 
          for <span class="text-gray-200 font-medium">StarCraft II</span> players, casters, and analysts.
        </p>
        <p class="text-sm text-nexus-400 font-mono mb-10 animate-slide-up" style="animation-delay: 0.15s;">
          Plan · Simulate · Dominate
        </p>

        <!-- CTA Buttons -->
        <div class="flex items-center justify-center gap-4 animate-slide-up" style="animation-delay: 0.2s;">
          <router-link to="/build-order" class="btn-neon text-base px-8 py-3" id="cta-build-order">
            <span class="flex items-center gap-2">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
              </svg>
              Build Order Planner
            </span>
          </router-link>
          <router-link to="/tactical-map" class="btn-neon-blue text-base px-8 py-3" id="cta-tactical-map">
            <span class="flex items-center gap-2">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
                <line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>
              </svg>
              Tactical Sandbox
            </span>
          </router-link>
        </div>

        <!-- Scroll indicator -->
        <div class="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-fade-in"
             style="animation-delay: 0.6s;">
          <span class="text-[10px] font-mono uppercase tracking-[0.3em] text-nexus-400">Scroll to explore</span>
          <div class="w-5 h-8 rounded-full border border-nexus-500 flex items-start justify-center p-1">
            <div class="w-1 h-2 rounded-full bg-neon-green/60 animate-bounce"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- ====== FEATURES SECTION ====== -->
    <section class="relative py-24 px-6">
      <div class="max-w-6xl mx-auto">
        <!-- Section Header -->
        <div class="text-center mb-16">
          <div class="data-label text-neon-green/50 mb-3">Core Systems</div>
          <h2 class="font-heading font-bold text-4xl text-gray-100 mb-4">Forge Your Strategy</h2>
          <p class="text-gray-400 max-w-xl mx-auto">
            Two powerful modules working in concert to give you total control over your tactical planning.
          </p>
        </div>

        <!-- Feature Cards -->
        <div class="grid md:grid-cols-2 gap-6">
          <!-- Build Order Card -->
          <div class="feature-card group" id="feature-build-order">
            <div class="feature-card-inner">
              <div class="flex items-start gap-4 mb-6">
                <div class="w-12 h-12 rounded-lg bg-neon-green/10 border border-neon-green/20 
                            flex items-center justify-center flex-shrink-0
                            group-hover:border-neon-green/50 group-hover:shadow-neon-green transition-all duration-300">
                  <svg class="w-6 h-6 text-neon-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M3 3v18h18"/><path d="M7 16l4-8 4 4 4-12"/>
                  </svg>
                </div>
                <div>
                  <h3 class="font-heading font-bold text-xl text-gray-100 mb-1">Build Order Simulator</h3>
                  <div class="badge-minerals text-[9px]">Economy Engine</div>
                </div>
              </div>
              <p class="text-gray-400 text-sm leading-relaxed mb-6">
                Drag units onto a visual timeline and watch your economy evolve in real-time. 
                The discrete-event simulation engine calculates mineral income, gas harvesting, 
                and supply usage second-by-second — flagging tech requirement failures instantly.
              </p>
              <div class="flex flex-wrap gap-2">
                <span class="tag">Timeline Drag & Drop</span>
                <span class="tag">Real-time ECharts</span>
                <span class="tag">Tech Tree Validation</span>
                <span class="tag">Larva Mechanics</span>
              </div>
            </div>
          </div>

          <!-- Tactical Map Card -->
          <div class="feature-card group" id="feature-tactical-map">
            <div class="feature-card-inner">
              <div class="flex items-start gap-4 mb-6">
                <div class="w-12 h-12 rounded-lg bg-neon-blue/10 border border-neon-blue/20 
                            flex items-center justify-center flex-shrink-0
                            group-hover:border-neon-blue/50 group-hover:shadow-neon-blue transition-all duration-300">
                  <svg class="w-6 h-6 text-neon-blue" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="2" y="2" width="20" height="20" rx="2"/>
                    <circle cx="8" cy="8" r="2"/><circle cx="16" cy="16" r="2"/>
                    <path d="M10 8l4 8" stroke-dasharray="2 2"/>
                  </svg>
                </div>
                <div>
                  <h3 class="font-heading font-bold text-xl text-gray-100 mb-1">Tactical Sandbox</h3>
                  <div class="badge-gas text-[9px]">2D War Room</div>
                </div>
              </div>
              <p class="text-gray-400 text-sm leading-relaxed mb-6">
                Load competition maps and place unit tokens with precision. 
                Draw flanking routes, drop paths, and engagement zones using Bézier curves. 
                Package your entire battle plan as a shareable JSON scenario.
              </p>
              <div class="flex flex-wrap gap-2">
                <span class="tag">Fabric.js Canvas</span>
                <span class="tag">Route Drawing</span>
                <span class="tag">Token Placement</span>
                <span class="tag">JSON Export</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Stats Row -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
          <div v-for="stat in stats" :key="stat.label" class="glass-card px-5 py-4 text-center">
            <div class="data-value text-2xl mb-1" :class="stat.color">{{ stat.value }}</div>
            <div class="data-label">{{ stat.label }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ====== HOW IT WORKS ====== -->
    <section class="relative py-24 px-6 border-t border-nexus-700/20">
      <div class="max-w-5xl mx-auto">
        <div class="text-center mb-16">
          <div class="data-label text-neon-green/50 mb-3">Workflow</div>
          <h2 class="font-heading font-bold text-4xl text-gray-100 mb-4">How It Works</h2>
        </div>

        <div class="relative">
          <!-- Vertical line -->
          <div class="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-neon-green/30 via-neon-blue/30 to-neon-purple/30 hidden md:block"></div>

          <div v-for="(step, index) in steps" :key="index" class="flex gap-6 mb-12 last:mb-0">
            <!-- Step Number -->
            <div class="flex-shrink-0 w-16 h-16 rounded-full border flex items-center justify-center font-heading font-bold text-lg"
                 :class="step.borderClass"
                 :style="{ background: step.bg }">
              <span :class="step.textClass">{{ String(index + 1).padStart(2, '0') }}</span>
            </div>
            <!-- Step Content -->
            <div class="flex-1 pt-3">
              <h3 class="font-heading font-semibold text-lg text-gray-100 mb-2">{{ step.title }}</h3>
              <p class="text-gray-400 text-sm leading-relaxed">{{ step.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ====== CTA FOOTER ====== -->
    <section class="relative py-20 px-6 border-t border-nexus-700/20">
      <div class="max-w-3xl mx-auto text-center">
        <h2 class="font-heading font-bold text-3xl text-gray-100 mb-4">Ready to Forge Your Nexus?</h2>
        <p class="text-gray-400 mb-8">Start planning your next build order or mapping your battle strategy.</p>
        <router-link to="/build-order" class="btn-neon text-base px-10 py-3.5">
          Launch Simulator →
        </router-link>
        <div class="mt-8 text-xs font-mono text-nexus-400">
          Built for the StarCraft II community. Zerg race data loaded.
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const stats = [
  { value: '17+', label: 'Zerg Units', color: 'text-zerg-primary' },
  { value: '16+', label: 'Buildings', color: 'text-neon-green' },
  { value: '14+', label: 'Upgrades', color: 'text-neon-blue' },
  { value: '∞', label: 'Strategies', color: 'text-neon-purple' },
]

const steps = [
  {
    title: 'Select Your Race & Map',
    description: 'Choose Zerg (more races coming soon) and optionally load a competition map for your tactical sandbox.',
    borderClass: 'border-neon-green/30',
    textClass: 'text-neon-green',
    bg: 'rgba(0,255,136,0.05)',
  },
  {
    title: 'Drag Units onto the Timeline',
    description: 'Drag buildings and units from the palette onto the timeline track. Place them at exact timestamps to match your intended build order.',
    borderClass: 'border-neon-blue/30',
    textClass: 'text-neon-blue',
    bg: 'rgba(0,212,255,0.05)',
  },
  {
    title: 'Watch the Economy Simulate',
    description: 'The engine runs second-by-second, calculating your mineral income, gas harvesting, and supply. ECharts renders the dynamic curves in real-time.',
    borderClass: 'border-neon-purple/30',
    textClass: 'text-neon-purple',
    bg: 'rgba(180,74,255,0.05)',
  },
  {
    title: 'Export & Share Your Strategy',
    description: 'Package your build order and tactical annotations into a single JSON file. Share it with teammates or the community for review.',
    borderClass: 'border-neon-orange/30',
    textClass: 'text-neon-orange',
    bg: 'rgba(255,138,0,0.05)',
  },
]
</script>

<style scoped>
/* Floating orbs */
.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  animation: float 20s ease-in-out infinite;
}
.orb-1 {
  width: 400px; height: 400px;
  background: rgba(0, 255, 136, 0.03);
  top: 10%; left: 10%;
  animation-delay: 0s;
}
.orb-2 {
  width: 300px; height: 300px;
  background: rgba(0, 212, 255, 0.03);
  top: 60%; right: 10%;
  animation-delay: -7s;
}
.orb-3 {
  width: 350px; height: 350px;
  background: rgba(180, 74, 255, 0.02);
  bottom: 20%; left: 40%;
  animation-delay: -14s;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(30px, -40px) scale(1.05); }
  50% { transform: translate(-20px, 20px) scale(0.95); }
  75% { transform: translate(40px, 30px) scale(1.02); }
}

/* Feature Cards */
.feature-card {
  @apply relative rounded-xl overflow-hidden;
  background: rgba(18, 18, 32, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.04);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent);
}
.feature-card:hover {
  border-color: rgba(0, 255, 136, 0.15);
  transform: translateY(-2px);
  box-shadow: 
    0 8px 30px rgba(0, 0, 0, 0.3),
    0 0 40px rgba(0, 255, 136, 0.04);
}
.feature-card-inner {
  @apply p-8;
}

/* Tags */
.tag {
  @apply px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider;
  color: rgba(200, 200, 216, 0.6);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
}
</style>
