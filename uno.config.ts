import { defineConfig, presetUno } from 'unocss'

export default defineConfig({
  presets: [presetUno()],
  theme: {
    fontFamily: {
      rm: "'Permanent Marker', cursive"
    },
    colors: {
      rm: {
        green: '#97ce4c',
        blue: '#24b0d5',
        dark: '#1b1035',
        darker: '#0a0612'
      }
    }
  },
  shortcuts: {
    'btn-spin':
      'px-8 py-4 bg-rm-green text-black font-black text-2xl rounded-full cursor-pointer select-none transition-all duration-150 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-rm-green/30 border-3 border-black',
    'card-base':
      'rounded-2xl bg-white/5 border border-white/10 p-6',
    'pill':
      'inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold'
  }
})
