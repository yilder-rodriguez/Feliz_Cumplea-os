/* ============================================================
   FELIZ CUMPLEAÑOS — comportamiento
   ============================================================ */
(() => {
  'use strict';

  const CFG = Object.assign({ NOMBRE: '', FIRMA: '', MUSICA: '' }, window.CONFIG_CUMPLE || {});

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PALETA = ['#ff8fab', '#ffc2d1', '#f6d6a8', '#c8b6ff', '#ff5d8f', '#ffffff'];

  /* Dibuja un corazón centrado en (0,0) con tamaño s */
  function trazarCorazon(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(0, -s * 0.05, -s * 0.55, -s * 0.05, -s * 0.55, s * 0.3);
    ctx.bezierCurveTo(-s * 0.55, s * 0.62, -s * 0.1, s * 0.78, 0, s * 0.98);
    ctx.bezierCurveTo(s * 0.1, s * 0.78, s * 0.55, s * 0.62, s * 0.55, s * 0.3);
    ctx.bezierCurveTo(s * 0.55, -s * 0.05, 0, -s * 0.05, 0, s * 0.3);
    ctx.closePath();
  }

  /* ---------- 1. Personalización (nombre y firma) ---------- */
  function personalizar() {
    const nombre = (CFG.NOMBRE || 'Helem').trim().slice(0, 40);

    if (nombre) {
      $('#etiquetaTexto').textContent = `Feliz cumpleaños, ${nombre}`;
      $('#portadaEtiqueta').textContent = `Para ${nombre}`;
      document.title = `Feliz cumpleaños, ${nombre} ❤️`;
    }

    const firma = (CFG.FIRMA || '').trim().slice(0, 40);
    if (firma) {
      const el = $('#firma');
      el.textContent = firma;
      el.hidden = false;
    }
  }

  /* ---------- 2. Fondo: estrellas titilantes y corazones flotando ---------- */
  function iniciarFondo() {
    const canvas = $('#fondo');
    if (!canvas || !canvas.getContext) return { rafaga() {} };

    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1;
    let estrellas = [];
    const corazones = [];
    let activo = false;
    let ultimo = 0;

    function nuevoCorazon(inicial) {
      return {
        tipo: 'flota',
        x: rand(0, w),
        y: inicial ? rand(0, h) : h + rand(20, 80),
        s: rand(9, 24),
        vy: rand(14, 38),
        amp: rand(10, 34),
        fase: rand(0, 6.28),
        vf: rand(0.4, 1),
        a: rand(0.12, 0.4),
        c: pick(PALETA),
        rot: rand(-0.4, 0.4)
      };
    }

    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nEstrellas = Math.round(Math.min(130, (w * h) / 9000));
      estrellas = Array.from({ length: nEstrellas }, () => ({
        x: rand(0, w), y: rand(0, h), r: rand(0.4, 1.5), f: rand(0, 6.28), v: rand(0.6, 1.8)
      }));

      const nCorazones = Math.round(Math.min(26, Math.max(9, w / 48)));
      const flotantes = corazones.filter((c) => c.tipo === 'flota');
      while (flotantes.length < nCorazones) {
        const c = nuevoCorazon(true);
        flotantes.push(c);
        corazones.push(c);
      }
    }

    function dibujarCorazon(c, x, y, alfa) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(c.rot);
      ctx.globalAlpha = alfa;
      ctx.fillStyle = c.c;
      trazarCorazon(ctx, c.s);
      ctx.fill();
      ctx.restore();
    }

    function pintar(dt) {
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = '#ffffff';
      for (const e of estrellas) {
        e.f += e.v * dt;
        ctx.globalAlpha = 0.22 + 0.5 * (0.5 + 0.5 * Math.sin(e.f));
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, 6.283);
        ctx.fill();
      }

      for (let i = corazones.length - 1; i >= 0; i--) {
        const c = corazones[i];

        if (c.tipo === 'flota') {
          c.y -= c.vy * dt;
          c.fase += c.vf * dt;
          if (c.y < -40) Object.assign(c, nuevoCorazon(false));
          dibujarCorazon(c, c.x + Math.sin(c.fase) * c.amp, c.y, c.a);
        } else {
          c.edad += dt;
          if (c.edad >= c.vida) {
            corazones.splice(i, 1);
            continue;
          }
          const k = Math.pow(0.3, dt);
          c.vx *= k;
          c.vy = c.vy * k - 40 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.rot += c.vr * dt;
          dibujarCorazon(c, c.x, c.y, c.a * (1 - c.edad / c.vida));
        }
      }
      ctx.globalAlpha = 1;
    }

    function cuadro(t) {
      if (document.hidden) { activo = false; return; }
      const dt = Math.min((t - ultimo) / 1000 || 0.016, 0.05);
      ultimo = t;
      pintar(dt);
      requestAnimationFrame(cuadro);
    }

    function arrancar() {
      if (activo) return;
      activo = true;
      ultimo = performance.now();
      requestAnimationFrame(cuadro);
    }

    medir();

    if (reducir) {
      pintar(0);
      return { rafaga() {} };
    }

    arrancar();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) arrancar(); });

    let temporizador;
    window.addEventListener('resize', () => {
      clearTimeout(temporizador);
      temporizador = setTimeout(medir, 200);
    });

    return {
      /* Explosión de corazones en (x, y) */
      rafaga(x, y, n = 10) {
        for (let i = 0; i < n && corazones.length < 240; i++) {
          const ang = rand(0, 6.283);
          const vel = rand(90, 330);
          corazones.push({
            tipo: 'rafaga',
            x, y,
            vx: Math.cos(ang) * vel,
            vy: Math.sin(ang) * vel - 90,
            s: rand(10, 22),
            a: rand(0.55, 0.95),
            c: pick(PALETA),
            rot: rand(-0.5, 0.5),
            vr: rand(-2, 2),
            edad: 0,
            vida: rand(1.3, 2.2)
          });
        }
      }
    };
  }

  /* ---------- 3. Confeti ---------- */
  function iniciarConfeti() {
    const canvas = $('#confeti');
    if (!canvas || !canvas.getContext) return { lanzar() {} };

    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1;
    const piezas = [];
    let activo = false;
    let ultimo = 0;

    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function cuadro(t) {
      const dt = Math.min((t - ultimo) / 1000 || 0.016, 0.05);
      ultimo = t;
      ctx.clearRect(0, 0, w, h);

      for (let i = piezas.length - 1; i >= 0; i--) {
        const p = piezas[i];
        p.edad += dt;
        if (p.edad >= p.vida || p.y > h + 40) {
          piezas.splice(i, 1);
          continue;
        }

        p.vx *= Math.pow(0.35, dt);
        p.vy = p.vy * Math.pow(0.35, dt) + 300 * dt;
        p.x += (p.vx + Math.sin(p.edad * 5 + p.osc) * 40) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;

        const restante = p.vida - p.edad;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, restante / 0.8);
        ctx.fillStyle = p.c;
        if (p.forma === 'corazon') {
          trazarCorazon(ctx, p.w * 1.4);
          ctx.fill();
        } else {
          ctx.scale(1, Math.cos(p.edad * 9 + p.osc));
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (piezas.length) {
        requestAnimationFrame(cuadro);
      } else {
        activo = false;
        ctx.clearRect(0, 0, w, h);
      }
    }

    medir();
    window.addEventListener('resize', medir);

    return {
      lanzar() {
        if (reducir) return;
        medir();
        const n = w < 600 ? 90 : 170;
        for (let i = 0; i < n; i++) {
          const izquierda = i % 2 === 0;
          const ang = izquierda ? rand(-1.4, -0.85) : rand(-Math.PI + 0.85, -Math.PI + 1.4);
          const vel = rand(0.55, 1.05) * Math.min(h, 900) * 1.25;
          piezas.push({
            x: izquierda ? w * 0.04 : w * 0.96,
            y: h * 0.98,
            vx: Math.cos(ang) * vel,
            vy: Math.sin(ang) * vel,
            w: rand(6, 11),
            h: rand(9, 16),
            rot: rand(0, 6.28),
            vr: rand(-6, 6),
            osc: rand(0, 6.28),
            c: pick(PALETA),
            forma: Math.random() < 0.28 ? 'corazon' : 'rect',
            edad: 0,
            vida: rand(3, 4.8)
          });
        }
        if (!activo) {
          activo = true;
          ultimo = performance.now();
          requestAnimationFrame(cuadro);
        }
      }
    };
  }

  /* ---------- 4. Música (opcional) ---------- */
  function iniciarMusica() {
    const src = (CFG.MUSICA || '').trim();
    const audio = $('#musica');
    const btn = $('#btnMusica');
    if (!src || !audio || !btn) return { reproducir() {} };

    const icono = $('i', btn);
    audio.src = src;
    audio.volume = 0.6;
    audio.preload = 'auto';
    btn.hidden = false;

    function pintar() {
      const sonando = !audio.paused;
      btn.classList.toggle('sonando', sonando);
      btn.setAttribute('aria-pressed', String(sonando));
      icono.className = sonando ? 'bi bi-volume-up-fill' : 'bi bi-volume-mute-fill';
    }

    audio.addEventListener('play', pintar);
    audio.addEventListener('pause', pintar);
    audio.addEventListener('error', () => { btn.hidden = true; });

    btn.addEventListener('click', () => {
      if (audio.paused) audio.play().catch(() => { btn.hidden = true; });
      else audio.pause();
    });

    return { reproducir() { audio.play().catch(() => {}); } };
  }

  /* ---------- 5. Aparición suave al hacer scroll ---------- */
  function iniciarReveal() {
    const elementos = $$('.reveal');
    if (reducir || !('IntersectionObserver' in window)) {
      elementos.forEach((el) => el.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    elementos.forEach((el) => io.observe(el));
  }

  /* ---------- 6. Barra de progreso de lectura ---------- */
  function iniciarProgreso() {
    const barra = $('#progreso');
    if (!barra) return;
    let pendiente = false;

    const actualizar = () => {
      pendiente = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      barra.style.width = pct + '%';
    };

    window.addEventListener('scroll', () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(actualizar);
      }
    }, { passive: true });
    window.addEventListener('resize', actualizar);
    actualizar();
  }

  /* ---------- 7. El sobre ---------- */
  function iniciarSobre(fx, musica) {
    const portada = $('#portada');
    const sobre = $('#sobre');
    const boton = $('#btnAbrir');
    if (!portada || !sobre || !boton) {
      document.body.classList.remove('bloqueado');
      document.body.classList.add('abierta');
      return;
    }

    let abierta = false;

    function abrir() {
      if (abierta) return;
      abierta = true;
      sobre.classList.add('abierto');

      const r = sobre.getBoundingClientRect();
      fx.rafaga(r.left + r.width / 2, r.top + r.height / 2, 18);
      musica.reproducir();

      setTimeout(() => {
        document.body.classList.remove('bloqueado');
        document.body.classList.add('abierta');
        portada.classList.add('sale');
        window.scrollTo(0, 0);
        fx.rafaga(window.innerWidth / 2, window.innerHeight * 0.6, 26);
      }, reducir ? 150 : 1700);

      setTimeout(() => portada.remove(), reducir ? 500 : 3300);
    }

    sobre.addEventListener('click', abrir);
    boton.addEventListener('click', (e) => { e.stopPropagation(); abrir(); });
  }

  /* ---------- 8. El pastel y las velas ---------- */
  function iniciarPastel(confeti) {
    const pastel = $('#pastel');
    const velas = $$('.vela');
    const boton = $('#btnSoplar');
    const toast = $('#toastDeseo');
    if (!pastel || !velas.length || !boton) return;

    const etiqueta = $('span', boton);
    const icono = $('i', boton);
    let soplando = false;

    /* zona de toque más grande para cada vela */
    velas.forEach((v) => {
      const zona = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      zona.setAttribute('x', '-15');
      zona.setAttribute('y', '34');
      zona.setAttribute('width', '30');
      zona.setAttribute('height', '84');
      zona.setAttribute('fill', 'transparent');
      v.insertBefore(zona, v.firstChild);
    });

    const todasApagadas = () => velas.every((v) => v.classList.contains('apagada'));

    function pintarBoton() {
      const apagadas = todasApagadas();
      etiqueta.textContent = apagadas ? 'Volver a encenderlas' : 'Soplar las velas';
      icono.className = apagadas ? 'bi bi-fire' : 'bi bi-wind';
    }

    function celebrar() {
      pintarBoton();
      confeti.lanzar();
      if (toast && window.bootstrap && window.bootstrap.Toast) {
        window.bootstrap.Toast.getOrCreateInstance(toast).show();
      }
    }

    velas.forEach((v) => {
      const accion = () => {
        if (soplando || v.classList.contains('apagada')) return;
        v.classList.add('apagada');
        if (todasApagadas()) celebrar();
        else pintarBoton();
      };
      v.addEventListener('click', accion);
      v.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          accion();
        }
      });
    });

    boton.addEventListener('click', () => {
      if (soplando) return;

      if (todasApagadas()) {
        velas.forEach((v) => v.classList.remove('apagada'));
        pastel.classList.remove('sopla');
        pintarBoton();
        return;
      }

      soplando = true;
      pastel.classList.add('sopla');
      const pendientes = velas.filter((v) => !v.classList.contains('apagada'));
      pendientes.forEach((v, i) => {
        setTimeout(() => {
          v.classList.add('apagada');
          if (i === pendientes.length - 1) {
            soplando = false;
            celebrar();
          }
        }, reducir ? 0 : 420 * i + 500);
      });
    });
  }

  /* ---------- Arranque ---------- */
  function iniciar() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    personalizar();

    const fx = iniciarFondo();
    const confeti = iniciarConfeti();
    const musica = iniciarMusica();

    iniciarReveal();
    iniciarProgreso();
    iniciarSobre(fx, musica);
    iniciarPastel(confeti);

    const btnConfeti = $('#btnConfeti');
    if (btnConfeti) btnConfeti.addEventListener('click', () => {
      confeti.lanzar();
      if (!reducir) {
        document.body.classList.add('fuegos');
        [0.2, 0.5, 0.8].forEach((x, i) => {
          setTimeout(() => fx.rafaga(window.innerWidth * x, window.innerHeight * (0.25 + (i % 2) * 0.12), 24), i * 260);
        });
        setTimeout(() => document.body.classList.remove('fuegos'), 2600);
      }
    });

    /* Corazones al tocar cualquier parte (después de abrir la carta) */
    document.addEventListener('click', (e) => {
      if (!document.body.classList.contains('abierta')) return;
      if (e.target.closest('button, a, .vela')) return;
      fx.rafaga(e.clientX, e.clientY, 6);
    });

    /* Confeti de sorpresa la primera vez que llega al mensaje final */
    const cierre = $('.cierre-texto');
    if (cierre && 'IntersectionObserver' in window && !reducir) {
      const io = new IntersectionObserver((entradas) => {
        if (entradas.some((en) => en.isIntersecting)) {
          io.disconnect();
          setTimeout(() => confeti.lanzar(), 700);
        }
      }, { threshold: 0.7 });
      io.observe(cierre);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
