import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PERFORMANCE_METRICS } from '../../data/voidData';

gsap.registerPlugin(ScrollTrigger);

export function PerformanceSpecs() {
  const sectionRef = useRef<HTMLElement>(null);
  const numberRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      PERFORMANCE_METRICS.forEach((metric, index) => {
        const el = numberRefs.current[index];
        if (!el) return;
        const counter = { val: 0 };

        gsap.to(counter, {
          val: metric.value,
          duration: 1.5,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 74%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = counter.val.toFixed(metric.decimals);
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="specs" ref={sectionRef} className="specs-section">
      <div className="specs-container">
        <div className="section-kicker">Acoustic Telemetry</div>
        <h2 className="section-heading">
          Engineered for absolute silence and reference-grade dynamic range.
        </h2>

        <div className="metrics-grid">
          {PERFORMANCE_METRICS.map((metric, idx) => (
            <div key={metric.label} className="metric-cell">
              <div className="metric-label">{metric.label}</div>
              <div className="metric-value-row">
                <span
                  ref={(el) => {
                    numberRefs.current[idx] = el;
                  }}
                  className="metric-number"
                >
                  {(0).toFixed(metric.decimals)}
                </span>
                <span className="metric-unit">{metric.unit}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
