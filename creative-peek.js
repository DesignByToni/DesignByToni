{
// eigen = läuft auf der eigenen Domain oder bei Vercel (nicht in der Vorschau)
const eigen = /(^|\.)designbytoni\.de$|\.vercel\.app$/.test(location.hostname);

const kh = () => document.documentElement.style.setProperty('--kopf', document.querySelector('header').offsetHeight + 'px');
addEventListener('resize', kh); kh();

// Text links bleibt stehen. Ist er höher als das Fenster, scrollt er erst bis zu seinem Ende mit.
const text = document.querySelector('.text'), kopf = document.querySelector('header');
if (text) {
const halt = () => {
  const h = kopf.offsetHeight; document.documentElement.style.setProperty('--kopf', h + 'px');
  text.style.setProperty('--halt', Math.min(h + 8, innerHeight - text.offsetHeight) + 'px');
};
new ResizeObserver(halt).observe(text); addEventListener('resize', halt); halt();
}

// Übersicht: Bilder wachsen beim Scrollen. Was eine Zeile gewinnt, gibt die vorige ab,
// darum bleibt die Seite immer gleich lang und das Scrollen ruhig.
const liste = document.querySelector('.zeilen');
if (liste) {
  const zeilen = [...liste.querySelectorAll('.zeile')], ruhig = matchMedia('(prefers-reduced-motion:reduce)');
  let klein = 0, gross = 0, start = [];
  const setze = () => {
    const y = scrollY; let f = zeilen.length - 1;
    for (let i = 0; i < start.length - 1; i++) if (y < start[i+1]) { f = i + Math.max(0, y - start[i]) / (start[i+1] - start[i]); break; }
    zeilen.forEach((z, i) => {
      const d = Math.min(1, Math.abs(i - f)), n = ruhig.matches ? .5 : Math.cos(d * Math.PI / 2) ** 2;
      z.classList.toggle('da', i === Math.floor(f + .65));
      z.style.setProperty('--h', klein + (gross - klein) * n + 'px');
    });
  };
  const messe = () => {
    const w = zeilen[0].clientWidth, schmal = innerWidth <= 860, k = kopf.offsetHeight;
    document.documentElement.style.setProperty('--kopf', k + 'px');
    gross = Math.min((schmal ? w : w * .62) / 1.5, innerHeight - k - 90);
    klein = w * (schmal ? .42 : .27) / 1.5;
    const infos = zeilen.map(z => z.querySelector('.info').offsetHeight);
    if (!schmal) klein = Math.min(gross, Math.max(klein, ...infos));
    start = []; let s = 0;
    zeilen.forEach((z, i) => { start.push(s); s += klein + 35 + (schmal ? infos[i] + 12 : 0); });
    // genug Platz am Ende, damit auch das letzte Projekt groß wird
    const rest = innerHeight - k - (gross + 35 + (schmal ? infos.at(-1) + 12 : 0)) - document.querySelector('footer').offsetHeight - (schmal ? 32 : 56);
    liste.style.paddingBottom = Math.max(0, rest) + 'px';
    setze();
  };
  addEventListener('scroll', setze, {passive:true}); addEventListener('resize', messe);
  document.fonts?.ready.then(messe); messe();
}

// Über mich: Räumliche Figur. Körper, Kopf und Hose sind ein Relief mit echter Tiefe, die Arme sind runde 3D-Körper mit Schulter, Ellenbogen und Handgelenk.
// Jeder Abschnitt hat eine Pose. Alle Gelenke folgen über gedämpfte Federn, erst der Oberarm, dann der Unterarm, zuletzt die Hand.
const toni = document.getElementById('toni');
if (toni) {
  const $ = id => document.getElementById(id), rad = Math.PI / 180, buehne = toni.parentElement, leinwand = $('figur');
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const weich = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const plus = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dreh2 = (p, i, k, c, s) => { const a = p[i], b = p[k]; p[i] = a * c - b * s; p[k] = a * s + b * c; };

  // Posen in Bildpunkten der Vorlage (x rechts, y unten, z nach vorn):
  // l/r = [Handgelenk, Richtung des Ellenbogens, Richtung der Hand], g = Körperdrehung, k = Kopf [Drehung, Nicken, Neigen], h = Hüfte, o = das „o“ [x, y, Größe, Drehung], j = Jonglage
  const SL = [388,291,-2], SR = [550,320,-2], LANG = [204,212];
  const HAENGT_L = [[322,694,34],[250,520,-90],[-.05,1,.12]], HAENGT_R = [[628,716,34],[720,540,-90],[.05,1,.12]], HUEFTE_R = [[652,566,22],[800,470,-110],[-.45,.85,.15]];
  const POSEN = [
    {l:HAENGT_L, r:[[708,204,96],[740,520,30],[.12,-1,.05]], g:4, k:[-3,0,3], h:-4, o:[66,828,.38,-8], j:0},
    {l:[[214,470,150],[250,640,-60],[-.8,-.12,.5]], r:HUEFTE_R, g:-13, k:[-9,1,-3], h:9, o:[704,828,.38,14], j:0},
    {l:[[352,-6,46],[170,150,-20],[.22,-1,0]], r:[[640,4,46],[790,170,-20],[-.22,-1,0]], g:0, k:[0,-2,0], h:0, o:[397,-180,.32,90], j:0},
    {l:HAENGT_L, r:HUEFTE_R, g:5, k:[4,0,2], h:6, o:[66,828,.38,-8], j:0},
    {l:[[150,372,120],[250,560,-60],[-.9,-.18,.35]], r:[[794,396,120],[700,590,-60],[.9,-.18,.35]], g:0, k:[0,-3,0], h:0, o:[400,410,1.6,0], j:0},
    {l:[[224,480,140],[320,640,-80],[-.6,-.2,.75]], r:[[730,496,140],[620,660,-80],[.6,-.2,.75]], g:0, k:[0,-6,0], h:0, o:[395,190,.001,0], j:1},
    {l:[[236,-4,60],[120,240,-10],[-.12,-1,0]], r:[[716,20,60],[830,260,-10],[.12,-1,0]], g:0, k:[0,-6,2], h:0, o:[66,828,.38,-20], j:0},
    {l:[[232,520,140],[250,660,-60],[-.75,.1,.55]], r:HUEFTE_R, g:-15, k:[-10,2,-2], h:9, o:[395,190,.001,0], j:0},
  ];
  const gelenke = (S, [W, E, H], [A, B]) => {
    let d = [W[0] - S[0], W[1] - S[1], W[2] - S[2]], l = Math.min(Math.hypot(...d), (A + B) * .995); d = norm(d);
    const c = (A * A + l * l - B * B) / (2 * A * l), q = [E[0] - S[0], E[1] - S[1], E[2] - S[2]], n = norm(plus(q, d, -punkt(q, d))), o = plus(d.map(v => v * c), n, Math.sqrt(Math.max(0, 1 - c * c)));
    return [...o, ...norm(plus(d.map(v => v * l), o, -A)), ...norm(H)];
  };
  const flach = p => [...gelenke(SL, p.l, LANG), ...gelenke(SR, p.r, LANG), p.g, ...p.k, p.h, ...p.o, p.j];
  const ZIELE = POSEN.map(flach), TEMPO = [5.2,5.2,5.2,4.6,4.6,4.6,4,4,4, 5,5,5,4.4,4.4,4.4,3.8,3.8,3.8, 3, 3.8,3.8,3.4, 2.8, 4,4,4,4, 3.6];
  const ist = [...ZIELE[0]], tempo = ist.map(() => 0), schwung = {v:0, y:scrollY}, zeiger = {x:0, y:0}, blick = {x:0, y:0}, feder = {y:0, v:0}; let pose = 0, seit = 0, letzte = 0, zeit = 0;
  const abschnitte = [...document.querySelectorAll('[data-pose]')];
  document.querySelectorAll('.fuell').forEach(p => { p.innerHTML = p.textContent.split(' ').map(w => `<span>${w}</span>`).join(' '); });
  const lies = () => {
    const mobil = innerWidth <= 640, m = innerHeight * (mobil ? .74 : .55); let neu = 0;
    for (const a of abschnitte) { const r = a.getBoundingClientRect(); if (r.top <= m) neu = +a.dataset.pose; }
    if (neu !== pose) { pose = neu; seit = 0; }
    document.querySelectorAll('.fuell').forEach(p => {
      const r = p.getBoundingClientRect(), w = p.children, erst = p.closest('[data-pose="0"]');
      const t = erst ? 1 : (innerHeight * .92 - r.top) / (r.height + innerHeight * (mobil ? .08 : .1)), n = t * w.length;
      for (let i = 0; i < w.length; i++) w[i].classList.toggle('an', i < n);
    });
  };
  addEventListener('scroll', lies, {passive:true}); addEventListener('resize', lies); lies();
  addEventListener('pointermove', e => { const r = toni.getBoundingClientRect(); zeiger.x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / innerWidth * 1.6)); zeiger.y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height * .3) / innerHeight * 1.6)); });
  buehne.addEventListener('click', () => { feder.v = -130; });
  document.querySelectorAll('.skills li').forEach(l => { l.addEventListener('pointerenter', () => { if (Math.abs(feder.v) < 30) feder.v = -55; }); });

  // Relief des Körpers: Tiefe je Netzpunkt
  const BOX = [140,20,780,1524], NX = 48, NY = 120, TIEFE = Uint8Array.from(atob('FBQUFBQUFBQUFBQUFBQUFBQUFBQYHiMoKy4wMDAvLCklIBoVFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQWHCMoLTAzNDU1MzEuKiUeGBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQVGyIoLjI2OTo7Ojk3NDAqJB0WFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUGCAnLjM4Oz4/QEA+PDk1MCkiGhUUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFRwkLDI4PEBCREREQ0E9OTQuJx8XFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBcgKC82O0BDRkhISEdEQT04MisjGhQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQaIyszOT9DR0lLTEtKSERAOzUuJh0VFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQVHCUuNTxBRklMTk5OTEpHQz44MCgfFhQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFR4nMDc+Q0hLTlBQUE5MSUVAOTIqIRgUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBYfKTE4P0RJTFBSUlFQTUpGQTs0LCMZFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQWICkyOT9FSU1RVVRSUE5LR0E7NCwjGRQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFiApMTk/RUlNUldVUlBOS0ZBOzQsIxkUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBYfKDE4P0RJTVNaVlFPTUpGQTozKyIZFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQVHicvNz1DR0xTW1ZQTkxJRD85MiohFxQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBwlLTU7QUVKUVdTTkxKR0I9NzAoHxYUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQZIisyOT5DR0xRT0xKR0RAOzQtJRwVFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFh8nLzU7P0NIS0tJRkRBPDcxKiIZFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBUbIysxNzs+QEJCQUA/PDgzLSYeFhQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFx8nLjM3ODc2NTU2NzYzLichGRQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBUfKTE2OTk2Mi8wMjQzLiYgGhUUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQYJzI6QEJCPjo2Njc2LyUcGBUUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUHDA8RUtPT05LSEZDPSsXFhUUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBk0QktSVllaWVdUTkY1GRQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQXMUFLUldaW1taVlFIPCcVFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFS1ASlFWWVtbWVZRSj8vFhQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQnPUlQVVhaWllWUUpBMxkUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUIztHT1RYWVpYVlFLQjQZFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFB04RU5TV1lZWFVRS0I0GRQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQaNkRMUlZYWFdVUUpCNBkUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFjJCS1FVV1hXVFBKQDMZFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBYwQElQVFZXVlNPSD8vFhQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQVLT5ITlNVVlVSTkc8JxQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFCc7Rk1RVFVUUk1FOR4UFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQfN0NLUFNUVFFMRDYaFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUGDJBSU9SVFNRS0MzFhQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBUqPUdOUlNTUEtDMhYUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUITpGTVFTU1FMRDMWFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBo2RExRU1RSTUU3GxQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQYNENMUVRUU09IPSQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFTBCTFFVVlVSTEIwFhQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBUvQkxSVldXVE9HOiAUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQVMENNVFhZWVdTTEIvFhQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFzNFT1VaXFxaV1FJOx8WFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBc0RlFXXF5fXVtWT0Y4KRYUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQXNklTWl5hYWFeW1VORTghFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUID1MVlxhY2RkYl9aVExCMBcUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFStDUFlfY2ZnZ2VjX1lSSTshFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBUySFRcYmZoaWloZmJeV09DMBYUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQbO01YX2Voa2xsa2lmYVtUSjsfFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQVLUVSXGJna21ubm5saWVfWE9DLRUUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUID1MV19mam1wcXFwbmtnYlxTSDcZFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFzNGU1xjaG1wcnNzcnBuamVfV00+IhQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFCM/TllhZ2tvcnN0dHNycGxoYltSRCsVFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBYzSVZeZWpucXR1dXV1dHJuamVeVks0FhQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQdP1FcY2ltcXR2d3d3dnVzcGxnYVtRPhoUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQVLkpZYmhscHR2eHh4eHh3dXJuaWRfVkUgFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUGz9UX2Zrb3N2eHl5eXp6eHVzcGtmYlxNKRQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFSxLW2VqbnJ2eHl5eXp7eXd0dHFtaGVgUzUVFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBs/VWFobXF1eHl5eXp7e3h0c3RzbmloZFg+FxQUFBQUFBQUFBQUFBQUFBQUFBQUFBQpTVxla3B0d3l5eHl7fHt2cnN1c25qaWdcRhoUFBQUFBQUFBQUFBQUFBQUFBQUFBQXPFZhaW5ydXd4d3d5e3x5dHFzdXRva2ppXkwhFBQUFBQUFBQUFBQUFBQUFBQUFBQUJEtcZWtwdHZ2dnV2eHp6dnFvc3Z0b2xsamFQJRQUFBQUFBQUFBQUFBQUFBQUFBQUFjhUYWhtcnR1dHRzdHZ3dnFtbnN2dG9tbWxjVC8UFBQUFBQUFBQUFBQUFBQUFBQUFCFHWmRqb3J0c3JycnNzcm9raW10dnRwbW5tZVYzFBQUFBQUFBQUFBQUFBQUFBQUFBU0UV5mbHByc3JxcHFxbmdiYmVsc3Zzb25vbWZYPBYUFBQUFBQUFBQUFBQUFBQUFBQcQ1hiaG1wcXFwcHBxb2dWUlpha3N1cm9ub25mWkEWFBQUFBQUFBQUFBQUFBQUFBQUKU5dZWpucHBwcHBxcWxgS0tUX2pydHFvb3BuZ1xHGxQUFBQUFBQUFBQUFBQUFBQUFjlWYWdrbm9wcHFyc3FpWERHUl9qcXNwbm9xb2ddSx4UFBQUFBQUFBQUFBQUFBQUFB5IW2VpbG5vcXJ0dXRuY1A+RlJga3FycG5wc3BoXk4kFBQUFBQUFBQUFBQUFBQUFBQsUWBnam1vcnR2d3ZyaVxHO0ZUYWtwcW9vcnRxaWBSLBQUFBQUFBQUFBQUFBQUFBQWPFdjaGtucnV4eXhzbGNVQTpIVmNscHBvcHR2cmphVTEUFBQUFBQUFBQUFBQUFBQUHUlcZWptcXZ5e3l0bmZcTjo7SlhkbG9vb3F1d3JqY1g7FRQUFBQUFBQUFBQUFBQUFCtRYWhtcXZ6e3l0bmdgV0k2PUxbZWxvb3Bzd3hza2RaQBYUFBQUFBQUFBQUFBQUFBY8WGVscXZ6fHp1b2hiXFNEMz9PXWdsbm9xdXl5c2xlXUcaFBQUFBQUFBQUFBQUFBQeSl1pcHV4enp4cmtlX1hPPzJBUV5nbG9wc3d7enRsZl9LHBQUFBQUFBQUFBQUFBQVM1RibHJ2d3d3dnJrZF1WSzoyQ1NgaGxvcXV6fXt0bWdgTiEUFBQUFBQUFBQUFBQUIEhbZm1ydHR0dHZ0bmVcU0c1M0RUYGhsb3N4fH57dW1oYlIoFBQUFBQUFBQUFBQUFTRSYGZrb3BxcXN2dnFoXVFCMDRGVWFobXB1en5/fHVuaWNUKhQUFBQUFBQUFBQUFBpDWGFmam1ub3BydXd0a19QPCc1R1ZhaG1yd3yAgH12b2lkVzQVFBQUFBQUFBQUFBQiTFxiZmlsbm9wcnV4dm9hUDgdNklXYmhuc3l+gYF9dm9qZVo6FRQUFBQUFBQUFBQULVBdY2dqbW5vcHJ1d3dxZVIzGDVKWGJpb3V7foGBfXZwa2ZcQRcUFBQUFBQUFBQUFDFSX2VpbG5vcHFydXd2cmdVMxo5TFlianF3e3+BgX12cWxnXkcZFBQUFBQUFBQUFBU4VGBmam1vcXFyc3V2dXFoWDYePk1ZY2tyd3t+gYF9d3JtaGBLHBQUFBQUFBQUFBQWPlZhaGxucXJzc3V2dnRvaFo4J0JPWmRtc3d6fYGBfHdzbmliUCMUFBQUFBQUFBQUFkBXYmltcHJzdHV2d3ZzbmZaPS9EUFtmbnR2eX2AgHx3c29qY1MnFBQUFBQUFBQUFBhCWGNqbnFydHV2d3h2cWxlWkY4R1JdZ29zdnh9gYB8eHRwa2RWMRQUFBQUFBQUFBQcRlljam9xc3R2eHl5dXBqY1lIOklUX2hvcnV5foGAfHh1cWxlWDUUFBQUFBQUFBQUHUZZY2pvcnR1d3p7enVvaGFYSDtMVmBobnF1en+CgHx5dnJtZlo9FhQUFBQUFBQUFB1GWGNqb3J0dnl8fXp0bmdgV0c7TVdgaG1xdXuBgn98eXZybWdcQxcUFBQUFBQUFBQdRVhianBzdXh7fn56dG1nYFZFPE5XYGdscXZ9goJ/fXp3c25nXUkdFBQUFBQUFBQUIEZYYmtwdHd6foB+eXNsZ2BVQT9OV19mbHF4gIODgH16d3NuaF9MIBQUFBQUFBQUFCZIWWRscnV5foGAfXdybGdgVUA/TVZeZWxze4KEg4B9e3hzbmhgUCoUFBQUFBQUFBQoS1xnb3V5fYGBf3t2cWxnYFVAP0xVXWVsdX6DhIKAfnt4c25oYVMvFBQUFBQUFBQUK1BibHR6foGCgH15dXFtaGBUPz5LU1xlbniAhISCgH58eHNuaGFVOBUUFBQUFBQUFDBYaXN6f4GBgH16eHVxbWhgUzw9SlNcZnF6gYSDgYB/fHh0bmhhVTsWFBQUFBQUFBU4XWx2fX+Afn17eXd1cW1oYFI5P0pUXml0fIKDg4KBgH15dG9oYVU+GhQUFBQUFBQfS2JveHt8e3p5eXh3dXFtZ19QNz5KVWFsdn6Cg4SEg4J/e3ZwamFVPxoUFBQUFBQbP1hncnd2dnZ3d3d3d3VxbGZeTjY9S1hkb3h+goSFhoaEgX55c2tiVj4ZFBQUFBQULlBga3JzcnN0dXZ2d3Z0cGxmXU00PUxaZnB3foKFh4iHhYN/e3VtY1U5FhQUFBQUGUFXZG1xcnJzdHV2dnZ1c29rZVxLND1OXGdvdXuAg4SEg4F/fHp0a2BSMBUUFBQUFCJJW2RrcHN2d3h4eHd2dHFuamRaSTM+T1xla3F2en19fHp4dnV0cGdcSiIUFBQUFBQoSlhgaG50eHt9fXx5d3RwbGhiWEYyQVBaYmdrb3J0dHNxcG9ubmxiVToXFBQUFBQUKUhUXGNqcXd8f4GAfXl1cGtmYFZFM0NQWmBkZ2psbW5ubm1ta2pnXEkhFBQUFBQUFChGUVdeZGtxd32Bg4F8d3FrZV5VRDREUlpgZGdpa21vcHBwbmtmYFMyFRQUFBQUFBQnQ01UWV9lanB3fYGCf3lya2RdU0IzRVNcYmZqbG9xc3NzcGxnYFVBHBQUFBQUFBQUIz5KUVdcYmdscnh+gYB7dGxkXFFAMkVTXmRpbXBydHRzcGtlXVRFJhQUFBQUFBQUFBw5SFBWXGJna3B1en1+e3VtZFtQPDFDUVxjaG1wcnNxbWhhWlFFLhYUFBQUFBQUFBQaOEhRWF1iZmptcXR4enl1bmVbTjgxQE1YX2VqbW9taWRfWFFGMxoUFBQUFBQUFBQUGzpLVFpdYGNlZ2ptcHR1dG5mW0s1MT9KVFtiZ2lpZmJeWVRMPB4UFBQUFBQUFBQUFB09TlddYGJkZmhoaGptb25qY1hIMjVCTFVcYWVmZWNhX1xXTjsZFBQUFBQUFBQUFBQkP05ZYGVoaWtsbGxqamlmYltRQzI6R1FZXmJlZmZmZWRhW1FCKBUUFBQUFBQUFhYWJ0FPWWFmam1ub3BvbWtoY11VSz4zQExVXGFkZ2hpaWdlYVpSRTIYFhYWFhYWFh4eHitGVF5la29yc3R0dHJvbGdgVkg5O0hTW2FmaWxtbm1saWVfV0w7IR4eHh4eHh4oKCgtTFxmbXJ2eHp6enp4dXFsZFlEMUVSXGNobXByc3R0cnBsZ2BVQSkoKCgoKCgoMzMzNVNkbXR5fH5/gIB/fXp2cWlcQTVJWWNqb3N2eHl6eXh2c25oXkw1MzMzMzMzMzw8PEVdanN5fYCBgoOCgX99eXNqW0E8RVtmbXJ1eHp7fHx7endzbWVZRTw8PDw8PDxFRUZYZ3B3fICCg4SEg4KAfXp0aVRFRUdcaG9zdnl7fH19fXx5dnFrYlJFRUVFRUVFTExQYWx0eX2AgoKCgYB/fXt3cmVPTExNW2dsb3F0d3h5enp6eXZybWVZTUxMTExMTFFRU2BrcXV4ent6eHVycXBvbGhcUlFRUVRYWlxbYWVmaGpvcnFuamZdU1FRUVFRUVFSUlJVXmFjaGtnZF1ZVVVVVFRUUlJSUlJSUlJSUlJSUlNUWFpaWFRUU1JSUlJSUlJSUlJSUlJSUlRVU1JSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUg=='), c => c.charCodeAt(0));
  const M = .7, ort = p => [400 + (p[0] - 500) * M, 940 + (p[1] - 1508) * M], FERN = 3000, MX = 500, MY = 800;
  const L = {kopf:[0,0,0], kx:0, ky:0, rumpf:0, huefte:0, hoch:0, atem:0, stoff:0, dreh:0};
  const c0 = Math.cos, s0 = Math.sin;
  // biegt einen Punkt der Vorlage in die aktuelle Haltung (noch ohne Körperdrehung)
  const biege = (x, y, z, p) => {
    p[0] = x; p[1] = y - 11 * (1 - weich(y, 30, 135)); p[2] = z; let w = 1 - weich(y, 200, 292);
    if (w) {
      p[0] -= 503; p[1] -= 246; const g = L.kopf[0] * w * rad, n = L.kopf[1] * w * rad, r = L.kopf[2] * w * rad;
      dreh2(p, 0, 2, c0(g), -s0(g)); dreh2(p, 1, 2, c0(n), s0(n)); p[0] /= c0(g + L.dreh * rad * w) / c0(L.dreh * rad * w); p[1] /= c0(n); dreh2(p, 0, 1, c0(r), s0(r)); p[0] += 503 + L.kx * w; p[1] += 246 + L.ky * w;
    }
    const brust = weich(y, 280, 350) * (1 - weich(y, 460, 560)); p[2] += brust * L.atem * 3.2; p[0] += (x - 490) * .008 * L.atem * brust; p[1] -= L.atem * 1.5 * (1 - weich(y, 400, 580));
    w = 1 - weich(y, 470, 680); if (w) { p[0] -= 508; p[1] -= 590; const r = L.rumpf * w * rad; dreh2(p, 0, 1, c0(r), s0(r)); p[0] += 508; p[1] += 590; }
    w = 1 - weich(y, 640, 1390); p[0] += L.huefte * w; p[1] -= L.hoch * w; p[1] += L.huefte * (x - 510) * .0016 * weich(y, 480, 620) * (1 - weich(y, 700, 1100));
    const f = Math.sin(Math.max(0, Math.min(1, (y - 640) / 760)) * Math.PI);
    if (f) { p[0] += f * (L.stoff + s0(zeit * .9 - y * .005 + (x > 480 ? 1.1 : 0)) * 2.4); p[2] += f * (Math.max(0, -L.hoch) * .9 + L.huefte * (x < 480 ? 1 : -.6)); }
    return p;
  };
  // Drehung um die Hochachse: Füße bleiben fast stehen, Brust und Arme drehen ganz
  const wende = (p, y) => { const g = L.dreh * (.22 + .78 * (1 - weich(y, 620, 1420))) * rad; p[0] -= 490; dreh2(p, 0, 2, c0(g), -s0(g)); p[0] += 490; return p; };

  const gl = leinwand.getContext('webgl2', {premultipliedAlpha:true, antialias:true}) || leinwand.getContext('webgl', {premultipliedAlpha:true, antialias:true});
  const standbild = () => { leinwand.remove(); const b = document.createElementNS('http://www.w3.org/2000/svg', 'image'); b.setAttribute('href', 'el/toni-figur.webp'); const p = ort([140, 20]); b.setAttribute('x', p[0]); b.setAttribute('y', p[1]); b.setAttribute('width', 640 * M); b.setAttribute('height', 1504 * M); toni.append(b); };
  let male = null, lade3d = null;
  if (!gl) standbild();
  else {
    const sh = (art, t) => { const s = gl.createShader(art); gl.shaderSource(s, t); gl.compileShader(s); return s; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec2 u;attribute vec2 s;uniform vec4 m;varying vec2 v;varying vec2 l;void main(){v=u;l=s;float w=1.-p.z/3000.;gl_Position=vec4((p.xy-vec2(500.,800.)+vec2(500.,800.)*w)*m.xy+m.zw*w,-p.z/1500.*w,w);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;varying vec2 l;uniform sampler2D t;uniform float g;uniform float b;
      void lid(vec2 q,vec2 e,inout vec2 s,inout float d){vec2 k=(q-e)/vec2(14.,5.6);float r=dot(k,k);if(r<1.){float h=sqrt(1.-k.x*k.x),y=mix(-h,h,b);if(k.y<y){s=vec2(q.x,e.y-6.2-1.6*(1.-k.y));}d*=1.-.5*(1.-k.x*k.x)*smoothstep(.34,0.,abs(k.y-y))*step(.06,b);}}
      void main(){vec2 s=v;float d=1.;if(b>.01){vec2 q=v*vec2(640.,1504.)+vec2(140.,20.);vec2 n=q;lid(q,vec2(456.,152.),n,d);lid(q,vec2(509.,146.),n,d);s=(n-vec2(140.,20.))/vec2(640.,1504.);}
      vec4 c=texture2D(t,s);if(c.a<g)discard;gl_FragColor=vec4(c.rgb*l.x*d+l.y*c.a,c.a);}`));
    gl.linkProgram(pr); gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const P = gl.getAttribLocation(pr, 'p'), U = gl.getAttribLocation(pr, 'u'), S = gl.getAttribLocation(pr, 's'), uM = gl.getUniformLocation(pr, 'm'), uG = gl.getUniformLocation(pr, 'g'), uB = gl.getUniformLocation(pr, 'b'); [P, U, S].forEach(a => gl.enableVertexAttribArray(a));
    const LICHT = norm([-.5,-.6,.75]), hell = n => .6 + .4 * Math.max(0, punkt(n, LICHT));
    const netz = (nx, ny) => { const n = (nx + 1) * (ny + 1), ix = []; for (let i = 0; i < ny; i++) for (let k = 0; k < nx; k++) { const a = i * (nx + 1) + k, b = a + nx + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
      const t = {nx, ny, p:new Float32Array(n * 3), s:new Float32Array(n * 2), u:new Float32Array(n * 2), menge:ix.length, pb:gl.createBuffer(), sb:gl.createBuffer(), ub:gl.createBuffer(), ib:gl.createBuffer()}; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return t; };
    const lade = (t, tex) => {
      t.tex = tex; gl.bindBuffer(gl.ARRAY_BUFFER, t.pb); gl.bufferData(gl.ARRAY_BUFFER, t.p, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, t.sb); gl.bufferData(gl.ARRAY_BUFFER, t.s, gl.DYNAMIC_DRAW); };
    const zeig = (t, tex) => {
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindBuffer(gl.ARRAY_BUFFER, t.pb); gl.vertexAttribPointer(P, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, t.sb); gl.vertexAttribPointer(S, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, t.ub); gl.vertexAttribPointer(U, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t.ib); gl.drawElements(gl.TRIANGLES, t.menge, gl.UNSIGNED_SHORT, 0); };
    const festUV = t => { gl.bindBuffer(gl.ARRAY_BUFFER, t.ub); gl.bufferData(gl.ARRAY_BUFFER, t.u, gl.STATIC_DRAW); };

    // Körper
    const K = netz(NX, NY), ruhe = new Float32Array(K.p.length), licht0 = new Float32Array(K.p.length / 3), hilf = [0,0,0];
    for (let i = 0, q = 0; i <= NY; i++) for (let k = 0; k <= NX; k++, q++) { K.u[q * 2] = k / NX; K.u[q * 2 + 1] = i / NY; ruhe[q * 3] = BOX[0] + 640 * k / NX; ruhe[q * 3 + 1] = BOX[1] + 1504 * i / NY; ruhe[q * 3 + 2] = TIEFE[q] - 20; }
    festUV(K);
    const normale = (a, q, i, k) => { const l = (k ? q - 1 : q) * 3, r = (k < NX ? q + 1 : q) * 3, o = (i ? q - NX - 1 : q) * 3, u = (i < NY ? q + NX + 1 : q) * 3; return norm(kreuz([a[r] - a[l], a[r + 1] - a[l + 1], a[r + 2] - a[l + 2]], [a[u] - a[o], a[u + 1] - a[o + 1], a[u + 2] - a[o + 2]])); };
    for (let i = 0, q = 0; i <= NY; i++) for (let k = 0; k <= NX; k++, q++) licht0[q] = hell(normale(ruhe, q, i, k));
    const koerper = () => {
      for (let q = 0; q < ruhe.length; q += 3) { wende(biege(ruhe[q], ruhe[q + 1], ruhe[q + 2], hilf), ruhe[q + 1]); K.p[q] = hilf[0]; K.p[q + 1] = hilf[1]; K.p[q + 2] = hilf[2]; }
      for (let i = 0, q = 0; i <= NY; i++) for (let k = 0; k <= NX; k++, q++) { const l = Math.max(.74, Math.min(1.25, hell(normale(K.p, q, i, k)) / licht0[q])); K.s[q * 2] = i < 22 ? 1 + (l - 1) * .16 : l; }
      lade(K);
    };

    // Arme: Schlauch um eine Mittellinie, die sich am Ellenbogen rund biegt
    const RING = 18, REIHEN = 76, MITTE = [[260,385,16],[268,384,21],[276,384,25],[284,383,28],[292,382,30],[316,378,32.5],[356,370,32],[396,364,31],[444,354,30],[498,340,30],[548,330,31.5],[590,322,30],[636,315,29.5],[676,308,30],[712,310,33],[744,312,34.5],[752,313,29],[770,312,30],[788,311,28],[800,311,25],[808,308,18],[824,313,12],[838,318,5],[846,319,1]];
    const mass = y => { let i = 1; while (i < MITTE.length - 1 && y > MITTE[i][0]) i++; const a = MITTE[i - 1], b = MITTE[i], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const arme = [1, -1].map(seite => { const t = netz(RING, REIHEN); t.seite = seite; t.zeile = []; for (let i = 0, q = 0; i <= REIHEN; i++) { const y = 260 + 586 * i / REIHEN, [m, h] = mass(y); t.zeile.push([(y - 292) * .92, h, y]); for (let k = 0; k <= RING; k++, q++) { t.u[q * 2] = (m + h * .95 * c0(k / RING * 2 * Math.PI) - 264) / 160; t.u[q * 2 + 1] = (y - 244) / 608; } } festUV(t); return t; });
    const arm = (t, S, o, u, h) => {
      const A = LANG[0], B = LANG[1], E = plus(S, o, A), W = plus(E, u, B), rE = 40, rW = 24; let q = 0;
      const bogen = (C, d1, d2, r, x) => { const v = (x + r) / (2 * r), a = plus(C, d1, -r), b = plus(C, d2, r), i = 1 - v; return [plus(plus(a.map(n => n * i * i), C, 2 * v * i), b, v * v), norm(plus(d1.map(n => n * i), d2, v))]; };
      for (let i = 0; i <= REIHEN; i++) {
        const [l, hw, y] = t.zeile[i]; let c, T;
        if (l < A - rE) { c = plus(S, o, l); T = o; } else if (l < A + rE) [c, T] = bogen(E, o, u, rE, l - A); else if (l < A + B - rW) { c = plus(E, u, l - A); T = u; } else if (l < A + B + rW) [c, T] = bogen(W, u, h, rW, l - A - B); else { c = plus(W, h, l - A - B); T = h; }
        const N = norm(plus([0,-.35,1], T, -punkt([0,-.35,1], T))), Q = kreuz(T, N), flachheit = y > 744 ? .92 - .5 * weich(y, 744, 780) : .92, haut = weich(y, 744, 752);
        for (let k = 0; k <= RING; k++, q++) {
          const w = k / RING * 2 * Math.PI, a = c0(w) * t.seite, b = s0(w), n = norm([Q[0] * a + N[0] * b / flachheit, Q[1] * a + N[1] * b / flachheit, Q[2] * a + N[2] * b / flachheit]);
          hilf[0] = c[0] + (Q[0] * a + N[0] * b * flachheit) * hw; hilf[1] = c[1] + (Q[1] * a + N[1] * b * flachheit) * hw; hilf[2] = c[2] + (Q[2] * a + N[2] * b * flachheit) * hw; wende(hilf, 300);
          t.p[q * 3] = hilf[0]; t.p[q * 3 + 1] = hilf[1]; t.p[q * 3 + 2] = hilf[2]; const d = Math.max(0, punkt(n, LICHT)), rand = Math.pow(1 - Math.abs(n[2]), 3);
          t.s[q * 2] = haut ? .8 + .3 * d : .62 + .5 * d; t.s[q * 2 + 1] = (1 - haut) * (.012 * d + .022 * rand * Math.max(0, .4 - n[1]));
        }
      }
      lade(t);
    };
    const tex = {};
    male = null;
    const zeichne = (vl, vr, lid) => {
      const d = Math.min(2, devicePixelRatio || 1), w = Math.round(leinwand.clientWidth * d), h = Math.round(leinwand.clientHeight * d); if (!w || !h) return;
      if (leinwand.width !== w || leinwand.height !== h) { leinwand.width = w; leinwand.height = h; }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const vb = toni.viewBox.baseVal, s = Math.min(w / vb.width, h / vb.height), ox = (w - vb.width * s) / 2 - vb.x * s, oy = (h - vb.height * s) / 2 - vb.y * s;
      const sx = M * s, ax = (400 - 500 * M) * s + ox, ay = (940 - 1508 * M) * s + oy; gl.uniform4f(uM, 2 * sx / w, -2 * sx / h, 2 * ax / w - 1, 1 - 2 * ay / h);
      koerper();
      [[arme[0], SL, vl], [arme[1], SR, vr]].forEach(([t, S, v]) => { const heb = weich(-v[1], -.35, .8), o = v.slice(0, 3), p = biege(S[0] - t.seite * -9 * heb, S[1] - 13 * heb, S[2] - 34 * heb, [0,0,0]); arm(t, p, norm(o), norm(v.slice(3, 6)), norm(v.slice(6, 9))); });
      // erst feste Flächen, dann die Arme, zuletzt noch einmal der Körper mit seinen feinen Haarkanten
      gl.uniform1f(uB, lid); gl.uniform1f(uG, .85); zeig(K, tex.koerper); gl.uniform1f(uB, 0); gl.uniform1f(uG, .5); arme.forEach(t => zeig(t, tex.arm)); gl.uniform1f(uB, lid); gl.uniform1f(uG, .03); zeig(K, tex.koerper);
    };
    leinwand.addEventListener('webglcontextlost', () => { male = null; standbild(); });
    lade3d = () => Promise.all([['koerper','el/toni-koerper.webp'],['arm','el/toni-arm.webp']].map(([n, url]) => new Promise((ja, nein) => { const b = new Image(); b.onload = () => {
      tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
      const fein = !!window.WebGL2RenderingContext && gl instanceof WebGL2RenderingContext; if (fein) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fein ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ja();
    }; b.onerror = nein; b.src = url; }))).then(() => { male = zeichne; }).catch(standbild);
  }

  // ruhiges, nie genau gleiches Schwanken
  const lauf = (f, p) => ruhig ? 0 : (Math.sin(zeit * f + p) + Math.sin(zeit * f * 1.618 + p * 2.3) * .6 + Math.sin(zeit * f * .53 + p * .7) * .8) / 2.4;
  const baelle = [...$('baelle').children]; let lid = 0, naechstes = 2.4;
  let laeuft = false;
  const bild = jetzt => {
    if (!buehne.clientHeight) { laeuft = false; return; }   // auf dem Handy ausgeblendet: nichts laden, nichts rechnen
    const dt = Math.min(.05, (jetzt - letzte) / 1000 || .016); letzte = jetzt; if (!ruhig) { zeit += dt; seit += dt; }
    // Winken und Jubeln dauern nur ein paar Sekunden, dann lässt sie die Arme wieder sinken
    const winkt = pose === 0 && (ruhig || seit % 12 < 4.6), jubelt = pose === 6 && seit % 11 < 5, ziel = pose === 0 && !winkt ? ZIELE[3] : ZIELE[pose];
    for (let i = 0; i < ist.length; i++) {
      const z = i < 23 || pose !== 0 ? ziel[i] : ZIELE[0][i]; if (ruhig) { ist[i] = z; continue; }
      for (let n = 0; n < 2; n++) { const w = TEMPO[i], h = dt / 2; tempo[i] += ((z - ist[i]) * w * w - 2 * w * tempo[i]) * h; ist[i] += tempo[i] * h; }
    }
    schwung.v += ((scrollY - schwung.y) / (dt * 60) - schwung.v) * Math.min(1, dt * 5); schwung.y = scrollY;
    feder.v += (-feder.y * 60 - feder.v * 9) * dt; feder.y += feder.v * dt;
    blick.x += (zeiger.x - blick.x) * Math.min(1, dt * 2.6); blick.y += (zeiger.y - blick.y) * Math.min(1, dt * 2.6);
    const vl = ist.slice(0, 9), vr = ist.slice(9, 18), [g, k1, k2, k3, huefte, ox, oy, os, od, jo] = ist.slice(18), s = ruhig ? 0 : Math.max(-6, Math.min(6, schwung.v * .2)), sin = (f, p = 0) => ruhig ? 0 : Math.sin(zeit * f + p);
    L.atem = sin(1.55); L.huefte = huefte + lauf(.5, 0) * 9 + s * .6; L.rumpf = -L.huefte * .11 + lauf(.43, 1.7) * .8 + s * .2 + (vr[1] - vl[1]) * -1.4; L.stoff = -s * 1.3 - tempo[22] * .12 - tempo[18] * .1;
    const grenze = (x, m) => m * Math.tanh(x / m);
    L.dreh = grenze(g + blick.x * 9 + lauf(.37, 2.2) * 3.2 + (vl[2] - vr[2]) * 2, 15); L.kopf = [grenze(L.dreh + k1 + blick.x * 14 + lauf(.61, .4) * 4, 21) - L.dreh, k2 + blick.y * 9 + lauf(.71, 3) * 2, k3 + lauf(.53, 1.1) * 1.8 - L.rumpf * .5 + blick.x * 2]; L.kx = blick.x * 3; L.ky = 0;
    const freude = Math.max(0, Math.min(1, (-vl[4] - .55) / .35)) * (pose === 6 ? 1 : 0), huepf = freude * Math.exp(-((seit % 11) - 1.1) * .45) * Math.abs(Math.sin(seit % 11 * 4.2));
    L.hoch = feder.y + (pose === 6 ? huepf * 26 - freude * 6 : 0) + jo * (sin(4.2) * 2.5 - 5);
    // Gesten: Der Unterarm führt, die Hand schwingt nach
    const kipp = (v, i, w, ax = 0, ay = 1) => { const c = c0(w), n = s0(w), a = v[i + ax], b = v[i + ay]; v[i + ax] = a * c - b * n; v[i + ay] = a * n + b * c; };
    const wi = winkt ? weich(seit % 12, .5, 1) * (1 - weich(seit % 12, 3.9, 4.6)) * Math.max(0, Math.min(1, -vr[4] * 1.6)) : 0;
    kipp(vr, 0, wi * sin(8.6, .5) * .035); kipp(vr, 3, wi * sin(8.6) * .24); kipp(vr, 6, wi * sin(8.6, -.75) * .42);
    const rede = pose === 1 || pose === 7 || pose === 4 ? 1 : .25; [[vl, 0], [vr, 4.1]].forEach(([v, p]) => { kipp(v, 0, lauf(.8, p) * .03 + s * .012); kipp(v, 3, lauf(1.25, p + 1) * .07 * rede + s * .016); kipp(v, 3, lauf(1.05, p + 2) * .08 * rede, 1, 2); kipp(v, 6, lauf(1.4, p + 2.4) * .12 * rede + s * .02); kipp(v, 6, lauf(1.2, p + 3) * .1 * rede, 1, 2); });
    if (jo) [[vl, 0], [vr, Math.PI]].forEach(([v, p]) => { kipp(v, 3, jo * sin(5.28, p) * .2, 1, 2); kipp(v, 6, jo * sin(5.28, p - .5) * .3, 1, 2); kipp(v, 0, jo * sin(5.28, p + .4) * .05, 1, 2); });
    naechstes -= dt; if (naechstes < 0) { lid = 1; naechstes = 2.2 + Math.random() * 3.6; } lid = Math.max(0, lid - dt * 5.5); const zu = ruhig ? 0 : Math.sin(Math.min(1, lid) * Math.PI);
    if (male) male(vl, vr, zu);
    const balance = Math.max(0, 1 - Math.hypot(ox - 397, oy + 180) / 60), kt = wende(biege(497, 40, 30, [0,0,0]), 40), oben = ort(kt), p0 = ort([497, 40]);
    const ot = `translate(${ox + (oben[0] - p0[0]) * balance} ${oy + (oben[1] - p0[1]) * balance}) rotate(${od + s + balance * lauf(1.1, 2) * 3}) scale(${Math.max(.001, os)})`;
    const hinten = os > 1; $('ohinten').setAttribute('transform', ot); $('ovorn').setAttribute('transform', ot);
    $('ohinten').style.visibility = hinten ? '' : 'hidden'; $('ovorn').style.visibility = hinten || os < .02 ? 'hidden' : '';
    baelle.forEach((b, i) => {
      const t = (zeit * .42 + i / 3) % 1, hin = t < .5, u = (t % .5) * 2, x = 391 + (hin ? -1 : 1) * (196 - 392 * u), yb = 196 - 4 * u * (1 - u) * (hin ? 440 : 385);
      b.setAttribute('transform', `translate(${x} ${yb}) rotate(${zeit * 90 + i * 90}) scale(${Math.max(0, jo)})`);
    });
    requestAnimationFrame(bild);
  };
  const los = () => { if (laeuft || !buehne.clientHeight) return; laeuft = true; if (lade3d) { lade3d(); lade3d = null; } requestAnimationFrame(bild); };
  addEventListener('resize', los); los();
}

// Video erst nach Klick von YouTube laden
document.querySelectorAll('.video').forEach(v => v.addEventListener('click', e => {
  if (!eigen) return; e.preventDefault();
  v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.video}?rel=0&autoplay=1" title="Video zum Projekt" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
}));
}
