import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildContourDataUrl } from '../contour';
import {
  ARTIST_CARDS,
  ArtistCard,
  hitTestArtist,
  MODEL_ALT,
  MODEL_IMAGE_URL,
} from '../specs';
import {
  MotionCapability,
  computeNormalizedTilt,
  createOrientationBaseline,
  detectMotionCapability,
  requestIosMotionPermission,
  resetOrientationBaseline,
} from '../utils/orientationParallax';

type Tier = 'L' | 'S' | 'P';

interface LayoutState {
  tier: Tier;
  s: number;
  fx: number;
  fy: number;
  k: number;
  tagx: number;
}

interface CardPopupState {
  card: ArtistCard;
  x: number;
  y: number;
  mobileBottom: boolean;
}

const SLICE_OFFSETS = [-86, 112, -54, 128, -96, 68];

export const HeroSection: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const texRef = useRef<HTMLDivElement>(null);
  const chevWrapRef = useRef<HTMLDivElement>(null);
  const chevTRRef = useRef<SVGSVGElement>(null);
  const chevTRInnerRef = useRef<SVGGElement>(null);
  const chevLRef = useRef<SVGSVGElement>(null);
  const chevLInnerRef = useRef<SVGGElement>(null);
  const wmLeftRef = useRef<HTMLDivElement>(null);
  const wmRightRef = useRef<HTMLDivElement>(null);
  const bandLeftRef = useRef<HTMLSpanElement>(null);
  const bandRightRef = useRef<HTMLSpanElement>(null);
  const sliceLeftRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const sliceRightRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const g1Ref = useRef<HTMLDivElement>(null);
  const g2Ref = useRef<HTMLDivElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const decoWrapRef = useRef<HTMLDivElement>(null);
  const decoRef = useRef<SVGSVGElement>(null);
  const tagsRef = useRef<HTMLDivElement>(null);
  const tag1Ref = useRef<HTMLButtonElement>(null);
  const tag2Ref = useRef<HTMLButtonElement>(null);
  const bracketsRef = useRef<SVGSVGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const modelParallaxYRef = useRef<number>(0);

  const curTiltRef = useRef({ x: 0, y: 0 });
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const orientationBaselineRef = useRef(createOrientationBaseline());

  const ldWordRef = useRef<HTMLDivElement>(null);
  const ldChRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const ldBarRef = useRef<HTMLDivElement>(null);
  const ldStripRefs = useRef<Array<HTMLDivElement | null>>([]);

  const layoutRef = useRef<LayoutState>({
    tier: 'L',
    s: 1,
    fx: 0,
    fy: 0,
    k: 1,
    tagx: 0,
  });
  const reducedMotionRef = useRef<boolean>(false);

  const [tier, setTier] = useState<Tier>('L');
  const [tagx, setTagx] = useState(0);
  const [showLoader, setShowLoader] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [showSlices, setShowSlices] = useState(true);
  const [tipCard, setTipCard] = useState<ArtistCard | null>(null);
  const [popupState, setPopupState] = useState<CardPopupState | null>(null);
  const [motionCapability, setMotionCapability] = useState<MotionCapability>('unavailable');

  const contourUrl = useMemo(() => buildContourDataUrl(), []);

  const applyParallaxTransforms = useCallback(() => {
    const modelEl = modelRef.current;
    const stage = stageRef.current;
    if (!stage) return;

    const s = Math.max(0.2, layoutRef.current.s);

    const setLayerTranslate3d = (el: HTMLElement | null, dx: number, dy: number) => {
      if (!el) return;
      el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0px)`;
    };

    if (reducedMotionRef.current) {
      modelParallaxYRef.current = 0;
      setLayerTranslate3d(bgLayerRef.current, 0, 0);
      setLayerTranslate3d(texRef.current, 0, 0);
      setLayerTranslate3d(chevWrapRef.current, 0, 0);
      setLayerTranslate3d(decoWrapRef.current, 0, 0);
      setLayerTranslate3d(tagsRef.current, 0, 0);
      setLayerTranslate3d(wmLeftRef.current, 0, 0);
      setLayerTranslate3d(wmRightRef.current, 0, 0);
      setLayerTranslate3d(cardRef.current, 0, 0);
      setLayerTranslate3d(modelEl, 0, 0);
      return;
    }

    // Scroll-based vertical parallax on the portrait (universal fallback & desktop behavior)
    const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
    const heroH = Math.max(1, stage.clientHeight || window.innerHeight);
    const clampedScroll = Math.min(heroH, scrollY);
    const scrollFrameDy = (clampedScroll * 0.24) / s;
    modelParallaxYRef.current = scrollFrameDy;

    const tx = curTiltRef.current.x;
    const ty = curTiltRef.current.y;

    // 1. BACKGROUND (Largest movement range, outer viewport px)
    setLayerTranslate3d(bgLayerRef.current, tx * 18, ty * 13);
    setLayerTranslate3d(texRef.current, tx * 24, ty * 18);

    // 2. DECORATIVE ELEMENTS (Medium movement range inside 1440x900 frame)
    setLayerTranslate3d(chevWrapRef.current, (tx * 13) / s, (ty * 10) / s);
    setLayerTranslate3d(decoWrapRef.current, (tx * 11) / s, (ty * 8.5) / s);
    setLayerTranslate3d(tagsRef.current, (tx * 11) / s, (ty * 8.5) / s);
    setLayerTranslate3d(wmLeftRef.current, (tx * 10) / s, (ty * 7.5) / s);
    setLayerTranslate3d(wmRightRef.current, (tx * 10) / s, (ty * 7.5) / s);
    setLayerTranslate3d(cardRef.current, tx * 7, ty * 5);

    // 3. FOREGROUND PORTRAIT (Smallest range, opposite polarity to background for depth)
    const modelTiltX = (-tx * 6) / s;
    const modelTiltY = (-ty * 4) / s;
    setLayerTranslate3d(modelEl, modelTiltX, scrollFrameDy + modelTiltY);
  }, []);

  // Recompute 1440x900 design frame scaling & HUD layout tiers
  useEffect(() => {
    const computeLayout = () => {
      const stage = stageRef.current;
      if (!stage) return;

      const vw = stage.clientWidth || window.innerWidth;
      const vh = stage.clientHeight || window.innerHeight;
      const aspect = vw / Math.max(1, vh);
      const root = document.documentElement;

      let nextTier: Tier = 'L';
      let s = 1;
      let fx = 0;
      let fy = 0;
      let k = 1;
      let wmTop = 108;
      let wmFs = 272;
      let clx = 0;
      let crx = 0;
      let nextTagx = 0;

      if (aspect >= 1.05 && vh >= 560) {
        nextTier = 'L';
        stage.setAttribute('data-tier', 'L');
        s = vw / 1440;
        fx = 0;
        fy = aspect > 1.6 ? 0 : vh - 900 * s;
        k = Math.min(vw / 1440, vh / 900);
        root.style.setProperty('--k', String(k));
      } else if (aspect >= 1.05) {
        nextTier = 'S';
        stage.setAttribute('data-tier', 'S');
        s = vh / 900;
        fx = 0.64 * vw - 732 * s;
        fy = 0;
        k = s;
        const colw = Math.max(190, Math.min(330, fx + 332 * s - 32));
        root.style.setProperty('--k', String(k));
        root.style.setProperty('--colw', `${colw}px`);

        const colR = 16 + colw;
        const winL = (colR + 16 - fx) / s;
        const winR = (vw - 16 - fx) / s;
        const leftSpace = Math.max(80, 597 - winL);
        const rightSpace = Math.max(80, winR - 897);
        wmFs = 272 * Math.min(1, leftSpace / (1.95 * 272), rightSpace / (1.24 * 272));
        wmTop = 131 - 0.107 * wmFs;

        clx = -fx / s;
        crx = (vw - fx) / s - 1440;
        nextTagx = Math.max(0, (colR - fx) / s + 16 / s - 255);
      } else {
        nextTier = 'P';
        stage.setAttribute('data-tier', 'P');
        k = Math.min(1, vw / 900);
        root.style.setProperty('--k', String(k));

        const introH = cardRef.current ? cardRef.current.getBoundingClientRect().height : 72;
        root.style.setProperty('--card-h', `${introH}px`);

        const stackBottom = 56 + introH + 20;
        s = Math.max(
          0.2,
          Math.min(vw / 420, (vh - stackBottom) / 845, (vw / 900) * 1.9)
        );
        fx = vw / 2 - 730 * s;
        fy = vh - 900 * s;

        const winL = (16 - fx) / s;
        const winR = (vw - 16 - fx) / s;
        const leftSpace = Math.max(80, 597 - winL);
        const rightSpace = Math.max(80, winR - 897);
        wmFs = 272 * Math.min(1, leftSpace / (1.95 * 272), rightSpace / (1.24 * 272));
        wmTop = 131 - 0.107 * wmFs;

        clx = -fx / s;
        crx = (vw - fx) / s - 1440;
        nextTagx = Math.max(0, (0 - fx) / s + 16 / s - 255);
      }

      root.style.setProperty('--s', String(s));
      root.style.setProperty('--fx', `${fx}px`);
      root.style.setProperty('--fy', `${fy}px`);
      root.style.setProperty('--wm-top', `${wmTop}px`);
      root.style.setProperty('--wm-fs', `${wmFs}px`);
      root.style.setProperty('--clx', `${clx}px`);
      root.style.setProperty('--crx', `${crx}px`);
      root.style.setProperty('--tagx', `${nextTagx}px`);
      root.style.setProperty('--tag-fs', `${Math.max(11, 11 / s)}px`);
      root.style.setProperty('--tag-h', `${Math.max(21, 22 / s)}px`);

      layoutRef.current = { tier: nextTier, s, fx, fy, k, tagx: nextTagx };
      setTier(nextTier);
      setTagx(nextTagx);
    };

    computeLayout();
    window.addEventListener('resize', computeLayout);
    return () => window.removeEventListener('resize', computeLayout);
  }, []);

  // Scroll-based vertical parallax & reduced-motion detection
  useEffect(() => {
    const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    let rafId = 0;

    const syncMotionCapability = () => {
      const reduced = Boolean(mq?.matches);
      reducedMotionRef.current = reduced;
      setMotionCapability((prev) => {
        if (reduced) return 'unavailable';
        if (prev === 'granted' || prev === 'denied') return prev;
        return detectMotionCapability(reduced);
      });
    };

    const updateScroll = () => {
      rafId = 0;
      applyParallaxTransforms();
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    const onReduceChange = () => {
      syncMotionCapability();
      if (reducedMotionRef.current) {
        curTiltRef.current = { x: 0, y: 0 };
        targetTiltRef.current = { x: 0, y: 0 };
      }
      applyParallaxTransforms();
    };

    syncMotionCapability();
    applyParallaxTransforms();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    if (mq) {
      mq.addEventListener('change', onReduceChange);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (mq) {
        mq.removeEventListener('change', onReduceChange);
      }
    };
  }, [applyParallaxTransforms]);

  // Opening sequence & asset readiness
  useEffect(() => {
    const reduce =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reducedMotionRef.current = reduce;

    const finishImmediately = () => {
      document.documentElement.classList.remove('js-anim');
      document.documentElement.classList.add('done');
      setShowLoader(false);
      setShowSlices(false);
    };

    if (reduce) {
      finishImmediately();
      return;
    }

    let cancelled = false;
    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timers.push(id);
      return id;
    };

    schedule(() => {
      finishImmediately();
    }, 5000);

    ldChRefs.current.forEach((ch, i) => {
      if (!ch) return;
      schedule(() => {
        ch.animate(
          [
            { opacity: 0, offset: 0 },
            { opacity: 1, offset: 0.3 },
            { opacity: 0.2, offset: 0.5 },
            { opacity: 1, offset: 1 },
          ],
          { duration: 200, easing: 'steps(4, end)', fill: 'forwards' }
        );
      }, 40 + i * 70);
    });

    const firstCh = ldChRefs.current[0];
    if (firstCh) {
      schedule(() => {
        firstCh.animate(
          [
            { transform: 'translate(0px, 0px)' },
            { transform: 'translate(-6px, -4px)' },
          ],
          { duration: 60, fill: 'forwards' }
        );
      }, 300);
      schedule(() => {
        firstCh.animate(
          [
            { transform: 'translate(-6px, -4px)' },
            { transform: 'translate(0px, 0px)' },
          ],
          { duration: 60, fill: 'forwards' }
        );
      }, 360);
    }

    if (ldBarRef.current) {
      ldBarRef.current.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(0.8)' }],
        { duration: 420, easing: 'cubic-bezier(0.3, 0.6, 0.3, 1)', fill: 'forwards' }
      );
    }

    const loadImg = (url: string): Promise<void> =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = url;
      });

    const minDelay = new Promise<void>((resolve) => {
      schedule(() => resolve(), 420);
    });

    const fontsReady = Promise.race([
      document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve(),
      new Promise<void>((resolve) => {
        schedule(() => resolve(), 1500);
      }),
    ]);

    Promise.all([loadImg(MODEL_IMAGE_URL), fontsReady, minDelay]).then(() => {
      if (cancelled) return;

      if (ldBarRef.current) {
        ldBarRef.current.animate(
          [{ transform: 'scaleX(0.8)' }, { transform: 'scaleX(1)' }],
          { duration: 90, easing: 'ease-out', fill: 'forwards' }
        );
      }

      schedule(() => {
        if (ldWordRef.current) ldWordRef.current.style.opacity = '0';
        if (ldBarRef.current) ldBarRef.current.style.opacity = '0';

        ldStripRefs.current.forEach((strip, idx) => {
          if (!strip) return;
          const dir = idx % 2 === 0 ? '-104%' : '104%';
          const delay = Math.random() * 170;
          strip.animate(
            [{ transform: 'translateX(0)' }, { transform: `translateX(${dir})` }],
            {
              duration: 260,
              delay,
              easing: 'cubic-bezier(0.7, 0, 0.3, 1)',
              fill: 'forwards',
            }
          );
        });

        schedule(() => {
          if (wmLeftRef.current) wmLeftRef.current.style.opacity = '1';
          if (wmRightRef.current) wmRightRef.current.style.opacity = '1';
          if (bandLeftRef.current) bandLeftRef.current.style.opacity = '0';
          if (bandRightRef.current) bandRightRef.current.style.opacity = '0';

          const animateSlice = (sliceEl: HTMLSpanElement | null, j: number) => {
            if (!sliceEl) return;
            const startX = SLICE_OFFSETS[j % SLICE_OFFSETS.length];
            const overshootX = -0.25 * startX;
            sliceEl.animate(
              [
                { opacity: 0, transform: `translateX(${startX}px)`, offset: 0 },
                { opacity: 1, transform: `translateX(${overshootX}px)`, offset: 0.6 },
                { opacity: 1, transform: 'translateX(0px)', offset: 1 },
              ],
              {
                duration: 360,
                delay: j * 24,
                easing: 'steps(5, end)',
                fill: 'forwards',
              }
            );
          };

          sliceLeftRefs.current.forEach(animateSlice);
          sliceRightRefs.current.forEach(animateSlice);
        }, 60);

        schedule(() => {
          if (bandLeftRef.current) bandLeftRef.current.style.opacity = '1';
          if (bandRightRef.current) bandRightRef.current.style.opacity = '1';
        }, 440);

        schedule(() => {
          setShowSlices(false);
        }, 520);

        schedule(() => {
          if (modelRef.current) {
            modelRef.current.animate(
              [
                { opacity: 0, filter: 'brightness(1.9) contrast(0.6)' },
                { opacity: 1, filter: 'brightness(1) contrast(1)' },
              ],
              {
                duration: 420,
                easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
                fill: 'forwards',
              }
            );
          }
        }, 120);

        schedule(() => {
          if (chevLRef.current) chevLRef.current.style.opacity = '1';
          if (chevLInnerRef.current) {
            chevLInnerRef.current.animate(
              [
                { transform: 'translateX(-420px)' },
                { transform: 'translateX(0px)' },
              ],
              {
                duration: 520,
                easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
                fill: 'forwards',
              }
            );
          }
        }, 180);

        schedule(() => {
          if (chevTRRef.current) chevTRRef.current.style.opacity = '1';
          if (chevTRInnerRef.current) {
            chevTRInnerRef.current.animate(
              [
                { transform: 'translateX(420px)' },
                { transform: 'translateX(0px)' },
              ],
              {
                duration: 520,
                easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
                fill: 'forwards',
              }
            );
          }
        }, 240);

        const settleOrder: Array<{
          el: HTMLElement | SVGElement | null;
          dy: number;
        }> = [
          { el: document.querySelector('.hud-logo') as HTMLElement | null, dy: 8 },
          { el: document.querySelector('.hud-nav') as HTMLElement | null, dy: 0 },
          { el: decoRef.current, dy: 8 },
          { el: g1Ref.current, dy: 8 },
          { el: g2Ref.current, dy: 8 },
          { el: tag1Ref.current, dy: 8 },
          { el: tag2Ref.current, dy: 8 },
          { el: bracketsRef.current, dy: 8 },
          { el: cardRef.current, dy: 14 },
        ];

        settleOrder.forEach((item, idx) => {
          schedule(() => {
            const target = item.el;
            if (!target) return;
            if (item.dy === 0) {
              const anim = target.animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: 900,
                easing: 'cubic-bezier(0.16, 0.84, 0.24, 1)',
                fill: 'forwards',
              });
              anim.onfinish = () => {
                target.style.opacity = '1';
                anim.cancel();
              };
            } else {
              const anim = target.animate(
                [
                  { opacity: 0, transform: `translateY(${item.dy}px)` },
                  { opacity: 1, transform: 'translateY(0px)' },
                ],
                {
                  duration: 900,
                  easing: 'cubic-bezier(0.16, 0.84, 0.24, 1)',
                  fill: 'forwards',
                }
              );
              anim.onfinish = () => {
                target.style.opacity = '1';
                anim.cancel();
              };
            }
          }, 360 + idx * 55);
        });

        schedule(() => {
          document.documentElement.classList.add('done');
          setShowLoader(false);
        }, 700);
      }, 90);
    });

    return () => {
      cancelled = true;
      timers.forEach((id) => clearTimeout(id));
    };
  }, []);

  // DeviceOrientation spatial parallax (active only when granted, hero visible, tab active, and reduced motion off)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || motionCapability !== 'granted' || reducedMotionRef.current) {
      return;
    }

    let pRaf = 0;
    let lastT = 0;
    let listening = false;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;

    const tickParallax = (now: number) => {
      pRaf = 0;
      if (reducedMotionRef.current) {
        curTiltRef.current = { x: 0, y: 0 };
        applyParallaxTransforms();
        return;
      }

      const dt = lastT ? Math.min(64, now - lastT) : 16;
      lastT = now;

      const alpha = 1 - Math.exp(-dt / 150);
      const cur = curTiltRef.current;
      const target = targetTiltRef.current;
      cur.x += (target.x - cur.x) * alpha;
      cur.y += (target.y - cur.y) * alpha;

      if (Math.hypot(target.x - cur.x, target.y - cur.y) < 0.0008) {
        cur.x = target.x;
        cur.y = target.y;
        applyParallaxTransforms();
        lastT = 0;
        return;
      }

      applyParallaxTransforms();
      pRaf = requestAnimationFrame(tickParallax);
    };

    const startParallaxLoop = () => {
      if (reducedMotionRef.current) return;
      if (!pRaf) {
        lastT = performance.now();
        pRaf = requestAnimationFrame(tickParallax);
      }
    };

    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (reducedMotionRef.current) return;
      const next = computeNormalizedTilt(e.beta, e.gamma, orientationBaselineRef.current);
      if (!next) return;

      const delta = Math.hypot(
        next.x - targetTiltRef.current.x,
        next.y - targetTiltRef.current.y
      );
      if (delta < 0.001 && Math.hypot(next.x - curTiltRef.current.x, next.y - curTiltRef.current.y) < 0.001) {
        return;
      }

      targetTiltRef.current = next;
      startParallaxLoop();
    };

    const onOrientationChange = () => {
      resetOrientationBaseline(orientationBaselineRef.current);
      targetTiltRef.current = { x: 0, y: 0 };
      startParallaxLoop();
    };

    const attachSensor = () => {
      if (listening) return;
      resetOrientationBaseline(orientationBaselineRef.current);
      window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
      window.addEventListener('orientationchange', onOrientationChange);
      listening = true;
    };

    const detachSensor = (resetTarget: boolean) => {
      if (listening) {
        window.removeEventListener('deviceorientation', onDeviceOrientation);
        window.removeEventListener('orientationchange', onOrientationChange);
        listening = false;
      }
      if (resetTarget) {
        targetTiltRef.current = { x: 0, y: 0 };
        if (Math.hypot(curTiltRef.current.x, curTiltRef.current.y) > 0.001) {
          startParallaxLoop();
        }
      }
    };

    const syncListenerState = () => {
      if (isHeroVisible && isTabVisible && !reducedMotionRef.current) {
        attachSensor();
      } else {
        detachSensor(!isHeroVisible);
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isHeroVisible = entry.isIntersecting;
              syncListenerState();
            },
            { threshold: 0.05 }
          )
        : null;

    if (observer) {
      observer.observe(stage);
    }

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncListenerState();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    syncListenerState();

    return () => {
      if (pRaf) cancelAnimationFrame(pRaf);
      detachSensor(false);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (observer) observer.disconnect();
    };
  }, [motionCapability, applyParallaxTransforms]);

  // Click hit-test & hover detail tip (no mouse-controlled movement)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let isPointerDown = false;
    let downX = 0;
    let downY = 0;

    const toFrameCoords = (clientX: number, clientY: number) => {
      const rect = stage.getBoundingClientRect();
      const { s, fx, fy } = layoutRef.current;
      return {
        x: (clientX - rect.left - fx) / s,
        y: (clientY - rect.top - fy) / s,
      };
    };

    const positionTip = (clientX: number, clientY: number) => {
      const tip = tipRef.current;
      if (!tip) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = tip.offsetWidth || 150;
      const h = tip.offsetHeight || 50;

      let left = clientX + 18;
      let top = clientY + 16;
      if (left + w > vw - 12) left = clientX - w - 18;
      if (top + h > vh - 12) top = clientY - h - 16;
      left = Math.max(8, left);
      top = Math.max(8, top);

      tip.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    };

    const onPointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;

      const rect = stage.getBoundingClientRect();
      const insideHero =
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom &&
        e.clientX >= rect.left &&
        e.clientX <= rect.right;

      if (!insideHero) {
        setTipCard(null);
        stage.style.cursor = 'crosshair';
        return;
      }

      const pt = toFrameCoords(e.clientX, e.clientY);
      const hit = hitTestArtist(pt.x, pt.y - modelParallaxYRef.current);
      if (hit) {
        stage.style.cursor = 'pointer';
        setTipCard((prev) => (prev?.id === hit.id ? prev : hit));
        positionTip(e.clientX, e.clientY);
      } else {
        stage.style.cursor = 'crosshair';
        setTipCard(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasDown = isPointerDown;
      isPointerDown = false;
      if (!wasDown) return;

      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 10) return;

      const targetEl = e.target as HTMLElement | null;
      if (
        targetEl &&
        (targetEl.closest('#spec') ||
          targetEl.closest('.hud-nav') ||
          targetEl.closest('.hud-logo') ||
          targetEl.closest('.kit-tag') ||
          targetEl.closest('.motion-enable-btn'))
      ) {
        return;
      }

      const pt = toFrameCoords(e.clientX, e.clientY);
      const hit = hitTestArtist(pt.x, pt.y - modelParallaxYRef.current);
      if (hit) {
        setPopupState({
          card: hit,
          x: e.clientX,
          y: e.clientY,
          mobileBottom: window.innerWidth < 640,
        });
      } else {
        setPopupState(null);
      }
    };

    const onPointerLeave = () => {
      setTipCard(null);
      stage.style.cursor = 'crosshair';
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPopupState(null);
      }
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    stage.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      stage.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleEnableMotion = async () => {
    const result = await requestIosMotionPermission();
    setMotionCapability(result);
  };

  const openCardFromElement = (card: ArtistCard, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    setPopupState({
      card,
      x: rect.right,
      y: rect.top + rect.height / 2,
      mobileBottom: window.innerWidth < 640,
    });
  };

  const popupStyle = useMemo<React.CSSProperties>(() => {
    if (!popupState) return {};
    if (popupState.mobileBottom) {
      return {
        left: 'calc(50% - 130px)',
        bottom: '16px',
        top: 'auto',
      };
    }
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
    const w = 260;
    const h = 166;
    let left = popupState.x + 20;
    if (left + w > vw - 16) {
      left = Math.max(16, popupState.x - w - 20);
    }
    const top = Math.max(16, Math.min(vh - h - 16, popupState.y - h / 2));
    return {
      left: `${left}px`,
      top: `${top}px`,
    };
  }, [popupState]);

  const leader1 = `M${403 + tagx} 411 H${Math.max(403 + tagx + 12, 512)} L682 305`;
  const leader2 = `M${416 + tagx} 465 H${Math.max(416 + tagx + 12, 537)} L627 495`;

  return (
    <section id="hero" className="hero-section">
      <div id="stage" ref={stageRef} data-tier={tier} aria-label="MONI artist hero">
        {/* Light-grey background composition layer */}
        <div ref={bgLayerRef} className="hero-bg-layer" aria-hidden="true" />

        {/* Contour texture */}
        <div
          ref={texRef}
          className="tex"
          style={{ backgroundImage: `url("${contourUrl}")` }}
          aria-hidden="true"
        />

        {/* 1440x900 Design Frame */}
        <div id="frame">
          {/* Chevrons (behind wordmark) */}
          <div className="chev-wrap" ref={chevWrapRef} aria-hidden="true">
            <svg
              id="chevTR"
              ref={chevTRRef}
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
            >
              <g ref={chevTRInnerRef}>
                <polygon points="560,-400 723,-400 1515,195 1352,195" />
              </g>
            </svg>
            <svg
              id="chevL"
              ref={chevLRef}
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
            >
              <g ref={chevLInnerRef}>
                <polygon points="-54,462 101,462 281,642 281,660 -60,926 -60,792 134,636" />
              </g>
            </svg>
          </div>

          {/* Left Wordmark Half: MO */}
          <div id="wm-left" className="wm-half" ref={wmLeftRef} aria-hidden="true">
            <span className="band" ref={bandLeftRef}>
              MO
            </span>
            {showSlices &&
              [0, 1, 2, 3, 4, 5].map((j) => (
                <span
                  key={j}
                  className="slice"
                  ref={(el) => {
                    sliceLeftRefs.current[j] = el;
                  }}
                  style={{
                    clipPath: `inset(${(j / 6) * 100}% 0 ${((5 - j) / 6) * 100}% 0)`,
                  }}
                >
                  MO
                </span>
              ))}

            <div className="glass g1 rv" ref={g1Ref} />
          </div>

          {/* Model Portrait in the middle */}
          <div id="model" ref={modelRef}>
            <img src={MODEL_IMAGE_URL} alt={MODEL_ALT} />
          </div>

          {/* Right Wordmark Half: NI */}
          <div id="wm-right" className="wm-half" ref={wmRightRef} aria-hidden="true">
            <span className="band" ref={bandRightRef}>
              NI
            </span>
            {showSlices &&
              [0, 1, 2, 3, 4, 5].map((j) => (
                <span
                  key={j}
                  className="slice"
                  ref={(el) => {
                    sliceRightRefs.current[j] = el;
                  }}
                  style={{
                    clipPath: `inset(${(j / 6) * 100}% 0 ${((5 - j) / 6) * 100}% 0)`,
                  }}
                >
                  NI
                </span>
              ))}

            <div className="glass g2 rv" ref={g2Ref}>
              <svg
                className="g2-chamfer"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <line
                  x1="100"
                  y1="0"
                  x2="0"
                  y2="100"
                  stroke="rgba(255,255,255,0.75)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <div className="g2-hatch" />
            </div>
          </div>

          {/* Decorative SVG */}
          <div className="deco-wrap" ref={decoWrapRef} aria-hidden="true">
            <svg id="deco" ref={decoRef} className="rv" viewBox="0 0 1440 900">
              <g className="leader-lines" strokeOpacity="0.75">
                <path d={leader1} vectorEffect="non-scaling-stroke" />
                <path d={leader2} vectorEffect="non-scaling-stroke" />
              </g>

              <line
                x1="282"
                y1="626"
                x2="462"
                y2="497"
                strokeOpacity="0.55"
                vectorEffect="non-scaling-stroke"
              />

              {[
                [265, 83],
                [980, 433],
                [1188, 578],
              ].map(([cx, cy], idx) => (
                <g key={idx} strokeWidth="1.2" strokeOpacity="0.8">
                  <circle cx={cx} cy={cy} r="7" vectorEffect="non-scaling-stroke" />
                  <line
                    x1={cx - 13}
                    y1={cy}
                    x2={cx + 13}
                    y2={cy}
                    vectorEffect="non-scaling-stroke"
                  />
                  <line
                    x1={cx}
                    y1={cy - 13}
                    x2={cx}
                    y2={cy + 13}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              ))}
            </svg>
          </div>

          {/* Track Tags & Corner Brackets */}
          <div id="tags" ref={tagsRef}>
            <div className="tags-shift">
              <button
                type="button"
                ref={tag1Ref}
                className="kit-tag kit-tag-1 rv"
                onClick={(e) => openCardFromElement(ARTIST_CARDS.sets, e.currentTarget)}
              >
                TRK 01 / SETS
              </button>
              <button
                type="button"
                ref={tag2Ref}
                className="kit-tag kit-tag-2 rv"
                onClick={(e) => openCardFromElement(ARTIST_CARDS.releases, e.currentTarget)}
              >
                TRK 02 / RELEASES
              </button>

              <svg
                ref={bracketsRef}
                className="tag-brackets rv"
                viewBox="0 0 1440 900"
                aria-hidden="true"
              >
                <path d="M281 403 V393 H291" vectorEffect="non-scaling-stroke" />
                <path d="M255 457 V447 H265" vectorEffect="non-scaling-stroke" />
                <path d="M396 409 V419 H386" vectorEffect="non-scaling-stroke" />
                <path d="M409 463 V473 H399" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </div>
        </div>

        {/* Unboxed Upper-Left Artist Introduction */}
        <div ref={cardRef} className="hero-intro rv" aria-label="Artist introduction">
          <p className="intro-eyebrow">Electronic Artist · DJ</p>
          <h1 className="intro-headline">
            Built for the late night.
            <br />
            Mixed in real time.
          </h1>
        </div>

        {/* iOS DeviceOrientation Permission Control (rendered only where required) */}
        {motionCapability === 'prompt' && (
          <button
            type="button"
            className="motion-enable-btn"
            onClick={handleEnableMotion}
            aria-label="Enable motion experience for device tilt spatial parallax"
          >
            <svg
              className="motion-enable-icon"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="3.5"
                y="1.5"
                width="9"
                height="13"
                rx="1"
                stroke="currentColor"
                strokeWidth="1.25"
              />
              <path
                d="M1.5 6.5C0.8 7.4 0.8 8.6 1.5 9.5M14.5 6.5C15.2 7.4 15.2 8.6 14.5 9.5"
                stroke="#E0313F"
                strokeWidth="1.25"
                strokeLinecap="square"
              />
            </svg>
            <span>ENABLE MOTION EXPERIENCE</span>
          </button>
        )}

        {/* Hover Tip */}
        <div
          id="tip"
          ref={tipRef}
          className={tipCard ? 'on' : undefined}
          aria-hidden="true"
        >
          <div className="tip-title">{tipCard ? tipCard.title : ''}</div>
          <div className="tip-sub">
            CLICK TO VIEW<span>[INFO]</span>
          </div>
        </div>

        {/* Info Card */}
        <div
          id="spec"
          className={popupState ? 'on' : undefined}
          style={popupStyle}
          role="dialog"
          aria-label={popupState ? popupState.card.title : 'Artist details'}
          aria-hidden={!popupState}
        >
          {popupState && (
            <>
              <div className="spec-head">
                <span className="spec-sq" aria-hidden="true" />
                <h2 className="spec-title">{popupState.card.title}</h2>
              </div>
              <button
                type="button"
                className="spec-close"
                aria-label="Close details"
                onClick={() => setPopupState(null)}
              >
                ×
              </button>
              <ul className="spec-list">
                {popupState.card.lines.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Opening Loader */}
        {showLoader && (
          <div id="ld" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="ld-strip"
                ref={(el) => {
                  ldStripRefs.current[i] = el;
                }}
                style={{ top: `${i * 10}%` }}
              />
            ))}
            <div className="ld-word" ref={ldWordRef}>
              {['M', 'O', 'N', 'I'].map((ch, i) => (
                <span
                  key={i}
                  className="ld-ch"
                  ref={(el) => {
                    ldChRefs.current[i] = el;
                  }}
                >
                  {i === 0 && <span className="ld-ghost">M</span>}
                  {ch}
                </span>
              ))}
            </div>
            <div className="ld-bar" ref={ldBarRef} />
          </div>
        )}
      </div>
    </section>
  );
};
