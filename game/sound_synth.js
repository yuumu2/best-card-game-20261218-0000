let audio;

export function chime(kind = 'select') {
  const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Audio) return;
  try { audio ??= new Audio(); } catch { return; }
  if (audio.state === 'suspended') void audio.resume().catch(() => {});
  const chord = { select: [660, 990], pulse: [330, 660, 1320], win: [440, 554, 660, 880], loss: [220, 196, 131] }[kind];
  const now = audio.currentTime;
  for (const [i, hz] of chord.entries()) {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    const at = now + i * .045;
    oscillator.type = i % 2 ? 'sine' : 'triangle';
    oscillator.frequency.value = hz;
    envelope.gain.setValueAtTime(.001, at);
    envelope.gain.exponentialRampToValueAtTime(.07, at + .008);
    envelope.gain.exponentialRampToValueAtTime(.001, at + .35);
    oscillator.connect(envelope).connect(audio.destination);
    oscillator.start(at);
    oscillator.stop(at + .36);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
  }
}
