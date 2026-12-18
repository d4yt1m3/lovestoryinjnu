// Lighting follows the current background, including jumps and loaded saves.
(() => {
  const names = {
    ginkgo:'午后 · 银杏', frost:'冬日 · 小雪', spring:'春日 · 花信',
    morning: '早晨 · 晴', day: '午后 · 晴', room: '午后 · 室内',
    lake: '傍晚 · 湖风', night: '夜晚 · 晴', rain: '夜晚 · 小雨',
    flowers: '午后 · 微风', call: '深夜 · 静', quiet: '夜晚 · 静'
  };
  function weather(scene, bg) {
    if (/winter/.test(bg)) return 'frost';
    if (/ginkgo/.test(bg)) return 'ginkgo';
    if (/spring|finale/.test(bg)) return 'spring';
    if (/lin-listen/.test(bg)) return 'quiet';
    if (/road-night/.test(bg)) return ['xu', 'lin','chen'].includes(scene) ? 'rain' : 'night';
    if (/bookmark/.test(bg)) return 'night';
    if (/classroom/.test(bg)) return scene === 'october-xu' ? 'call' : 'room';
    if (/lakeside/.test(bg)) return 'lake';
    if (/osmanthus/.test(bg)) return 'flowers';
    if (/morning|breakfast/.test(bg) || scene === 'breakfast' || scene === 'start' && /avenue/.test(bg)) return 'morning';
    return 'day';
  }

  const layer = document.createElement('div');
  layer.id = 'lihu-air';
  layer.setAttribute('aria-hidden', 'true');
  function paint(mode) {
    if (layer.dataset.mode === mode) return;
    layer.dataset.mode = mode;
    layer.replaceChildren();
    const rain = mode === 'rain';
    const count = rain ? 98 : mode === 'frost' ? 62 : ['ginkgo','spring','flowers'].includes(mode) ? 23 : 0;
    for (let i = 0; i < count; i++) {
      const item = document.createElement('i');
      const duration = rain ? .8 + Math.random() * .48 : 8 + Math.random() * 9;
      item.style.left = (Math.random() * 116 - (rain ? 0 : 16)) + '%';
      item.style.animationDuration = duration + 's';
      item.style.animationDelay = (-Math.random() * duration) + 's';
      item.style.opacity = .18 + Math.random() * .57;
      layer.append(item);
    }
  }

  // A single gesture-unlocked audio graph. No network assets or looping media elements.
  const key = 'LoveStoryInJNU.ambience';
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  let context, output, wind, rustle, pulse, timer, mode, active, volume;
  function unlock() {
    if (!enabled || !window.AudioContext) return;
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = 0;
      output.connect(context.destination);
      const noise = context.createBuffer(1, context.sampleRate * 5, context.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      const source = context.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      function band(frequency) {
        const filter = context.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = frequency;
        const gain = context.createGain();
        gain.gain.value = 0;
        source.connect(filter).connect(gain).connect(output);
        return gain.gain;
      }
      wind = band(340);
      rustle = band(2800);
      const swell = context.createOscillator();
      pulse = context.createGain();
      pulse.gain.value = 0;
      swell.frequency.value = .185;
      swell.connect(pulse).connect(wind);
      swell.start();
      source.start();
      mix();
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }
  function chirp() {
    const night = mode === 'night';
    const pitch = night ? 4150 : 2150 + Math.random() * 900;
    const count = night ? 5 : 2;
    for (let i = 0; i < count; i++) {
      const tone = context.createOscillator(), env = context.createGain();
      const start = context.currentTime + i * (night ? .065 : .21);
      const end = start + (night ? .046 : .14);
      tone.frequency.setValueAtTime(pitch, start);
      tone.frequency.exponentialRampToValueAtTime(pitch * (night ? .98 : i ? .86 : 1.25), end);
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(night ? .004 : .009, start + .015);
      env.gain.linearRampToValueAtTime(0, end);
      tone.connect(env).connect(output);
      tone.start(start);
      tone.stop(end);
    }
    timer = setTimeout(chirp, (night ? 3000 : 6000) + Math.random() * 6000);
  }
  function mix() {
    if (!context) return;
    clearTimeout(timer);
    const audible = active && enabled && !document.hidden && volume > 0;
    const now = context.currentTime;
    const [low, high, depth] = ({
      ginkgo:[.125,.026,.047], frost:[.09,.009,.054], spring:[.16,.022,.089],
      lake: [.21, .023, .15], rain: [.165, .077, .017],
      flowers: [.14, .032, .065], morning: [.095, .018, .038],
      night: [.073, .009, .03], day: [.1, .021, .045]
    })[mode] || [0, 0, 0];
    wind.setTargetAtTime(low, now, .36);
    rustle.setTargetAtTime(high, now, .36);
    pulse.gain.setTargetAtTime(depth, now, .36);
    output.gain.setTargetAtTime(audible ? volume : 0, now, audible ? .24 : .04);
    if (audible && ['morning', 'night', 'day', 'spring'].includes(mode)) timer = setTimeout(chirp, 1600);
  }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('visibilitychange', mix);
  window.Air = {
    get label() { return names[mode] || ''; },
    get enabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
      if (enabled) unlock();
      mix();
      return enabled;
    },
    update({scene, bg, active: visible, volume: level = 1}) {
      const next = weather(scene, String(bg));
      const target = document.getElementById('pixiCanvas')?.parentElement;
      if (target && target !== layer.parentElement) target.append(layer);
      if (next === mode && active === visible && volume === level) return;
      active = visible;
      volume = level;
      mode = next;
      layer.hidden = !active;
      paint(mode);
      mix();
    }
  };
})();
