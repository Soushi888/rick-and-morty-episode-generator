<script lang="ts">
  let { season, episode }: { season: number; episode: number } = $props()

  const label = $derived(
    `S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`
  )
</script>

<span class="pill bg-rm-green/20 text-rm-green border border-rm-green/40 font-mono text-xs tracking-wider">
  {label}
</span>
