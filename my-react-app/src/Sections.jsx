import { useEffect, useRef, useState } from "react";
import Collection from "./Collection";
import img1 from "./assets/other_sec_imgs/img1.webp";
import img2 from "./assets/other_sec_imgs/img2.webp";
import img3 from "./assets/other_sec_imgs/img3.webp";
import heroUrl from "./assets/hero/Empire State Building at Golden Hour.webp";

const EASE = "cubic-bezier(.16,1,.3,1)";
const EASE_BIG = "cubic-bezier(.7,0,.2,1)";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- parallax engine ---------- */
const subs = new Set();
let raf = 0;
const loop = () => {
  subs.forEach((fn) => fn());
  raf = requestAnimationFrame(loop);
};
function subscribe(fn) {
  subs.add(fn);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => {
    subs.delete(fn);
    if (!subs.size) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}

function useViewProgress(ref, apply) {
  const applyRef = useRef(apply);
  useEffect(() => {
    applyRef.current = apply;
  });
  useEffect(() => {
    let cur = null;
    return subscribe(() => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const target = clamp((vh - r.top) / (vh + r.height));
      const off = r.bottom < -vh * 0.5 || r.top > vh * 1.5;
      if (cur === null || off) cur = target;
      else {
        cur += (target - cur) * 0.14;
        if (Math.abs(target - cur) < 0.0005) cur = target;
      }
      applyRef.current(cur);
    });
  }, [ref]);
}

// section jab `threshold` jitna dikh jaye tab true (ek hi baar)
function useInView(ref, threshold = 0.3) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setSeen(true),
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return seen;
}

/* ---------- small building blocks ---------- */
function Lines({ lines, show, delay = 0, size, className = "" }) {
  return (
    <h2 className={`display ${className}`} style={{ fontSize: size }}>
      {lines.map((l, i) => (
        <span
          key={l}
          className="block overflow-hidden whitespace-nowrap py-[0.08em] -my-[0.04em]"
        >
          <span
            className="block will-change-transform"
            style={{
              transform: show ? "translateY(0)" : "translateY(112%)",
              transition: `transform 1100ms ${EASE} ${delay + i * 110}ms`,
            }}
          >
            {l}
          </span>
        </span>
      ))}
    </h2>
  );
}

function Fade({ show, delay = 0, y = 24, className = "", style, children }) {
  return (
    <div
      className={className}
      style={{
        opacity: show ? 1 : 0,
        transform: show ? "none" : `translateY(${y}px)`,
        transition: `opacity 900ms ease ${delay}ms, transform 1000ms ${EASE} ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function GhostButton({ children }) {
  return (
    <a
      href="#"
      onClick={(e) => e.preventDefault()}
      className="group relative inline-flex overflow-hidden border border-white/70 px-4 py-2.5 text-[12px] font-medium text-white"
    >
      <span
        className="absolute inset-0 origin-bottom scale-y-0 bg-white transition-transform duration-500 group-hover:scale-y-100"
        style={{ transitionTimingFunction: EASE }}
      />
      <span className="relative transition-colors duration-500 group-hover:text-black">
        {children}
      </span>
    </a>
  );
}

function SolidButton({ children }) {
  return (
    <a
      href="#"
      onClick={(e) => e.preventDefault()}
      className="inline-flex bg-[#f4f1ec] px-4 py-2 text-[11px] font-medium text-black transition-colors duration-300 hover:bg-black hover:text-white"
    >
      {children}
    </a>
  );
}

/* ================= SECTION 1: Wake up above the city ================= */
function WakeUp() {
  const ref = useRef(null);
  const imgRef = useRef(null);
  const seen = useInView(ref, 0.35);

  useViewProgress(ref, (p) => {
    if (imgRef.current)
      imgRef.current.style.transform = `translate3d(0, ${(0.5 - p) * 9}%, 0)`;
  });

  return (
    <section
      id="residences"
      ref={ref}
      className="relative h-[100svh] min-h-[560px] snap-start overflow-hidden bg-black"
    >
      <img
        ref={imgRef}
        src={img1}
        alt=""
        className="absolute -top-[6%] left-0 h-[112%] w-full object-cover will-change-transform"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/20" />

      <div className="absolute inset-x-[4.5vw] bottom-[8vh] flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <Fade
            show={seen}
            className="mb-3 text-[11px] tracking-wide text-white/80"
          >
            A penthouse in Midtown
          </Fade>
          <Lines
            lines={["WAKE UP", "ABOVE THE CITY."]}
            show={seen}
            delay={150}
            size="clamp(2.2rem,7.2vw,7.5rem)"
          />
        </div>
        <div className="md:w-[24vw]">
          <Fade
            show={seen}
            delay={500}
            className="text-[12.5px] leading-relaxed text-white/80"
          >
            Corner glass on two sides, the sun setting over the Hudson and a
            living room made for long evenings.
          </Fade>
          <Fade show={seen} delay={700} className="mt-5">
            <GhostButton>Request a viewing →</GhostButton>
          </Fade>
        </div>
      </div>
    </section>
  );
}

/* ================= SECTION 2: Warmth, by design (auto-play) ================= */
function WestVillage() {
  const ref = useRef(null);
  const near = useInView(ref, 0.15); // heading aati hai
  const full = useInView(ref, 0.6); // frame khud phail jaata hai

  const frame = full
    ? {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: "0px 0px 0px 0px / 0px 0px 0px 0px",
      }
    : {
        top: 76,
        left: 8,
        right: 8,
        bottom: 8,
        borderRadius: "34px 16px 46px 22px / 22px 40px 18px 34px",
      };

  return (
    <section
      ref={ref}
      className="relative h-[100svh] snap-start overflow-hidden bg-[#efebe4]"
    >
      {/* header strip */}
      <div
        className="absolute inset-x-0 top-0 z-10 flex h-[76px] items-center justify-between px-[1.4vw] text-[#161514]"
        style={{
          opacity: full ? 0 : near ? 1 : 0,
          transform: full ? "translateY(-18px)" : "none",
          transition: `opacity 700ms ease, transform 900ms ${EASE}`,
        }}
      >
        <span
          className="display"
          style={{
            fontSize: 16,
            lineHeight: 0.95,
            textTransform: "none",
            color: "#161514",
            letterSpacing: "-0.02em",
          }}
        >
          The West
          <br />
          Village house
        </span>
        <span className="hidden text-[11px] md:block">
          Townhouse with garden
        </span>
        <ul className="hidden gap-7 text-[11px] md:flex">
          {[
            "Paneled walls",
            "Tiled fireplace",
            "Garden terrace",
            "3 bedrooms",
          ].map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>

      {/* image frame */}
      <div
        className="absolute overflow-hidden bg-black"
        style={{
          ...frame,
          transition: `top 1600ms ${EASE_BIG}, left 1600ms ${EASE_BIG}, right 1600ms ${EASE_BIG}, bottom 1600ms ${EASE_BIG}, border-radius 1600ms ${EASE_BIG}`,
        }}
      >
        <img
          src={img2}
          alt=""
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{
            transform: full ? "scale(1)" : "scale(1.14)",
            transition: `transform 2200ms ${EASE}`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        <div className="absolute bottom-[4vh] left-[2.8vw]">
          <Lines
            lines={["WARMTH,", "BY DESIGN."]}
            show={near}
            delay={200}
            size="clamp(2.6rem,8.6vw,9.5rem)"
          />
        </div>

        <div className="absolute bottom-[3vh] right-[1.6vw] flex flex-col items-end gap-2">
          <Fade show={near} delay={900} y={16}>
            <SolidButton>See the residences</SolidButton>
          </Fade>
          <Fade show={near} delay={1020} y={16}>
            <SolidButton>Request a viewing ↗</SolidButton>
          </Fade>
        </div>
      </div>
    </section>
  );
}

/* ================= SECTION 3: The Empire Suite (auto-play) ================= */
function Empire() {
  const ref = useRef(null);
  const go = useInView(ref, 0.55);

  const bullets = [
    "Direct views of the Empire State Building",
    "Floor-to-ceiling corner glass",
    "Marble fireplace lounge",
    "Built-in library shelving",
    "Room for a grand piano",
  ];

  return (
    <section
      ref={ref}
      className="relative h-[100svh] snap-start overflow-hidden bg-[#0b0b0d]"
    >
      {/* image (khud phailti hai) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          clipPath: go
            ? "inset(3vh 2vw 3vh 7vw round 6px)"
            : "inset(18vh 7vw 18vh 7vw round 24px)",
          transition: `clip-path 1700ms ${EASE_BIG}`,
        }}
      >
        <img
          src={img3}
          alt=""
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{
            transform: go ? "scale(1)" : "scale(1.2)",
            transition: `transform 2400ms ${EASE}`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/10 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      </div>

      {/* left content */}
      <div className="absolute bottom-[13vh] left-[9vw]">
        <Fade
          show={go}
          delay={500}
          className="mb-4 flex items-center gap-3 text-[11px] text-white/80"
        >
          Penthouse spotlight <span className="h-px w-16 bg-white/50" />
        </Fade>
        <Lines
          lines={["THE", "EMPIRE", "SUITE"]}
          show={go}
          delay={650}
          size="clamp(2.4rem,6.4vw,7rem)"
        />
        <Fade
          show={go}
          delay={1500}
          className="mt-6 grid grid-cols-[auto_auto] gap-x-10 gap-y-1 text-[11px]"
        >
          <span className="text-white/90">4,850 sq ft</span>
          <span className="text-white/60">Midtown West</span>
          <span className="text-white/90">4 bedrooms</span>
          <span className="text-white/60">Floor 71</span>
          <span className="text-white/90">4.5 bathrooms</span>
          <span className="text-white/60">$18,500,000</span>
        </Fade>
      </div>

      {/* floating card */}
      <div
        className="absolute right-[6vw] top-[14vh] hidden w-[min(26vw,360px)] bg-[#f3f0ea] p-3 text-[#151515] md:block"
        style={{
          opacity: go ? 1 : 0,
          transform: go ? "none" : "translateX(50px)",
          transition: `opacity 900ms ease 1100ms, transform 1100ms ${EASE} 1100ms`,
        }}
      >
        <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 21V5l8-3 8 3v16M9 21v-5h6v5M8 9h2M14 9h2M8 13h2M14 13h2" />
          </svg>
          The Empire Suite
        </div>
        <div className="aspect-[16/10] overflow-hidden">
          <img src={img3} alt="" className="h-full w-full object-cover" />
        </div>
        <ul className="mt-3 space-y-1.5 text-[11px] text-neutral-700">
          {bullets.map((b, i) => (
            <li
              key={b}
              className="flex gap-2"
              style={{
                opacity: go ? 1 : 0,
                transform: go ? "none" : "translateY(8px)",
                transition: `all 700ms ease ${1500 + i * 90}ms`,
              }}
            >
              <span>•</span>
              {b}
            </li>
          ))}
        </ul>
      </div>

      {/* bottom bar */}
      <Fade
        show={go}
        delay={1900}
        className="absolute bottom-[5vh] left-[9vw] text-[11px] text-white/80"
      >
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          className="hover:text-white"
        >
          [See all residences]
        </a>
      </Fade>
      <Fade
        show={go}
        delay={1900}
        className="absolute bottom-[5vh] right-[4vw] text-[11px] text-white/60"
      >
        Keep scrolling
      </Fade>
    </section>
  );
}

/* =====================================================================
   NEW: helpers
   ===================================================================== */
const goTo = (id) =>
  id && document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

// sticky = tall section ke andar 0->1, reveal = section screen mein poora aane tak 0->1
function useScrollProgress(ref, apply, mode = "sticky") {
  const applyRef = useRef(apply);
  useEffect(() => {
    applyRef.current = apply;
  });
  useEffect(() => {
    let cur = null;
    let last = null;
    return subscribe(() => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw =
        mode === "sticky"
          ? -r.top / Math.max(r.height - vh, 1)
          : (vh - r.top) / Math.max(r.height, 1);
      const target = clamp(raw);
      cur = cur === null ? target : cur + (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.0005) cur = target;
      if (cur === last) return;
      last = cur;
      applyRef.current(cur);
    });
  }, [ref, mode]);
}

// cream background ke liye coloured heading (.display ka color override karne ke liye)
function InkLines({ lines, show, delay = 0, size, color = "#161514" }) {
  return (
    <h2 className="display" style={{ fontSize: size }}>
      {lines.map((l, i) => (
        <span
          key={l}
          className="block overflow-hidden whitespace-nowrap py-[0.08em] -my-[0.04em]"
        >
          <span
            className="block will-change-transform"
            style={{
              color,
              transform: show ? "translateY(0)" : "translateY(112%)",
              transition: `transform 1100ms ${EASE} ${delay + i * 110}ms`,
            }}
          >
            {l}
          </span>
        </span>
      ))}
    </h2>
  );
}

function Corners({ size = 6 }) {
  const s = { position: "absolute", width: size, height: size };
  return (
    <>
      <span style={{ ...s, top: 0, left: 0, borderTop: "1px solid", borderLeft: "1px solid" }} />
      <span style={{ ...s, top: 0, right: 0, borderTop: "1px solid", borderRight: "1px solid" }} />
      <span style={{ ...s, bottom: 0, left: 0, borderBottom: "1px solid", borderLeft: "1px solid" }} />
      <span style={{ ...s, bottom: 0, right: 0, borderBottom: "1px solid", borderRight: "1px solid" }} />
    </>
  );
}

// page ke upar patli scroll-progress line (hero ke baad dikhti hai)
function ScrollBar() {
  const bar = useRef(null);
  useEffect(
    () =>
      subscribe(() => {
        const el = bar.current;
        if (!el) return;
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const p = h > 0 ? clamp(window.scrollY / h) : 0;
        el.style.transform = `scaleX(${p})`;
        el.style.opacity = window.scrollY > 80 ? 1 : 0;
      }),
    [],
  );
  return (
    <div
      ref={bar}
      className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] origin-left bg-white mix-blend-difference"
      style={{ transform: "scaleX(0)", opacity: 0, transition: "opacity 400ms ease" }}
    />
  );
}

function Counter({ to, suffix = "", run, duration = 1900, delay = 0 }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    let id;
    let t0;
    const tm = setTimeout(() => {
      const tick = (t) => {
        if (!t0) t0 = t;
        const k = clamp((t - t0) / duration);
        setV(Math.round(to * (1 - Math.pow(1 - k, 4))));
        if (k < 1) id = requestAnimationFrame(tick);
      };
      id = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(tm);
      cancelAnimationFrame(id);
    };
  }, [run, to, duration, delay]);
  return (
    <>
      {v}
      {suffix}
    </>
  );
}

// parallax image (scroll pe andar se hilti hai + clip reveal)
function PImg({ src, caption, speed = 6, delay = 0, className = "" }) {
  const ref = useRef(null);
  const img = useRef(null);
  const seen = useInView(ref, 0.2);
  useViewProgress(ref, (p) => {
    if (img.current)
      img.current.style.transform = `translate3d(0, ${(0.5 - p) * speed}%, 0) scale(1.18)`;
  });
  return (
    <div ref={ref} className={`relative ${className}`}>
      <div
        className="absolute inset-0 overflow-hidden bg-neutral-800"
        style={{
          clipPath: seen ? "inset(0 0 0 0)" : "inset(100% 0 0 0)",
          transition: `clip-path 1500ms ${EASE_BIG} ${delay}ms`,
        }}
      >
        <img
          ref={img}
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{ transform: "scale(1.18)" }}
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 to-transparent" />
        <span
          className="absolute bottom-3 left-3 text-[10px] text-white/90"
          style={{
            opacity: seen ? 1 : 0,
            transition: `opacity 900ms ease ${delay + 900}ms`,
          }}
        >
          {caption}
        </span>
      </div>
    </div>
  );
}

/* ================= SECTION 5: The Fusion Dev standard (scroll-scrubbed text + stats) ================= */
const MANIFESTO =
  "We don’t sell square footage. We sell the moment the city opens up in front of you — a window, a skyline, and a morning that belongs entirely to you.";
const WORDS = MANIFESTO.split(" ");

const STATS = [
  { to: 48, suffix: "", label: "Private residences", note: "Across Manhattan" },
  { to: 360, suffix: "°", label: "Skyline views", note: "From every signature suite" },
  { to: 17, suffix: "", label: "Years in the city", note: "Placing homes since 2009" },
  { to: 24, suffix: "/7", label: "Private concierge", note: "Before, during and after the keys" },
];

function Standard() {
  const outer = useRef(null);
  const pane = useRef(null);
  const bgRef = useRef(null);
  const barRef = useRef(null);
  const words = useRef([]);
  const stats = useRef(null);
  const seen = useInView(pane, 0.4);
  const statsSeen = useInView(stats, 0.3);

  // scroll karte hi ek ek lafz roshan hota hai
  useScrollProgress(outer, (p) => {
    const n = WORDS.length;
    words.current.forEach((el, i) => {
      if (!el) return;
      const t = clamp((p - (0.05 + (i / n) * 0.78)) / 0.12);
      el.style.opacity = 0.14 + t * 0.86;
      el.style.transform = `translateY(${(1 - t) * 0.22}em)`;
    });
    if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    if (bgRef.current)
      bgRef.current.style.transform = `translate3d(0, ${(0.5 - p) * 12}%, 0) scale(1.2)`;
  });

  return (
    <section id="about" className="relative bg-[#0b0b0d] text-[#f4f1ec]">
      {/* sticky manifesto */}
      <div ref={outer} className="relative h-[260svh]">
        <div
          ref={pane}
          className="sticky top-0 flex h-[100svh] items-center overflow-hidden"
        >
          <img
            ref={bgRef}
            src={img3}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-[0.16] grayscale will-change-transform"
            style={{ transform: "scale(1.2)" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0d] via-transparent to-[#0b0b0d]" />

          <Fade
            show={seen}
            className="absolute inset-x-[4.5vw] top-[9vh] flex items-center justify-between text-[11px] text-white/70"
          >
            <span className="flex items-center gap-3">
              The Fusion Dev standard <span className="h-px w-16 bg-white/40" />
            </span>
            <span className="hidden md:block">Scroll to read</span>
          </Fade>

          <p
            className="display relative mx-[4.5vw] max-w-[90vw] md:max-w-[68vw]"
            style={{ fontSize: "clamp(1.7rem,4.6vw,5rem)", lineHeight: 1.02 }}
          >
            {WORDS.map((w, i) => (
              <span
                key={i}
                ref={(el) => (words.current[i] = el)}
                className="mr-[0.26em] inline-block will-change-transform"
                style={{ opacity: 0.14 }}
              >
                {w}
              </span>
            ))}
          </p>

          <div className="absolute inset-x-[4.5vw] bottom-[7vh] h-px bg-white/15">
            <div
              ref={barRef}
              className="h-full origin-left bg-white"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>

      {/* stats + parallax images */}
      <div ref={stats} className="px-[4.5vw] pb-[14vh] pt-[6vh]">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Lines
              lines={["BUILT AROUND", "THE VIEW."]}
              show={statsSeen}
              size="clamp(2rem,5vw,5.4rem)"
            />
            <Fade
              show={statsSeen}
              delay={500}
              className="max-w-[32ch] text-[12px] leading-relaxed text-white/60"
            >
              Every residence we represent is chosen for one thing first: what
              you see when you open the curtains.
            </Fade>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {STATS.map((s, i) => (
              <div key={s.label} className="relative pt-5">
                <span
                  className="absolute inset-x-0 top-0 h-px origin-left bg-white/25"
                  style={{
                    transform: statsSeen ? "scaleX(1)" : "scaleX(0)",
                    transition: `transform 1400ms ${EASE} ${i * 120}ms`,
                  }}
                />
                <Fade show={statsSeen} delay={250 + i * 120}>
                  <div
                    className="display tabular-nums"
                    style={{ fontSize: "clamp(2.4rem,5.6vw,6rem)" }}
                  >
                    <Counter
                      to={s.to}
                      suffix={s.suffix}
                      run={statsSeen}
                      delay={300 + i * 120}
                    />
                  </div>
                  <div className="mt-3 text-[12px] font-semibold">{s.label}</div>
                  <div className="mt-1 text-[11px] text-white/55">{s.note}</div>
                </Fade>
              </div>
            ))}
          </div>

          <div className="mt-24 grid grid-cols-2 gap-3 md:mt-32 md:grid-cols-12 md:gap-5">
            <PImg
              src={img2}
              caption="West Village · Townhouse"
              speed={7}
              className="col-span-1 aspect-[3/4] self-start md:col-span-3 md:mt-28"
            />
            <PImg
              src={img1}
              caption="Midtown · Penthouse"
              speed={-4}
              delay={150}
              className="order-first col-span-2 aspect-[4/3] self-start md:order-none md:col-span-6 md:aspect-[5/4]"
            />
            <PImg
              src={img3}
              caption="Hudson Yards · Suite"
              speed={10}
              delay={300}
              className="col-span-1 aspect-[3/4] self-start md:col-span-3 md:mt-56"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= SECTION 6: Contact ================= */
const INTERESTS = ["Penthouse", "Loft", "Townhouse", "Suite"];

function Field({
  label,
  error,
  show,
  delay = 0,
  className = "",
  as: Tag = "input",
  ...props
}) {
  return (
    <Fade show={show} delay={delay} className={`group ${className}`}>
      <label className="block cursor-text">
        <span className="block text-[10.5px] tracking-wide text-neutral-500">
          {label}
        </span>
        <div className="relative">
          <Tag
            {...props}
            className="mt-1 block w-full resize-none bg-transparent py-2 text-[14px] text-[#161514] outline-none placeholder:text-neutral-400"
          />
          <span className="absolute inset-x-0 bottom-0 h-px bg-black/20" />
          <span
            className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#161514] transition-transform duration-500 group-focus-within:scale-x-100"
            style={{ transitionTimingFunction: EASE }}
          />
        </div>
        <span className="mt-1.5 block h-3 text-[10px] text-red-600">{error}</span>
      </label>
    </Fade>
  );
}

function Contact() {
  const ref = useRef(null);
  const imgRef = useRef(null);
  const seen = useInView(ref, 0.3);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [picked, setPicked] = useState([]);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useViewProgress(ref, (p) => {
    if (imgRef.current)
      imgRef.current.style.transform = `translate3d(0, ${(0.5 - p) * 8}%, 0) scale(1.16)`;
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const toggle = (t) =>
    setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!form.name.trim()) er.name = "Please tell us your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Enter a valid email";
    setErrors(er);
    if (Object.keys(er).length) return;
    setSending(true);
    // TODO: yahan apna API / Formspree / EmailJS call lagao (form + picked bhejna)
    setTimeout(() => {
      setSending(false);
      setSent(true);
    }, 1200);
  };

  const reset = () => {
    setSent(false);
    setForm({ name: "", email: "", phone: "", message: "" });
    setPicked([]);
    setErrors({});
  };

  return (
    <section
      id="contact"
      ref={ref}
      className="relative flex min-h-[100svh] snap-start flex-col overflow-hidden bg-[#efebe4] text-[#161514] md:flex-row"
    >
      {/* image panel */}
      <div
        className="relative m-3 h-[46svh] shrink-0 overflow-hidden bg-neutral-300 md:my-[2.5vh] md:ml-[0.8vw] md:mr-0 md:h-auto md:w-[44%]"
        style={{
          clipPath: seen ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
          transition: `clip-path 1500ms ${EASE} 100ms`,
        }}
      >
        <img
          ref={imgRef}
          src={img1}
          alt=""
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{ transform: "scale(1.16)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/25" />

        <Fade
          show={seen}
          delay={700}
          className="absolute left-5 top-5 text-[11px] text-white/85 md:left-[2.2vw] md:top-[3vh]"
        >
          Fusion Dev Residences · New York
        </Fade>

        <div className="absolute bottom-5 left-5 md:bottom-[4vh] md:left-[2.2vw]">
          <Lines
            lines={["LET’S FIND", "YOUR VIEW."]}
            show={seen}
            delay={350}
            size="clamp(2.2rem,5.2vw,6rem)"
          />
        </div>

        <Fade
          show={seen}
          delay={1200}
          className="absolute bottom-[4vh] right-[1.6vw] hidden text-right text-[10px] leading-4 text-white/90 md:block"
        >
          350 Fifth Avenue
          <br />
          New York, NY 10118
        </Fade>
      </div>

      {/* form side */}
      <div className="relative flex flex-1 flex-col justify-center px-6 py-12 md:px-[4.5vw] md:py-[9vh]">
        <span className="absolute right-[1.6vw] top-[2.2vh] hidden text-[15px] font-light leading-none md:block">
          +
        </span>

        <Fade
          show={seen}
          delay={300}
          className="mb-3 flex items-center gap-3 text-[11px] text-neutral-600"
        >
          Contact <span className="h-px w-16 bg-black/30" />
        </Fade>
        <Fade
          show={seen}
          delay={450}
          className="max-w-[40ch] text-[13px] leading-relaxed text-neutral-700"
        >
          Tell us what you’re looking for. A private advisor will reply within
          one business day — no lists, no pressure.
        </Fade>

        <div className="relative mt-8 grid">
          <form
            noValidate
            onSubmit={submit}
            className="col-start-1 row-start-1"
            style={{
              opacity: sent ? 0 : 1,
              transform: sent ? "translateY(-16px)" : "none",
              transition: `opacity 600ms ease, transform 800ms ${EASE}`,
              pointerEvents: sent ? "none" : "auto",
            }}
          >
            <div className="grid gap-x-8 md:grid-cols-2">
              <Field
                label="Full name"
                name="name"
                value={form.name}
                onChange={set("name")}
                placeholder="Jane Doe"
                autoComplete="name"
                error={errors.name}
                show={seen}
                delay={550}
              />
              <Field
                label="Email"
                type="email"
                name="email"
                value={form.email}
                onChange={set("email")}
                placeholder="jane@email.com"
                autoComplete="email"
                error={errors.email}
                show={seen}
                delay={640}
              />
            </div>
            <Field
              label="Phone (optional)"
              type="tel"
              name="phone"
              value={form.phone}
              onChange={set("phone")}
              placeholder="+1 (000) 000-0000"
              autoComplete="tel"
              show={seen}
              delay={730}
            />

            <Fade show={seen} delay={820}>
              <div className="text-[10.5px] tracking-wide text-neutral-500">
                I’m interested in
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {INTERESTS.map((t) => {
                  const on = picked.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggle(t)}
                      aria-pressed={on}
                      className="border px-3.5 py-2 text-[11px] font-medium transition-colors duration-300"
                      style={{
                        background: on ? "#161514" : "transparent",
                        color: on ? "#f4f1ec" : "#161514",
                        borderColor: on ? "#161514" : "rgba(0,0,0,.25)",
                      }}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </Fade>

            <Field
              as="textarea"
              rows={2}
              label="Message"
              name="message"
              value={form.message}
              onChange={set("message")}
              placeholder="Neighbourhood, budget, timeline…"
              className="mt-5"
              show={seen}
              delay={910}
            />

            <Fade
              show={seen}
              delay={1000}
              className="mt-2 flex flex-wrap items-center justify-between gap-5"
            >
              <button
                type="submit"
                disabled={sending}
                className="group relative inline-flex px-4 py-3 text-[12px] font-medium disabled:opacity-60"
              >
                <span className="absolute inset-0 transition-all duration-300 group-hover:-inset-1">
                  <Corners size={7} />
                </span>
                <span className="relative">
                  {sending ? "Sending…" : "Send request →"}
                </span>
              </button>
              <span className="text-[11px] text-neutral-600">
                Prefer to talk?{" "}
                <a
                  href="tel:+12125550148"
                  className="underline underline-offset-4 hover:text-black"
                >
                  +1 (212) 555-0148
                </a>
              </span>
            </Fade>
          </form>

          {/* thank-you state */}
          <div
            className="col-start-1 row-start-1 flex flex-col justify-center"
            style={{ pointerEvents: sent ? "auto" : "none" }}
          >
            <InkLines
              lines={["THANK YOU."]}
              show={sent}
              size="clamp(2.4rem,5.6vw,6rem)"
            />
            <Fade
              show={sent}
              delay={500}
              className="mt-5 max-w-[38ch] text-[13px] leading-relaxed text-neutral-700"
            >
              {form.name.trim() ? `${form.name.trim().split(" ")[0]}, w` : "W"}e’ve
              received your request. An advisor will be in touch within one
              business day.
            </Fade>
            <Fade show={sent} delay={700} className="mt-6">
              <button
                type="button"
                onClick={reset}
                className="text-[12px] font-medium underline underline-offset-4"
              >
                Send another request
              </button>
            </Fade>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Footer wordmark: hero image text ke ANDAR ---------- */
function ImageWordmark({ show }) {
  const wrap = useRef(null);
  const img = useRef(null);

  // scroll ke saath image letters ke andar upar-neeche aur side mein hilti hai
  useScrollProgress(
    wrap,
    (p) => {
      if (img.current)
        img.current.setAttribute(
          "transform",
          `translate(${(0.5 - p) * 60} ${-(70 + p * 250)})`,
        );
    },
    "reveal",
  );

  const textProps = {
    x: 500,
    y: 132,
    textAnchor: "middle",
    textLength: 1000,
    lengthAdjust: "spacingAndGlyphs",
    style: {
      fontFamily: '"Archivo", sans-serif',
      fontWeight: 800,
      fontStretch: "97%",
      fontSize: 176,
    },
  };

  return (
    <div ref={wrap} className="overflow-hidden px-[3.5vw] pt-8">
      <div
        style={{
          transform: show ? "translateY(0)" : "translateY(105%)",
          opacity: show ? 1 : 0,
          transition: `transform 1500ms ${EASE} 300ms, opacity 700ms ease 300ms`,
        }}
      >
        <svg
          viewBox="0 0 1000 140"
          role="img"
          aria-label="Fusion Dev"
          className="block w-full select-none"
        >
          <defs>
            <clipPath id="fd-clip">
              <text {...textProps}>FUSION DEV</text>
            </clipPath>
            <linearGradient id="fd-shade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity=".35" />
            </linearGradient>
            <linearGradient id="fd-shine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset=".5" stopColor="#fff" stopOpacity=".5" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g clipPath="url(#fd-clip)">
            <image
              ref={img}
              href={heroUrl}
              x="-50"
              y="0"
              width="1100"
              height="620"
              preserveAspectRatio="xMidYMid slice"
            />
            <rect width="1000" height="140" fill="url(#fd-shade)" />
            <rect
              width="260"
              height="140"
              fill="url(#fd-shine)"
              style={{ animation: "fd-shine 6s ease-in-out 2.4s infinite" }}
            />
          </g>

          {/* patli outline taake edges saaf dikhen */}
          <text
            {...textProps}
            fill="none"
            stroke="rgba(244,241,236,.35)"
            strokeWidth="1"
          >
            FUSION DEV
          </text>
        </svg>
      </div>
    </div>
  );
}

/* ================= FOOTER ================= */
const PHRASES = [
  "Own the New York skyline",
  "Every avenue leads home",
  "Nothing between you and the city",
  "Your window is waiting",
];

const FOOT_COLS = [
  {
    title: "Residences",
    links: [
      ["The Park Penthouse", "collection"],
      ["The Franklin Loft", "collection"],
      ["The Hudson Suite", "collection"],
      ["The Empire Suite", "residences"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About", "about"],
      ["The collection", "collection"],
      ["Contact", "contact"],
      ["Journal", null],
    ],
  },
  {
    title: "Follow",
    links: [
      ["Instagram", null],
      ["LinkedIn", null],
      ["Pinterest", null],
    ],
  },
];

function FooterLink({ children, to, href }) {
  return (
    <a
      href={href || (to ? `#${to}` : "#")}
      onClick={(e) => {
        if (href) return;
        e.preventDefault();
        goTo(to);
      }}
      className="group relative w-fit text-[12.5px] text-white/70 transition-colors duration-300 hover:text-white"
    >
      {children}
      <span
        className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-white transition-transform duration-500 group-hover:scale-x-100"
        style={{ transitionTimingFunction: EASE }}
      />
    </a>
  );
}

function Footer() {
  const ref = useRef(null);
  const seen = useInView(ref, 0.25);
  const [email, setEmail] = useState("");
  const [subbed, setSubbed] = useState(false);

  const onNews = (e) => {
    e.preventDefault();
    if (/^\S+@\S+\.\S+$/.test(email)) setSubbed(true);
  };

  return (
    <footer
      ref={ref}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#0b0b0d] text-[#f4f1ec]"
    >
      <style>{`
        @keyframes sl-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @keyframes fd-shine{
          0%{transform:translateX(-350px) skewX(-20deg)}
          60%,100%{transform:translateX(1250px) skewX(-20deg)}
        }
      `}</style>

      {/* top */}
      <div className="grid gap-14 px-[4.5vw] pt-[12vh] md:grid-cols-12">
        <div className="md:col-span-5">
          <Lines
            lines={["READY WHEN", "YOU ARE."]}
            show={seen}
            size="clamp(2.2rem,5vw,5.4rem)"
          />
          <Fade
            show={seen}
            delay={500}
            className="mt-6 max-w-[34ch] text-[12.5px] leading-relaxed text-white/65"
          >
            Private viewings, off-market residences and a skyline that never
            gets old. Let’s find yours.
          </Fade>
          <Fade show={seen} delay={700} className="mt-6">
            <div onClick={() => goTo("contact")}>
              <GhostButton>Request a viewing →</GhostButton>
            </div>
          </Fade>
        </div>

        <div className="flex flex-col gap-12 md:col-span-7">
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {FOOT_COLS.map((c, i) => (
              <Fade
                key={c.title}
                show={seen}
                delay={400 + i * 120}
                className="flex flex-col gap-2.5"
              >
                <div className="mb-2 text-[11px] text-white/45">{c.title}</div>
                {c.links.map(([label, to]) => (
                  <FooterLink key={label} to={to}>
                    {label}
                  </FooterLink>
                ))}
              </Fade>
            ))}
            <Fade
              show={seen}
              delay={760}
              className="flex flex-col gap-2.5 text-[12.5px] text-white/70"
            >
              <div className="mb-2 text-[11px] text-white/45">Visit</div>
              <span>350 Fifth Avenue</span>
              <span>New York, NY 10118</span>
              <FooterLink href="mailto:hello@fusiondev.com">
                hello@fusiondev.com
              </FooterLink>
              <FooterLink href="tel:+12125550148">+1 (212) 555-0148</FooterLink>
            </Fade>
          </div>

          <Fade show={seen} delay={900} className="max-w-[420px]">
            <div className="text-[11px] text-white/60">
              Skyline notes — new residences, first.
            </div>
            {subbed ? (
              <div className="mt-3 text-[13px]">You’re on the list. ✓</div>
            ) : (
              <form
                onSubmit={onNews}
                className="group relative mt-2 flex items-center"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  aria-label="Email"
                  className="w-full bg-transparent py-3 text-[13px] text-white outline-none placeholder:text-white/35"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="text-[14px] transition-transform duration-300 hover:translate-x-1"
                >
                  →
                </button>
                <span className="absolute inset-x-0 bottom-0 h-px bg-white/25" />
                <span
                  className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-500 group-focus-within:scale-x-100"
                  style={{ transitionTimingFunction: EASE }}
                />
              </form>
            )}
          </Fade>
        </div>
      </div>

      {/* bottom */}
      <div className="mt-20">
        {/* marquee */}
        <Fade
          show={seen}
          delay={900}
          y={0}
          className="overflow-hidden border-y border-white/10 py-5"
        >
          <div
            className="flex w-max hover:[animation-play-state:paused]"
            style={{ animation: "sl-marquee 40s linear infinite" }}
          >
            {[0, 1].map((k) => (
              <div
                key={k}
                aria-hidden={k === 1}
                className="flex shrink-0 items-center"
              >
                {PHRASES.map((t, i) => (
                  <span key={t} className="flex items-center whitespace-nowrap">
                    <span
                      className="display px-7"
                      style={{
                        fontSize: "clamp(1.3rem,2.6vw,2.6rem)",
                        color: i % 2 ? "transparent" : "#f4f1ec",
                        WebkitTextStroke:
                          i % 2 ? "1px rgba(244,241,236,.75)" : undefined,
                      }}
                    >
                      {t}
                    </span>
                    <span className="text-[18px] font-light text-white/40">+</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Fade>

        {/* giant wordmark (image text ke andar) */}
        <ImageWordmark show={seen} />

        {/* legal bar */}
        <Fade
          show={seen}
          delay={1300}
          y={10}
          className="relative z-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 bg-[#0b0b0d] px-[4.5vw] py-5 text-[11px] text-white/55 md:flex-row md:items-center"
        >
          <span>© 2026 Fusion Dev Residences. All rights reserved.</span>
          <span className="flex gap-6">
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white">
              Privacy
            </a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white">
              Terms
            </a>
          </span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex items-center gap-2 hover:text-white"
          >
            Back to top
            <span className="transition-transform duration-300 group-hover:-translate-y-1">
              ↑
            </span>
          </button>
        </Fade>
      </div>
    </footer>
  );
}

export default function Sections() {
  return (
    <>
      <ScrollBar />
      <WakeUp />
      <WestVillage />
      <Empire />
      <Collection />
      <Standard />
      <Contact />
      <Footer />
    </>
  );
}