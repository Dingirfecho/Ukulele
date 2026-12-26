// Persona simulada para las pruebas y las capturas: se conecta como micrófono y rasguea cuando se enciende cada flecha.
// window.persona.acorde(pedido) decide qué acorde toca.
window.persona = { acorde: a => a, toca: () => true };
navigator.mediaDevices.getUserMedia = async () => {
  const M = await import(new URL('js/musica.js', location.href)), c = new AudioContext(), salida = c.createMediaStreamDestination(); let suenan = [], n = 0;
  await c.resume();
  const ver = new MutationObserver(cs => {
    const g = cs.map(x => x.target).find(x => x.parentNode?.classList.contains('golpes') && x.classList.contains('on') && !x.classList.contains('no'));
    if (!g || !persona.toca(n++)) return;
    const a = persona.acorde(document.querySelector('.ahora b').textContent), t = c.currentTime; suenan.forEach(s => s.stop(t + 0.01));
    suenan = M.notasDe(a).map((nota, i) => { const d = M.cuerda(nota, c.sampleRate), b = c.createBuffer(1, d.length, c.sampleRate), s = c.createBufferSource(), v = c.createGain(); b.getChannelData(0).set(d); s.buffer = b; v.gain.value = 0.3; s.connect(v).connect(salida); s.start(t + i * 0.011); return s; });
  });
  ver.observe(document.querySelector('.golpes'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  return salida.stream;
};
