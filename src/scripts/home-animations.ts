import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const siteFooter = document.querySelector<HTMLElement>('.site-footer');
const sectionLines = Array.from(document.querySelectorAll<HTMLElement>('[data-section-line]'));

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
    .fromTo('.home-about p', { opacity: 0, y: 20 }, {
      opacity: 1, y: 0, duration: 0.8, stagger: 0.18, ease: 'power2.out',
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

  gsap.set(els, { opacity: 0, y: 12 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: siteFooter,
      start: 'top 92%',
      once: true,
    },
    defaults: { ease: 'power2.out' },
  });

  if (wordmark) tl.to(wordmark, { opacity: 1, y: 0, duration: 0.5 }, 0);
  if (tagline) tl.to(tagline, { opacity: 1, y: 0, duration: 0.5 }, 0.25);
  if (metaEls.length) {
    tl.to(metaEls, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, 0.15);
  }
};

setupIntroMotion();
setupSectionLines();
setupFooterReveal();
