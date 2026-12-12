'use client';

// Site-wide motion, mounted once in layout.tsx. Free tools: GSAP + ScrollTrigger
// (GSAP standard no-charge license) and Lenis (MIT) for smooth wheel scrolling.
// Everything here only adds inline styles / CSS variables: it never rewrites the DOM
// React renders. Skipped entirely when the visitor asks for reduced motion.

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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
        prevent: (node) => !!node.closest('canvas, dialog, [role="dialog"], [data-lenis-prevent]'),
      });
      lenis.on('scroll', ScrollTrigger.update);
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

    if (finePointer) {
      const onMove = (e: PointerEvent) => {
        const el = (e.target as Element).closest<HTMLElement>('.button');
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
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
    }

    return () => {
      cleanups.forEach((f) => f());
      window.removeEventListener('scroll', onScroll);
      bar.remove();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      root.classList.remove('motion-on');
    };
  }, []);

  // Per-page scroll animations: rebuilt on every route change.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    let ctx: gsap.Context | null = null;

    // Wait one frame so the new page is in the DOM.
    const id = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        // Headings rise out of a mask; the italic <em> follows a beat later.
        gsap.utils.toArray<HTMLElement>(HEADINGS).forEach((h) => {
          if (h.closest('.mv-hero, .hero')) return;
          const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
          tl.fromTo(h, { clipPath: 'inset(-10% -10% 100% -10%)', y: 36 }, { clipPath: 'inset(-10% -10% -25% -10%)', y: 0, duration: 1, ease: 'expo.out' });
          const em = h.querySelectorAll('em');
          if (em.length) tl.from(em, { yPercent: 40, opacity: 0, skewX: -8, duration: 0.9, ease: 'expo.out' }, 0.18);
        });

        // Photos drift slower than the page (parallax).
        gsap.utils.toArray<HTMLElement>(PARALLAX).forEach((img) => {
          gsap.fromTo(img, { '--py': '-6%' }, {
            '--py': '6%',
            ease: 'none',
            scrollTrigger: { trigger: img.parentElement ?? img, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });

        // The marquee leans with the scroll speed.
        const track = document.querySelector<HTMLElement>('.mv-marquee-track');
        if (track) {
          const skew = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' });
          ScrollTrigger.create({
            trigger: track,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (s) => skew(gsap.utils.clamp(-12, 12, s.getVelocity() / -150)),
            onLeave: () => skew(0),
            onLeaveBack: () => skew(0),
          });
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
      ctx?.revert();
    };
  }, [pathname]);

  return null;
}
