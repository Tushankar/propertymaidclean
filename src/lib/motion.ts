/**
 * Scroll animation for marketing pages. Markup opts in with data attributes:
 *
 *   data-reveal="up|left|right|scale|pop"   the element animates in when scrolled to
 *   data-stagger="up|left|right|scale|pop"  its children animate in one after another
 *   data-parallax                           an image drifts inside its overflow-hidden frame
 *   data-parallax="hero"                    same, for an image already on screen at load
 *   data-count                              a number counts up (element must hold only that text)
 *   data-progress                           a bar that fills as the page is scrolled
 *
 * Content is visible in the server HTML. Only what is still below the fold when this
 * loads gets hidden, so nothing flashes and the page works without JavaScript.
 */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FROM: Record<string, gsap.TweenVars> = {
  up: { y: 36 },
  left: { x: -48 },
  right: { x: 48 },
  scale: { y: 24, scale: 0.94 },
  pop: { y: 12, scale: 0.8 },
};

export function startPageMotion(root: HTMLElement): () => void {
  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", (context) => {
    const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
    const belowFold = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;

    // Reveals: elements that come into view together are staggered as one group.
    const variants = new Map<HTMLElement, string>();
    all("[data-reveal]").forEach((el) => variants.set(el, el.dataset.reveal || "up"));
    all("[data-stagger]").forEach((group) => {
      Array.from(group.children).forEach((child) =>
        variants.set(child as HTMLElement, group.dataset.stagger || "up")
      );
    });

    const hidden = Array.from(variants.keys()).filter(belowFold);
    hidden.forEach((el) => {
      // CSS transitions would fight the tween, so they are off until it finishes.
      gsap.set(el, { transition: "none", opacity: 0, ...(FROM[variants.get(el)!] ?? FROM.up) });
    });

    ScrollTrigger.batch(hidden, {
      start: "top 90%",
      once: true,
      onEnter: (batch) =>
        context.add(() => {
          gsap.to(batch, {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: "power3.out",
            stagger: { amount: Math.min(0.6, (batch.length - 1) * 0.09) },
            clearProps: "transform,opacity,transition",
          });
        }),
    });

    all("[data-count]").filter(belowFold).forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () =>
          context.add(() => {
            const node = el.firstChild;
            const text = node?.nodeValue ?? "";
            const target = Number(text);
            if (!node || !Number.isInteger(target) || target <= 0) return;
            const counter = { value: 0 };
            gsap.to(counter, {
              value: target,
              duration: 1.4,
              ease: "power2.out",
              onUpdate: () => {
                node.nodeValue = String(Math.round(counter.value));
              },
              onInterrupt: () => {
                node.nodeValue = text;
              },
            });
          }),
      });
    });

    all("[data-parallax]").forEach((el) => {
      const isHero = el.dataset.parallax === "hero";
      gsap.fromTo(
        el,
        isHero ? { yPercent: 0, scale: 1 } : { yPercent: -3, scale: 1.08 },
        {
          yPercent: isHero ? 6 : 3,
          scale: isHero ? 1.12 : 1.08,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement,
            start: isHero ? "top 15%" : "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );
    });

    all("[data-progress]").forEach((bar) => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } }
      );
    });
  });

  // Opening an FAQ or loading an image changes page height, which moves every trigger.
  let timer: number | undefined;
  const observer = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
  });
  observer.observe(root);

  return () => {
    window.clearTimeout(timer);
    observer.disconnect();
    media.revert();
  };
}
