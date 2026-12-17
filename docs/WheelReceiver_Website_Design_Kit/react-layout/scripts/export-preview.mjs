import fs from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve('dist');
let html = await fs.readFile(path.join(dist, 'index.html'), 'utf8');

const files = await fs.readdir(dist);
const imageReplacements = [];

for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  let mime = null;
  if (ext === '.png') mime = 'image/png';
  else if (ext === '.jpg' || ext === '.jpeg') mime = 'image/jpeg';
  else if (ext === '.svg') mime = 'image/svg+xml';
  else if (ext === '.webp') mime = 'image/webp';
  if (mime) {
    const data = await fs.readFile(path.join(dist, file));
    const base64 = `data:${mime};base64,${data.toString('base64')}`;
    imageReplacements.push({ target: `./${file}`, base64 });
  }
}

for (const { target, base64 } of imageReplacements) {
  html = html.replaceAll(target, base64);
}

const script = html.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/);
if (script) {
  let js = await fs.readFile(path.resolve(dist, script[1]), 'utf8');
  for (const { target, base64 } of imageReplacements) {
    js = js.replaceAll(target, base64);
  }
  js = js.replaceAll('</script', '<\\/script');
  html = html.replace(script[0], () => `<script type="module">${js}</script>`);
}

const link = html.match(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/);
if (link) {
  const css = await fs.readFile(path.resolve(dist, link[1]), 'utf8');
  html = html.replace(link[0], () => `<style>${css}</style>`);
}

// Resilient inline script for 100% offline file:// double-click compatibility
const interactiveFallbackScript = `
<script>
(function() {
  function initInteractions() {
    // 1. Simulator Keycaps Fallback for Battle Station Rig Simulation
    const keycaps = document.querySelectorAll('.keycap-btn');
    const phoneWheel = document.querySelector('.phone-touch-wheel') || document.querySelector('.phone-mini-wheel');
    const cockpitWheel = document.querySelector('.ingame-cockpit-wheel');
    const phoneAngle = document.querySelector('.phone-angle-badge') || document.querySelector('.phone-angle-readout');
    const wirePulse = document.querySelector('.wire-pulse-particle');
    const statSpeed = document.querySelector('.stat-speed');
    const rpmFill = document.querySelector('.rpm-bar-fill');
    const gearDigit = document.querySelector('.gear-digit');
    const fillClutch = document.querySelectorAll('.fill-clutch');
    const fillBrake = document.querySelectorAll('.fill-brake');
    const fillThrottle = document.querySelectorAll('.fill-throttle');
    const modeBtns = document.querySelectorAll('.rig-mode-btn, .sim-mode-btn');
    const hudLatency = document.querySelector('.hud-latency-pill');

    function pulse() {
      if (wirePulse) {
        wirePulse.classList.add('pulse-active');
        setTimeout(() => wirePulse.classList.remove('pulse-active'), 300);
      }
    }

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        modeBtns.forEach(b => b.classList.remove('is-active-usb', 'is-active-wifi', 'is-active'));
        if (btn.textContent.includes('USB')) {
          btn.classList.add('is-active-usb');
          if (hudLatency) hudLatency.textContent = '⚡ CÁP USB TETHERING · < 1.2 ms';
        } else {
          btn.classList.add('is-active-wifi');
          if (hudLatency) hudLatency.textContent = '📶 WI-FI 5GHZ NỘI BỘ · < 3.6 ms';
        }
        pulse();
      });
    });

    keycaps.forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.textContent.trim();
        pulse();
        if (text.includes('TRÁI')) {
          if (phoneWheel) phoneWheel.style.transform = 'rotate(-90deg)';
          if (cockpitWheel) cockpitWheel.style.transform = 'rotate(-90deg)';
          if (phoneAngle) phoneAngle.textContent = '-90.0°';
        } else if (text.includes('CÂN TÂM')) {
          if (phoneWheel) phoneWheel.style.transform = 'rotate(0deg)';
          if (cockpitWheel) cockpitWheel.style.transform = 'rotate(0deg)';
          if (phoneAngle) phoneAngle.textContent = '+0.0°';
          if (statSpeed) statSpeed.innerHTML = '120 <small>KM/H</small>';
          if (rpmFill) rpmFill.style.width = '20%';
          if (gearDigit) gearDigit.textContent = 'N';
        } else if (text.includes('PHẢI')) {
          if (phoneWheel) phoneWheel.style.transform = 'rotate(90deg)';
          if (cockpitWheel) cockpitWheel.style.transform = 'rotate(90deg)';
          if (phoneAngle) phoneAngle.textContent = '+90.0°';
        } else if (text.includes('GA')) {
          fillThrottle.forEach(f => f.style.height = '100%');
          if (statSpeed) statSpeed.innerHTML = '190 <small>KM/H</small>';
          if (rpmFill) rpmFill.style.width = '92%';
          setTimeout(() => {
            fillThrottle.forEach(f => f.style.height = '0%');
            if (statSpeed) statSpeed.innerHTML = '142 <small>KM/H</small>';
            if (rpmFill) rpmFill.style.width = '45%';
          }, 900);
        } else if (text.includes('PHANH')) {
          fillBrake.forEach(f => f.style.height = '100%');
          if (statSpeed) statSpeed.innerHTML = '82 <small>KM/H</small>';
          if (rpmFill) rpmFill.style.width = '25%';
          setTimeout(() => {
            fillBrake.forEach(f => f.style.height = '0%');
            if (statSpeed) statSpeed.innerHTML = '142 <small>KM/H</small>';
            if (rpmFill) rpmFill.style.width = '45%';
          }, 900);
        } else if (text.includes('CÔN')) {
          fillClutch.forEach(f => f.style.height = '100%');
          setTimeout(() => {
            fillClutch.forEach(f => f.style.height = '0%');
          }, 700);
        }
      });
    });

    // 2. Game Guides Tabs
    const gameTabBtns = document.querySelectorAll('.game-tab-btn');
    gameTabBtns.forEach((btn, index) => {
      btn.addEventListener('click', () => {
        gameTabBtns.forEach(b => b.classList.toggle('is-active', b === btn));
      });
    });

    // 3. Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const siteNav = document.querySelector('.site-nav');
    if (menuToggle && siteNav) {
      menuToggle.addEventListener('click', () => {
        siteNav.classList.toggle('is-open');
        menuToggle.setAttribute('aria-expanded', siteNav.classList.contains('is-open'));
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInteractions);
  } else {
    initInteractions();
  }
})();
</script>
`;

html = html.replace('</body>', `${interactiveFallbackScript}</body>`);
html = html.replace('<title>WheelReceiver', '<title>Phác thảo — WheelReceiver');
const output = process.argv[2] || '../WheelReceiver_Layout_Preview.html';
await fs.writeFile(output, html);
console.log(`Exported offline layout preview: ${output}`);
