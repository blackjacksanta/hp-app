import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, AudioLines } from 'lucide-react';
import {
  EditionOption,
  FINISH_OPTIONS,
  FinishOption,
  STORY_CHAPTERS,
} from './data/voidData';
import { scrollState } from './state/scrollState';
import { SceneStage } from './components/three/SceneStage';
import { MinimalNav } from './components/ui/MinimalNav';
import { PerformanceSpecs } from './components/sections/PerformanceSpecs';
import { CartItem, PurchaseSection } from './components/sections/PurchaseSection';

gsap.registerPlugin(ScrollTrigger);

function computeTimelineValues(progress: number) {
  const chapterIndex = Math.min(
    STORY_CHAPTERS.length - 1,
    Math.floor(progress * STORY_CHAPTERS.length)
  );

  let explode = 0;
  if (progress >= 0.23 && progress < 0.36) {
    explode = (progress - 0.23) / 0.13;
  } else if (progress >= 0.36 && progress < 0.52) {
    explode = 1;
  } else if (progress >= 0.52 && progress < 0.62) {
    explode = 1 - ((progress - 0.52) / 0.10) * 0.25;
  } else if (progress >= 0.62 && progress < 0.72) {
    explode = 0.75 * (1 - (progress - 0.62) / 0.10);
  }

  let soundWaves = 0;
  if (progress >= 0.60 && progress < 0.65) {
    soundWaves = (progress - 0.60) / 0.05;
  } else if (progress >= 0.65 && progress < 0.76) {
    soundWaves = 1;
  } else if (progress >= 0.76 && progress < 0.81) {
    soundWaves = 1 - (progress - 0.76) / 0.05;
  }

  return {
    chapterIndex,
    explode: Math.max(0, Math.min(1, explode)),
    soundWaves: Math.max(0, Math.min(1, soundWaves)),
  };
}

export function App() {
  const stageRef = useRef<HTMLDivElement>(null);
  const heroTypeRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  const [chapterIndex, setChapterIndex] = useState(0);
  const [selectedFinish, setSelectedFinish] = useState<FinishOption>(FINISH_OPTIONS[0]);
  const [soundOn, setSoundOn] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  useEffect(() => {
    const triggerEl = stageRef.current;
    if (!triggerEl) return;

    const st = ScrollTrigger.create({
      trigger: triggerEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.1,
      onUpdate: (self) => {
        const p = self.progress;
        scrollState.progress = p;
        const { chapterIndex: nextChapter, explode, soundWaves } = computeTimelineValues(p);
        scrollState.chapterIndex = nextChapter;
        scrollState.explode = explode;
        scrollState.soundWaves = soundWaves;

        setChapterIndex((prev) => (prev !== nextChapter ? nextChapter : prev));

        if (heroTypeRef.current) {
          const heroOpacity = Math.max(0, 1 - p * 8.5);
          heroTypeRef.current.style.opacity = String(heroOpacity);
          heroTypeRef.current.style.transform = `translate3d(0, ${-p * 110}px, 0)`;
        }
      },
    });

    return () => st.kill();
  }, []);

  // Subtle ambient harmonic tone toggle
  const toggleSound = () => {
    if (soundOn) {
      oscRef.current?.stop();
      oscRef.current = null;
      setSoundOn(false);
      return;
    }

    try {
      const ctx = audioCtxRef.current ?? new AudioContext();
      audioCtxRef.current = ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 65.41; // Warm C2 sub-harmonic
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      oscRef.current = osc;
      setSoundOn(true);
    } catch {
      setSoundOn(false);
    }
  };

  const handleAddToCart = (edition: EditionOption, finish: FinishOption) => {
    const id = `${edition.id}::${finish.id}`;
    const unitPrice = edition.price + finish.priceDelta;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === id);
      if (existing) {
        return prev.map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id, edition, finish, quantity: 1, unitPrice }];
    });
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const scrollToPurchase = () => {
    document.getElementById('purchase')?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeChapter = STORY_CHAPTERS[chapterIndex] ?? STORY_CHAPTERS[0];
  const showAnnotations = chapterIndex === 3;
  const showConfiguratorDock = chapterIndex === 7;
  const isHero = chapterIndex === 0;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div id="top">
      <MinimalNav
        chapterIndex={chapterIndex}
        cartCount={cartCount}
        onBuyNowClick={scrollToPurchase}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Pinned 8-Chapter WebGL Storytelling Stage */}
      <div id="stage" ref={stageRef} className="stage-wrapper">
        <div className="stage-sticky">
          {/* Enormous "HEAR THE VOID" partially behind the 3D headphones */}
          <div ref={heroTypeRef} className="hero-backdrop-type">
            <div className="hero-backdrop-text">HEAR THE VOID</div>
          </div>

          <div className="canvas-layer">
            <SceneStage finish={selectedFinish} showAnnotations={showAnnotations} />
          </div>

          <div className="hud-layer">
            {isHero ? (
              <div className="hero-footer-bar">
                <div>
                  <div className="hero-product-title">VOID One</div>
                  <div className="hero-product-sub">Wireless over-ear headphones</div>
                </div>

                <div className="scroll-cue">
                  <span className="scroll-circle">
                    <ArrowDown size={13} />
                  </span>
                  <span>Scroll to explore</span>
                </div>

                <button type="button" className="sound-toggle" onClick={toggleSound}>
                  <AudioLines size={15} />
                  <span>{soundOn ? 'Sound on' : 'Sound off'}</span>
                </button>
              </div>
            ) : (
              <div className="chapter-hud">
                <div className="chapter-index-row">
                  <span className="chapter-num">{activeChapter.index}</span>
                  <span className="chapter-rule" />
                  <span className="chapter-sub">{activeChapter.subtitle}</span>
                </div>
                <h2 className="chapter-title">{activeChapter.title}</h2>
                <p className="chapter-desc">{activeChapter.description}</p>
              </div>
            )}

            <div className="progress-rail">
              {STORY_CHAPTERS.map((ch, idx) => (
                <div key={ch.id} className="rail-dot-wrap">
                  <span className={`rail-label ${idx === chapterIndex ? 'active' : ''}`}>
                    {ch.index}
                  </span>
                  <div className={`rail-tick ${idx === chapterIndex ? 'active' : ''}`} />
                </div>
              ))}
            </div>

            {showConfiguratorDock && (
              <div className="config-dock">
                <div className="config-dock-header">
                  <span className="config-dock-title">Anodized Finish</span>
                  <span className="config-dock-code">{selectedFinish.code}</span>
                </div>

                <div className="swatch-row">
                  {FINISH_OPTIONS.map((finish) => (
                    <button
                      key={finish.id}
                      type="button"
                      aria-label={finish.name}
                      className={`swatch-btn ${finish.id === selectedFinish.id ? 'active' : ''}`}
                      style={{ backgroundColor: finish.aluminumHex }}
                      onClick={() => setSelectedFinish(finish)}
                    />
                  ))}
                </div>
                <div
                  style={{
                    marginTop: '14px',
                    fontSize: '12px',
                    color: 'var(--text-silver)',
                  }}
                >
                  {selectedFinish.name}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <PerformanceSpecs />

      <PurchaseSection
        selectedFinish={selectedFinish}
        onSelectFinish={setSelectedFinish}
        cart={cart}
        onAddToCart={handleAddToCart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        cartOpen={cartOpen}
        setCartOpen={setCartOpen}
      />
    </div>
  );
}

export default App;
