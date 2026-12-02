import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const siteFooter = document.querySelector<HTMLElement>('.site-footer');
const appStage = document.querySelector<HTMLElement>('[data-app-stage]');
const appShowcase = document.querySelector<HTMLElement>('[data-app-showcase]');
const appPanels = Array.from(document.querySelectorAll<HTMLElement>('[data-app-panel]'));
const sectionLines = Array.from(document.querySelectorAll<HTMLElement>('[data-section-line]'));

// Sama raja kuin CSS:n `max-width: 760px`.
const PINNED_SHOWCASE_QUERY = '(min-width: 761px) and (prefers-reduced-motion: no-preference)';
const STACKED_SHOWCASE_QUERY = '(max-width: 760px) and (prefers-reduced-motion: no-preference)';
// Pinnattu näyttämö jää näin paljon kiinteän yläpalkin alapuolelle.
const STAGE_GAP_BELOW_HEADER = 16;

const setupIntroMotion = () => {
  if (prefersReducedMotion) return;

  gsap.to('.hero-scroll-link svg', {
    y: 6, duration: 0.65, delay: 1, repeat: 3, yoyo: true, ease: 'sine.inOut',
  });
  gsap.fromTo('.hero-heading', { autoAlpha: 0, y: 18 }, {
    autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out',
  });
  gsap.fromTo('.hero-laptop', { autoAlpha: 0, y: 28 }, {
    autoAlpha: 1, y: 0, duration: 1.1, delay: 0.12, ease: 'power2.out',
  });
  // Ruudun käsialarivit piirtyvät vasemmalta oikealle kuten allekirjoitus.
  gsap.fromTo('.laptop-note > *', { clipPath: 'inset(-30% 100% -30% 0)' }, {
    clipPath: 'inset(-30% 0% -30% 0)', duration: 0.7, delay: 0.95, stagger: 0.4, ease: 'power1.inOut',
  });
  // Esittely tulee esiin, ja lopuksi allekirjoitus piirtyy vasemmalta oikealle.
  gsap.timeline({ scrollTrigger: { trigger: '.home-about', start: 'top 85%', once: true } })
    .fromTo('.home-about p', { autoAlpha: 0, y: 20 }, {
      autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.18, ease: 'power2.out',
    })
    .fromTo('.home-about-signature', { clipPath: 'inset(-20% 100% -20% 0)' }, {
      clipPath: 'inset(-20% 0% -20% 0)', duration: 1.15, ease: 'power1.inOut',
    }, '-=0.2');
};

const setupSectionLines = () => {
  if (sectionLines.length === 0) return;

  if (prefersReducedMotion) {
    gsap.set(sectionLines, { scaleX: 1 });
    return;
  }

  sectionLines.forEach((line) => {
    gsap.set(line, { scaleX: 0 });
    let maxProgress = 0;

    ScrollTrigger.create({
      trigger: line,
      start: 'top bottom',
      end: 'top 40%',
      onUpdate: (self) => {
        if (self.progress > maxProgress) {
          maxProgress = self.progress;
          gsap.set(line, { scaleX: maxProgress });
        }
      },
    });
  });
};

const getSignalLogoParts = (logo: HTMLElement) => {
  const ticks = Array.from(logo.querySelectorAll<SVGRectElement>('[data-logo-signal-tick]'));
  const letterD = logo.querySelector<SVGPathElement>('[data-logo-signal-letter="d"]');
  const letterB = logo.querySelector<SVGPathElement>('[data-logo-signal-letter="b"]');
  const divider = logo.querySelector<SVGRectElement>('[data-logo-signal-divider]');
  const letters = [letterD, letterB].filter((letter): letter is SVGPathElement => Boolean(letter));

  return {
    ticks,
    letterD,
    letterB,
    letters,
    divider,
    all: [...ticks, ...letters, ...(divider ? [divider] : [])],
  };
};

// Jokaisella logolla on oma sisääntulonsa. Aikajana luodaan pysäytettynä, ja
// vierityskohtaus päättää, milloin se soi.
const createLogoReveal = (logo: HTMLElement) => {
  const tl = gsap.timeline({ paused: true });

  // KnitTools vierii sisään oikealta kuin lankakerä.
  if (logo.dataset.logoRoll !== undefined) {
    gsap.set(logo, { autoAlpha: 0, x: 150, rotation: 240, transformOrigin: 'center center' });
    tl.to(logo, { autoAlpha: 1, duration: 0.35, ease: 'none' }, 0);
    tl.to(logo, { x: 0, rotation: 0, duration: 1.6, ease: 'power2.out' }, 0);
    return tl;
  }

  // dBcheckin jakaja, kirjaimet ja tasopalkit nousevat esiin kuin signaali.
  if (logo.dataset.logoSignal !== undefined) {
    const parts = getSignalLogoParts(logo);
    gsap.set(logo, { autoAlpha: 0, scale: 0.94, rotation: -4, transformOrigin: 'center center' });
    gsap.set(parts.divider, { autoAlpha: 0, scaleY: 0.16, transformOrigin: '50% 50%' });
    gsap.set(parts.letterD, { autoAlpha: 0, scale: 0.82, x: 18, transformOrigin: '50% 50%' });
    gsap.set(parts.letterB, { autoAlpha: 0, scale: 0.82, x: -18, transformOrigin: '50% 50%' });
    gsap.set(parts.ticks, { autoAlpha: 0, scaleY: 0.18, transformOrigin: '50% 50%' });
    tl.to(logo, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.78, ease: 'power3.out' }, 0);
    tl.to(parts.divider, { autoAlpha: 1, scaleY: 1, duration: 0.56, ease: 'back.out(1.8)' }, 0.04);
    tl.to(parts.letters, { autoAlpha: 1, scale: 1, x: 0, duration: 0.64, ease: 'back.out(1.7)', stagger: 0.07 }, 0.14);
    tl.to(parts.ticks, { autoAlpha: 1, scaleY: 1, duration: 0.5, ease: 'back.out(2)', stagger: 0.08 }, 0.32);
    return tl;
  }

  // Clocklings hyppää esiin ja heilahtaa jaloillaan kuin heiluri.
  if (logo.dataset.logoClock !== undefined) {
    gsap.set(logo, { autoAlpha: 0, scale: 0.6, rotation: -14, transformOrigin: '50% 85%' });
    tl.to(logo, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(2.2)' }, 0);
    tl.to(logo, { keyframes: { rotation: [0, 6, -4, 2, 0], easeEach: 'sine.inOut' }, duration: 1.1 }, 0.55);
    return tl;
  }

  gsap.set(logo, { autoAlpha: 0, scale: 0.98, transformOrigin: 'center center' });
  tl.to(logo, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, 0);
  return tl;
};

const getPanelParts = (panel: HTMLElement) => {
  const logo = panel.querySelector<HTMLElement>('[data-app-logo]');
  return {
    text: panel.querySelector<HTMLElement>('[data-app-panel-text]'),
    logoStage: panel.querySelector<HTMLElement>('[data-app-panel-logo]'),
    reveal: logo ? createLogoReveal(logo) : null,
  };
};

// Isot näytöt: näyttämö pinnataan, ja paneelit vaihtuvat päällekkäin vierityksen
// mukaan. Uusi paneeli häivytetään edellisen päälle, joten taustaväri liukuu
// sovelluksesta toiseen ilman tummaa välivaihetta.
const setupPinnedShowcase = (stage: HTMLElement, showcase: HTMLElement) => {
  const header = document.querySelector<HTMLElement>('.site-header-inner');
  const topOffset = () => (header?.offsetHeight ?? 0) + STAGE_GAP_BELOW_HEADER;
  const parts = appPanels.map(getPanelParts);
  const last = appPanels.length - 1;
  let active = -1;

  const setActive = (index: number) => {
    if (index === active) return;
    active = index;
    appPanels.forEach((panel, i) => panel.classList.toggle('is-active', i === index));
    parts[index]?.reveal?.play();
  };

  showcase.classList.add('is-pinned');
  // Opacity eikä autoAlpha: piilossa olevien paneelien linkit pysyvät näppäimistön ulottuvilla.
  gsap.set(appPanels.slice(1), { opacity: 0 });

  // Ensimmäinen logo soi jo, kun näyttämö tulee näkyviin, ennen pinnausta.
  ScrollTrigger.create({
    trigger: stage,
    start: 'top 75%',
    once: true,
    onEnter: () => { if (active < 0) setActive(0); },
  });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      pin: true,
      start: () => `top top+=${topOffset()}`,
      end: () => `+=${last * window.innerHeight}`,
      scrub: 0.6,
      snap: { snapTo: 'labels', inertia: false, duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: 'power1.inOut' },
      invalidateOnRefresh: true,
      onUpdate: (self) => setActive(Math.round(self.progress * last)),
      onRefresh: (self) => { if (self.progress > 0) setActive(Math.round(self.progress * last)); },
    },
  });

  tl.addLabel('app-0', 0);
  for (let i = 1; i <= last; i += 1) {
    const at = i - 1;
    const previous = parts[i - 1];
    const next = parts[i];
    if (previous.text) tl.to(previous.text, { opacity: 0, y: -48, duration: 0.35 }, at + 0.1);
    if (previous.logoStage) tl.to(previous.logoStage, { opacity: 0, scale: 0.92, duration: 0.35 }, at + 0.1);
    tl.to(appPanels[i], { opacity: 1, duration: 0.5 }, at + 0.25);
    if (next.text) tl.fromTo(next.text, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.4 }, at + 0.5);
    tl.addLabel(`app-${i}`, i);
  }
  // Aikajanan pituus on täsmälleen paneelien välien määrä, jotta tunnisteet osuvat vierityksen kohtiin.
  tl.set({}, {}, last);

  // Kun näppäimistö siirtää fokuksen piilossa olevaan paneeliin, vieritetään sen kohdalle.
  const onFocusIn = (event: FocusEvent) => {
    const panel = (event.target as Element | null)?.closest<HTMLElement>('[data-app-panel]');
    const index = panel ? appPanels.indexOf(panel) : -1;
    const trigger = tl.scrollTrigger;
    if (index < 0 || index === active || !trigger) return;
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * (index / last), behavior: 'instant' });
  };
  showcase.addEventListener('focusin', onFocusIn);

  return () => {
    showcase.classList.remove('is-pinned');
    appPanels.forEach((panel) => panel.classList.remove('is-active'));
    showcase.removeEventListener('focusin', onFocusIn);
  };
};

// Pienet näytöt: paneelit allekkain, ja kukin tulee esiin vieritettäessä.
const setupStackedShowcase = () => {
  const listeners = new AbortController();
  appPanels.forEach((panel) => {
    const { text, reveal } = getPanelParts(panel);
    const textReveal = text && gsap.fromTo(text, { opacity: 0, y: 24 }, {
      opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', paused: true,
    });
    panel.addEventListener('focusin', () => textReveal?.progress(1), { signal: listeners.signal });

    ScrollTrigger.create({
      trigger: panel,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        textReveal?.play();
        reveal?.play();
      },
    });
  });
  return () => listeners.abort();
};

const setupAppShowcase = () => {
  if (!appStage || !appShowcase || appPanels.length === 0) return;

  // Vähennetyssä liikkeessä paneelit ja logot näkyvät heti allekkain.
  const mm = gsap.matchMedia();
  mm.add(PINNED_SHOWCASE_QUERY, () => {
    const header = document.querySelector<HTMLElement>('.site-header-inner');
    let pinned: gsap.Context | undefined;
    const updateLayout = () => {
      const available = document.documentElement.clientHeight - (header?.offsetHeight ?? 0) - STAGE_GAP_BELOW_HEADER;
      const stageHeight = parseFloat(getComputedStyle(appShowcase).minHeight);
      const fits = stageHeight <= available && appPanels.every((panel) => panel.offsetHeight <= Math.round(stageHeight));
      if (fits === Boolean(pinned)) return;
      if (fits) {
        pinned = gsap.context(() => setupPinnedShowcase(appStage, appShowcase));
      } else {
        pinned?.revert();
        pinned = undefined;
      }
      ScrollTrigger.refresh();
    };
    const observer = new ResizeObserver(updateLayout);
    appPanels.forEach((panel) => observer.observe(panel));
    if (header) observer.observe(header);
    window.addEventListener('resize', updateLayout);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateLayout);
      pinned?.revert();
    };
  });
  mm.add(STACKED_SHOWCASE_QUERY, setupStackedShowcase);
};

const setupLogoMotion = () => {
  if (prefersReducedMotion) return;

  document.querySelectorAll<HTMLElement>('[data-logo-signal]').forEach((logo) => {
    const panel = logo.closest<HTMLElement>('[data-app-panel]');
    const parts = getSignalLogoParts(logo);
    if (!panel || parts.all.length === 0) return;
    let signalTl: gsap.core.Timeline | null = null;

    const playSignal = () => {
      signalTl?.kill();
      gsap.killTweensOf(parts.all);
      gsap.set(parts.all, { autoAlpha: 1, scale: 1, scaleY: 1, x: 0 });

      signalTl = gsap.timeline();
      signalTl.to(parts.ticks, { scaleY: 1.22, duration: 0.14, ease: 'power2.out', stagger: 0.04 }, 0);
      if (parts.letterD) signalTl.to(parts.letterD, { x: -8, duration: 0.18, ease: 'power2.out' }, 0);
      if (parts.letterB) signalTl.to(parts.letterB, { x: 8, duration: 0.18, ease: 'power2.out' }, 0);
      if (parts.divider) signalTl.to(parts.divider, { scaleY: 1.08, duration: 0.16, ease: 'power2.out' }, 0);
      signalTl.to(parts.ticks, { scaleY: 1, duration: 0.36, ease: 'back.out(2.2)', stagger: 0.035 }, 0.12);
      signalTl.to(
        parts.letters,
        { x: 0, duration: 0.46, ease: 'back.out(2.8)', stagger: 0.025 },
        0.14,
      );
      if (parts.divider) signalTl.to(parts.divider, { scaleY: 1, duration: 0.4, ease: 'back.out(2.4)' }, 0.14);
    };

    panel.addEventListener('mouseenter', playSignal);
    panel.addEventListener('focusin', playSignal);
    panel.addEventListener('mouseleave', () => {
      signalTl?.kill();
      signalTl = null;
      gsap.to(parts.ticks, { scaleY: 1, duration: 0.2, ease: 'power2.out', overwrite: true });
      gsap.to(parts.letters, { x: 0, duration: 0.22, ease: 'power2.out', overwrite: true });
      gsap.to(parts.divider, { scaleY: 1, duration: 0.22, ease: 'power2.out', overwrite: true });
    });
  });
};

const setupFooterReveal = () => {
  if (!siteFooter) return;

  const wordmark = siteFooter.querySelector<HTMLElement>('.footer-wordmark');
  const tagline = siteFooter.querySelector<HTMLElement>('.footer-tagline');
  const metaEls = Array.from(siteFooter.querySelectorAll<HTMLElement>('.footer-meta > *'));
  const els = [wordmark, tagline, ...metaEls].filter(Boolean) as HTMLElement[];
  if (els.length === 0) return;

  if (prefersReducedMotion) {
    gsap.set(els, { autoAlpha: 1, y: 0 });
    return;
  }

  gsap.set(els, { autoAlpha: 0, y: 12 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: siteFooter,
      start: 'top 92%',
      once: true,
    },
    defaults: { ease: 'power2.out' },
  });

  if (wordmark) tl.to(wordmark, { autoAlpha: 1, y: 0, duration: 0.5 }, 0);
  if (tagline) tl.to(tagline, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.25);
  if (metaEls.length) {
    tl.to(metaEls, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08 }, 0.15);
  }
};

setupIntroMotion();
setupSectionLines();
setupAppShowcase();
setupLogoMotion();
setupFooterReveal();
