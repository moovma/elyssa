'use client';

// Site-wide motion, mounted once in layout.tsx. Free tools: GSAP + ScrollTrigger
// (GSAP standard no-charge license) and Lenis (MIT) for smooth wheel scrolling.
// Everything here only adds inline styles / CSS variables: it never rewrites the DOM
// React renders. Computers only (mouse + hover): phones and tablets keep the plain
// site (owner decision, 13 Dec 2026). Also skipped when reduced motion is asked for.

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

const HEADINGS = 'main section h2:not([data-no-motion])';
const PARALLAX = '.mv-about-photo img, [data-parallax]';

export default function Motion() {
  const pathname = usePathname();

  // Smooth scrolling + button magnet + scroll progress: set up once.
  useEffect(() => {
    if (!motionAllowed()) return;
    gsap.registerPlugin(ScrollTrigger);
    const root = document.documentElement;
    root.classList.add('motion-on');
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    // Lenis only for mouse/trackpad: phones keep their native scrolling.
    let lenis: Lenis | null = null;
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (finePointer) {
      lenis = new Lenis({
        lerp: 0.12,
        anchors: { offset: -80 },
        allowNestedScroll: true,
        // Not canvas: the 3D board has no wheel zoom, and skipping it made scrolling jump from smooth to stepped
        // (and snap back) whenever the mouse passed over the board (owner, 20 Dec 2026).
        prevent: (node) => !!node.closest('dialog, [role="dialog"], [data-lenis-prevent]'),
      });
      lenis.on('scroll', ScrollTrigger.update);
      // other parts (the docs explorer) scroll through the same smooth scroller
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Thin acid progress line at the very top.
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    const setBar = gsap.quickSetter(bar, 'scaleX');
    const onScroll = () => {
      const max = root.scrollHeight - innerHeight;
      setBar(max > 0 ? scrollY / max : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Buttons: the fill grows from where the pointer enters, and the pill leans
    // a little toward the cursor (magnet), then springs back.
    const cleanups: Array<() => void> = [];
    const onEnter = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>('.button');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--fx', `${e.clientX - r.left}px`);
      el.style.setProperty('--fy', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointerover', onEnter);
    cleanups.push(() => document.removeEventListener('pointerover', onEnter));

    // Glass rim flash: clicking a white or transparent button lights its edge with
    // red, yellow and blue light for a moment (acid buttons are left alone).
    const GLASS = '.button, .work-filter, .lightbox-btn, .copy-button, .mv-social-row a, .mv-social-ico, .po-pill, .shop-link, .exp-chips button, .exp-tabs button, .exp-flipbtn, .exp-pin-step button';
    const isClear = (el: HTMLElement) => {
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (!m) return true;
      const [r, g, b, a = 1] = m.map(Number);
      return a < 0.2 || (r > 235 && g > 235 && b > 235);
    };
    const onPress = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>(GLASS);
      if (!el || !isClear(el)) return;
      const r = el.getBoundingClientRect();
      const radius = getComputedStyle(el).borderRadius;
      for (const glow of [false, true]) {
        const f = document.createElement('span');
        f.className = glow ? 'glass-flash is-glow' : 'glass-flash';
        f.style.cssText = `left:${r.left - 3}px;top:${r.top - 3}px;width:${r.width + 6}px;height:${r.height + 6}px;border-radius:${radius === '0px' ? '0' : `calc(${radius} + 3px)`}`;
        document.body.appendChild(f);
        f.addEventListener('animationend', () => f.remove());
      }
    };
    document.addEventListener('pointerdown', onPress);
    cleanups.push(() => document.removeEventListener('pointerdown', onPress));

    // Project cards: the blue halftone follows the mouse (owner, 20 Dec 2026). The card gets --hx/--hy in px,
    // the CSS centres the dots there.
    if (finePointer) {
      const onCard = (e: PointerEvent) => {
        const el = (e.target as Element).closest<HTMLElement>('.prj-card');
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--hx', `${Math.round(e.clientX - r.left)}px`);
        el.style.setProperty('--hy', `${Math.round(e.clientY - r.top)}px`);
      };
      document.addEventListener('pointermove', onCard, { passive: true });
      cleanups.push(() => document.removeEventListener('pointermove', onCard));
    }

    if (finePointer) {
      const onMove = (e: PointerEvent) => {
        const el = (e.target as Element).closest<HTMLElement>('.button');
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
        gsap.to(el, { x: dx * 10, y: dy * 8, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
      };
      const onLeave = (e: PointerEvent) => {
        const el = (e.target as Element).closest<HTMLElement>('.button');
        if (!el || el.contains(e.relatedTarget as Node)) return;
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
      };
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerout', onLeave);
      cleanups.push(() => {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerout', onLeave);
      });

      // Cursor ring: follows the mouse with a soft lag, grows over anything clickable.
      // It lives in a "goo" layer (blur + sharpen filter), so nearby blobs melt together
      // like water drops: a small trailing drop, and a liquid bridge that reaches for the
      // closest button. The whole layer inverts colours (blue over acid green).
      const goo = document.createElement('div');
      goo.className = 'cursor-goo';
      goo.setAttribute('aria-hidden', 'true');
      goo.innerHTML =
        '<svg width="0" height="0" style="position:absolute"><filter id="cursor-goo-f"><feGaussianBlur stdDeviation="7"/>' +
        '<feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -11"/></filter></svg>';
      const ring = document.createElement('div');
      ring.className = 'cursor-ring';
      const trail = document.createElement('div');
      trail.className = 'cursor-bit cursor-trail';
      const neck = document.createElement('div');
      neck.className = 'cursor-bit cursor-neck';
      const tip = document.createElement('div');
      tip.className = 'cursor-bit cursor-tip';
      goo.append(trail, neck, tip, ring);
      document.body.appendChild(goo);
      const rx = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' });
      const ry = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' });
      const trx = gsap.quickTo(trail, 'x', { duration: 0.8, ease: 'power3' });
      const tr_y = gsap.quickTo(trail, 'y', { duration: 0.8, ease: 'power3' });
      const CLICKABLE = 'a, button, [role="button"], summary, label, input, select, textarea';
      const REACH = 110; // px: how far the drop reaches for a button
      const onRing = (e: PointerEvent) => {
        const { clientX: px, clientY: py } = e;
        rx(px);
        ry(py);
        trx(px);
        tr_y(py);
        goo.classList.add('is-on');
        const t = e.target as Element;
        const onLink = !!t.closest?.(CLICKABLE);
        ring.classList.toggle('is-link', onLink);
        ring.classList.toggle('is-view', !!t.closest?.('.work-card, .shop-stage'));

        // Liquid bridge toward the nearest button (only while not already on it).
        let best: { x: number; y: number; d: number } | null = null;
        if (!onLink) {
          document.querySelectorAll<HTMLElement>('.button, .shop-link').forEach((b) => {
            const r = b.getBoundingClientRect();
            if (r.bottom < 0 || r.top > innerHeight) return;
            const nx = Math.max(r.left + r.height / 2, Math.min(px, r.right - r.height / 2));
            const ny = r.top + r.height / 2;
            const d = Math.hypot(px - nx, py - ny) - r.height / 2;
            if (d < REACH && (!best || d < best.d)) best = { x: px + ((nx - px) * (d + r.height / 2 - 6)) / (d + r.height / 2 || 1), y: py + ((ny - py) * (d + r.height / 2 - 6)) / (d + r.height / 2 || 1), d };
          });
        }
        if (best) {
          const b = best as { x: number; y: number; d: number };
          const pull = 1 - Math.max(0, b.d) / REACH; // 0 far → 1 touching
          gsap.to(tip, { x: b.x, y: b.y, scale: 0.4 + pull * 0.9, duration: 0.3, overwrite: 'auto' });
          gsap.to(neck, { x: (px + b.x) / 2, y: (py + b.y) / 2, scale: pull * 1.1, duration: 0.3, overwrite: 'auto' });
        } else {
          gsap.to([tip, neck], { x: px, y: py, scale: 0, duration: 0.45, ease: 'power3', overwrite: 'auto' });
        }
      };
      const offRing = () => goo.classList.remove('is-on');
      document.addEventListener('pointermove', onRing);
      document.documentElement.addEventListener('pointerleave', offRing);

      // Cards tilt in 3D toward the pointer.
      const TILT = '.mv-product, .mv-social, .work-card, .docs-dl-card, .mv-start-card, .cmp-preset, .mv-service';
      const onTilt = (e: PointerEvent) => {
        const card = (e.target as Element).closest?.<HTMLElement>(TILT);
        if (!card) return;
        const r = card.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--tilt', `${-dy} ${dx} 0 ${Math.hypot(dx, dy) * 9}deg`);
        card.style.setProperty('--gx', `${(dx + 0.5) * 100}%`);
        card.style.setProperty('--gy', `${(dy + 0.5) * 100}%`);
      };
      const offTilt = (e: PointerEvent) => {
        const card = (e.target as Element).closest?.<HTMLElement>(TILT);
        if (card && !card.contains(e.relatedTarget as Node)) card.style.removeProperty('--tilt');
      };
      document.addEventListener('pointermove', onTilt);
      document.addEventListener('pointerout', offTilt);

      cleanups.push(() => {
        document.removeEventListener('pointermove', onRing);
        document.documentElement.removeEventListener('pointerleave', offRing);
        document.removeEventListener('pointermove', onTilt);
        document.removeEventListener('pointerout', offTilt);
        goo.remove();
      });
    }

    return () => {
      cleanups.forEach((f) => f());
      window.removeEventListener('scroll', onScroll);
      bar.remove();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      root.classList.remove('motion-on');
    };
  }, []);

  // Per-page scroll animations: rebuilt on every route change.
  useEffect(() => {
    if (!motionAllowed()) return;
    gsap.registerPlugin(ScrollTrigger);
    let ctx: gsap.Context | null = null;
    let offHero = () => {};
    let offFan = () => {};
    const offDots: (() => void)[] = [];

    // Wait one frame so the new page is in the DOM.
    const id = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        // Elyssa hero: the six boards start stacked in the middle and fan out to their places.
        const logo = document.querySelector<HTMLImageElement>('.hero-logo-img');
        if (logo) offFan = fanBoards(logo);

        // Headings rise out of a mask; the italic <em> follows a beat later.
        gsap.utils.toArray<HTMLElement>(HEADINGS).forEach((h) => {
          if (h.closest('.mv-hero, .hero')) return;
          const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
          tl.fromTo(h, { clipPath: 'inset(-10% -10% 100% -10%)', y: 36 }, { clipPath: 'inset(-10% -10% -25% -10%)', y: 0, duration: 1, ease: 'expo.out' });
          const em = h.querySelectorAll('em');
          if (em.length) tl.from(em, { yPercent: 40, opacity: 0, skewX: -8, duration: 0.9, ease: 'expo.out' }, 0.18);
          const dot = bouncyDot(h);
          if (dot) tl.call(() => dot.classList.add('is-in'), [], 0.5);
        });

        // Bouncy period: the full stop that ends a big heading drops in and bounces.
        // (an IntersectionObserver, not a ScrollTrigger: a once-trigger that fired during its own setup threw
        // "reading 'end'" and stopped every animation set up after it, owner bug 20 Dec 2026)
        gsap.utils.toArray<HTMLElement>('main h1, .mv-hero h2, .hero h2').forEach((h) => {
          const dot = bouncyDot(h);
          if (!dot) return;
          const io = new IntersectionObserver((es) => {
            if (!es.some((e) => e.isIntersecting)) return;
            io.disconnect();
            gsap.delayedCall(0.6, () => dot.classList.add('is-in'));
          }, { rootMargin: '0px 0px -12% 0px' });
          io.observe(h);
          offDots.push(() => io.disconnect());
        });

        // Photos drift slower than the page (parallax).
        gsap.utils.toArray<HTMLElement>(PARALLAX).forEach((img) => {
          gsap.fromTo(img, { '--py': '-6%' }, {
            '--py': '6%',
            ease: 'none',
            scrollTrigger: { trigger: img.parentElement ?? img, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });

        // Dark bands open up from a rounded card to full width as they arrive.
        gsap.utils.toArray<HTMLElement>('.mv-dark, .docs-dark').forEach((band) => {
          gsap.fromTo(band, { clipPath: 'inset(0% 3% 0% 3% round 40px)' }, {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
            scrollTrigger: { trigger: band, start: 'top bottom', end: 'top 35%', scrub: true },
          });
        });

        // Pictures are uncovered by a wipe the first time they come into view.
        gsap.utils.toArray<HTMLElement>('.mv-featured-img, .mv-about-photo, .shop-stage, .hero-photo').forEach((box) => {
          gsap.fromTo(box, { clipPath: 'inset(100% 0% 0% 0%)' }, {
            clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut',
            scrollTrigger: { trigger: box, start: 'top 85%', once: true },
          });
          const img = box.querySelector('img');
          if (img && !img.matches(PARALLAX)) {
            gsap.from(img, { scale: 1.25, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: box, start: 'top 85%', once: true } });
          }
        });

        // The slogan lines slide against each other while you scroll.
        gsap.utils.toArray<HTMLElement>('.mv-slogan span').forEach((line, i) => {
          gsap.fromTo(line, { xPercent: i % 2 ? -22 : -10, opacity: 0.2 }, {
            xPercent: 0, opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: line.parentElement, start: 'top bottom', end: 'center 55%', scrub: true },
          });
        });

        // Hero: the copy drifts up and fades as you leave; the pinwheel follows the mouse.
        const hero = document.querySelector<HTMLElement>('.mv-hero .section-wrap');
        if (hero) {
          gsap.to(hero, { yPercent: -12, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
        }
        const gfx = document.querySelector<HTMLElement>('.mv-hero .gfx');
        if (gfx && window.matchMedia('(pointer: fine)').matches) {
          const gx = gsap.quickTo(gfx, 'x', { duration: 1.2, ease: 'power3' });
          const gy = gsap.quickTo(gfx, 'y', { duration: 1.2, ease: 'power3' });
          const onHero = (e: PointerEvent) => { gx((e.clientX / innerWidth - 0.5) * 50); gy((e.clientY / innerHeight - 0.5) * 40); };
          window.addEventListener('pointermove', onHero);
          offHero = () => window.removeEventListener('pointermove', onHero);
        }
      });
      ScrollTrigger.refresh();
    });

    // Late images change the page height: keep trigger positions right.
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('load', onLoad);
      offHero();
      offFan();
      offDots.forEach((f) => f());
      ctx?.revert();
      unwrapDots();
    };
  }, [pathname]);

  return null;
}

/** Wraps the full stop that ends a heading in a span so it can bounce in. */
function bouncyDot(h: HTMLElement): HTMLElement | null {
  const existing = h.querySelector<HTMLElement>('.mv-dot');
  if (existing) return existing;
  const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
  let last: Text | null = null;
  while (walker.nextNode()) if ((walker.currentNode as Text).data.trim()) last = walker.currentNode as Text;
  if (!last || !/\.\s*$/.test(last.data)) return null;
  const i = last.data.lastIndexOf('.');
  const dot = document.createElement('span');
  dot.className = 'mv-dot';
  dot.textContent = '.';
  last.data = last.data.slice(0, i) + last.data.slice(i + 1);
  last.after(dot);
  return dot;
}

/** Puts the full stops back as plain text (on page change). */
function unwrapDots() {
  document.querySelectorAll('.mv-dot').forEach((d) => {
    const prev = d.previousSibling;
    if (prev && prev.nodeType === Node.TEXT_NODE) (prev as Text).data += '.';
    else d.before('.');
    d.remove();
  });
}

/** Motion runs only on computers (a real mouse that can hover), never with reduced motion. */
function motionAllowed() {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Left edge of each board in /graphics/logo2.webp (1960 px wide); each board is 293 px wide. */
const BOARDS = [17, 347, 674, 1004, 1331, 1661];
const SHEET_W = 1960;
const BOARD_W = 293;

/**
 * Covers the hero image with six slices of itself (one per board), stacks them in the
 * middle and fans them out to their real places. Then the boards make room for the mouse:
 * the ones near it slide away and lean, leaving a gap where the pointer is.
 */
function fanBoards(img: HTMLImageElement): () => void {
  const parent = img.parentElement;
  let fan: HTMLDivElement | null = null;
  let tween: gsap.core.Tween | null = null;
  let offRoom = () => {};
  const place = () => {
    if (fan) fan.style.cssText = `left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px`;
  };
  const resize = new ResizeObserver(place);

  const makeRoom = (slices: HTMLElement[]) => {
    if (!parent) return;
    const moveX = slices.map((b) => gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }));
    const turn = slices.map((b) => gsap.quickTo(b, 'rotation', { duration: 0.5, ease: 'power3' }));
    const onMove = (e: PointerEvent) => {
      const box = fan!.getBoundingClientRect();
      const w = box.width * (BOARD_W / SHEET_W);
      slices.forEach((_, i) => {
        const cx = box.left + box.width * ((BOARDS[i] + BOARD_W / 2) / SHEET_W);
        const d = cx - e.clientX;
        const side = d < 0 ? -1 : 1;
        const k = Math.max(0, 1 - Math.abs(d) / (w * 2.5));
        moveX[i](side * k * 34);
        turn[i](side * k * 3);
      });
    };
    const onLeave = () => slices.forEach((_, i) => { moveX[i](0); turn[i](0); });
    parent.addEventListener('pointermove', onMove);
    parent.addEventListener('pointerleave', onLeave);
    offRoom = () => {
      parent.removeEventListener('pointermove', onMove);
      parent.removeEventListener('pointerleave', onLeave);
    };
  };

  const start = () => {
    if (!parent || !img.offsetWidth) return;
    parent.style.position = 'relative';
    fan = document.createElement('div');
    fan.className = 'boards-fan';
    fan.setAttribute('aria-hidden', 'true');
    place();
    resize.observe(img);
    const slices = BOARDS.map((l) => {
      const b = document.createElement('span');
      b.style.left = `${(l / SHEET_W) * 100}%`;
      b.style.width = `${(BOARD_W / SHEET_W) * 100}%`;
      b.style.backgroundImage = `url(${img.currentSrc || img.src})`;
      b.style.backgroundSize = `${(SHEET_W / BOARD_W) * 100}% 100%`;
      b.style.backgroundPosition = `${(l / (SHEET_W - BOARD_W)) * 100}% 0`;
      fan!.appendChild(b);
      return b;
    });
    parent.appendChild(fan);
    img.style.visibility = 'hidden';
    tween = gsap.fromTo(slices, {
      xPercent: (i: number) => ((SHEET_W / 2 - (BOARDS[i] + BOARD_W / 2)) / BOARD_W) * 100,
      rotation: (i: number) => (i - 2.5) * 5,
    }, { xPercent: 0, rotation: 0, duration: 1.2, ease: 'power3.inOut', delay: 0.25, onComplete: () => makeRoom(slices) });
  };
  if (img.complete) start();
  else img.addEventListener('load', start, { once: true });
  return () => {
    img.removeEventListener('load', start);
    resize.disconnect();
    offRoom();
    tween?.kill();
    fan?.remove();
    fan = null;
    img.style.visibility = '';
  };
}
