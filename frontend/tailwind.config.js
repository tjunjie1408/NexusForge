/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core dark backgrounds
        'nexus': {
          950: '#050508',
          900: '#0a0a12',
          850: '#0e0e1a',
          800: '#121220',
          700: '#1a1a2e',
          600: '#252540',
          500: '#2f2f50',
          400: '#3d3d6b',
        },
        // Neon accent colors
        'neon': {
          green: '#00ff88',
          blue: '#00d4ff',
          purple: '#b44aff',
          red: '#ff2d55',
          orange: '#ff8a00',
          yellow: '#ffdd00',
          cyan: '#00ffd4',
        },
        // Race-specific colors
        'zerg': {
          primary: '#9b59b6',
          secondary: '#e74c3c',
          accent: '#ff6b9d',
          dark: '#1a0a2e',
        },
        'terran': {
          primary: '#3498db',
          secondary: '#2ecc71',
          accent: '#00d4ff',
          dark: '#0a1a2e',
        },
        'protoss': {
          primary: '#f1c40f',
          secondary: '#e67e22',
          accent: '#ffdd00',
          dark: '#2e2a0a',
        },
        // Resource colors
        'mineral': '#4fc3f7',
        'gas': '#66bb6a',
        'supply': '#ef5350',
      },
      fontFamily: {
        'heading': ['Rajdhani', 'sans-serif'],
        'mono': ['JetBrains Mono', 'monospace'],
        'body': ['Inter', 'sans-serif'],
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'scan-line': 'scan-line 4s linear infinite',
        'flicker': 'flicker 0.15s infinite',
        'slide-up': 'slide-up 0.3s ease-out',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'fade-in': 'fade-in 0.4s ease-out',
        'number-tick': 'number-tick 0.3s ease-out',
        'border-glow': 'border-glow 3s ease-in-out infinite',
        'radar-sweep': 'radar-sweep 3s linear infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { opacity: '1', filter: 'brightness(1)' },
          '50%': { opacity: '0.8', filter: 'brightness(1.3)' },
        },
        'scan-line': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'flicker': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.95' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'number-tick': {
          '0%': { transform: 'translateY(-4px)', opacity: '0.5' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'border-glow': {
          '0%, 100%': { borderColor: 'rgba(0, 255, 136, 0.3)' },
          '50%': { borderColor: 'rgba(0, 255, 136, 0.7)' },
        },
        'radar-sweep': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      boxShadow: {
        'neon-green': '0 0 5px rgba(0, 255, 136, 0.3), 0 0 20px rgba(0, 255, 136, 0.1)',
        'neon-blue': '0 0 5px rgba(0, 212, 255, 0.3), 0 0 20px rgba(0, 212, 255, 0.1)',
        'neon-red': '0 0 5px rgba(255, 45, 85, 0.3), 0 0 20px rgba(255, 45, 85, 0.1)',
        'neon-purple': '0 0 5px rgba(180, 74, 255, 0.3), 0 0 20px rgba(180, 74, 255, 0.1)',
        'glow-lg': '0 0 15px rgba(0, 255, 136, 0.2), 0 0 45px rgba(0, 255, 136, 0.1)',
        'inner-glow': 'inset 0 0 30px rgba(0, 255, 136, 0.05)',
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(0, 255, 136, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 136, 0.03) 1px, transparent 1px)',
        'radial-glow': 'radial-gradient(ellipse at center, rgba(0, 255, 136, 0.06) 0%, transparent 70%)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
      borderWidth: {
        '0.5': '0.5px',
      },
    },
  },
  plugins: [],
}
