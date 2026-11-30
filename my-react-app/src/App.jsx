import { useCallback, useEffect, useRef, useState } from "react";
import heroUrl from "./assets/hero/Empire State Building at Golden Hour.webp";
import Sections from "./Sections";

const EASE = "cubic-bezier(.16,1,.3,1)";
const PLAYBACK_RATE = 1.4; // 1 = normal, 1.4 = thoda fast, 1.8 = bohot fast

// Empire State Building ka silhouette (image ke % mein). Text isi ke peeche jaata hai.
// Adjust karna ho to URL ke end mein ?debug laga kar red shape dekho.
const TOWER = [
  [49.5, 4.9],
  [49.3, 7.7],
  [49.1, 15.3],
  [48.9, 17.8],
  [48.7, 23],
  [48.5, 23.7],
  [47.9, 25.4],
  [47.3, 27.2],
  [46.7, 29.6],
  [46.2, 31.7],
  [45.9, 33.1],
  [45.8, 66],
  [53.1, 66],
  [53.0, 33.1],
  [52.6, 31.3],
  [52.5, 29.6],
  [52.2, 27.2],
  [51.6, 25.4],
  [50.8, 23.7],
  [50.6, 23],
  [50.1, 17.8],
  [50.0, 15.3],
  [49.7, 7.7],
];
const CLIP = `polygon(${TOWER.map(([x, y]) => `${x}% ${y}%`).join(",")})`;
const DEBUG =
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).has("debug");

// from/to = video progress (0 to 1)
const SCENES = [
  {
    lines: ["EVERY AVENUE", "LEADS HOME."],
    from: 0.05,
    to: 0.34,
    align: "left",
  },
  {
    lines: ["NOTHING BETWEEN", "YOU AND", "THE CITY."],
    from: 0.38,
    to: 0.66,
    align: "right",
  },
  {
    lines: ["THE CITY,", "FRAMED", "FOR YOU."],
    from: 0.7,
    to: 0.96,
    align: "left",
  },
];

const sceneState = (phase, p, s) => {
  if (phase === "idle") return "before";
  if (phase === "done") return "out";
  if (p < s.from) return "before";
  if (p < s.to) return "in";
  return "out";
};

function RevealLines({
  lines,
  state,
  align = "left",
  size,
  indent = [],
  delay = 0,
}) {
  const y = state === "before" ? "115%" : state === "out" ? "-115%" : "0%";
  return (
    <h2
      className={`display flex flex-col ${
        align === "right" ? "items-end text-right" : "items-start text-left"
      }`}
      style={{ fontSize: size }}
    >
      {lines.map((line, i) => (
        <span
          key={line}
          className="block overflow-hidden whitespace-nowrap py-[0.08em] -my-[0.04em]"
          style={{ marginLeft: indent[i] }}
        >
          <span
            className="block will-change-transform"
            style={{
              transform: `translateY(${y})`,
              transition: `transform 850ms ${EASE} ${state === "in" ? delay + i * 110 : i * 60}ms`,
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </h2>
  );
}

// Hero image layer. Do baar use hoti hai: ek peeche (text ke neeche), ek building cutout (text ke upar).
function HeroLayer({ idle, clip }) {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        clipPath: clip,
        transformOrigin: "50% 72%",
        transform: idle ? "scale(1)" : "scale(1.7)",
        filter: idle ? "blur(0px)" : "blur(10px)",
        opacity: idle ? 1 : 0,
        transition: idle
          ? "transform 900ms ease-out, filter 900ms ease-out, opacity 700ms ease"
          : "transform 1400ms cubic-bezier(.6,0,.9,.5), filter 1400ms ease-in, opacity 800ms ease 500ms",
      }}
    >
      <img
        src={heroUrl}
        alt=""
        draggable={false}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export default function App() {
  const videoRef = useRef(null);
  const phaseRef = useRef("idle");
  const [phase, setPhase] = useState("idle"); // idle | playing | done
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [vidOk, setVidOk] = useState(false);
  const [imgOk, setImgOk] = useState(false);

  const changePhase = useCallback((p) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  const start = useCallback(() => {
    const v = videoRef.current;
    if (!v || phaseRef.current !== "idle") return;
    changePhase("playing");
    v.currentTime = 0;
    v.playbackRate = PLAYBACK_RATE;
    const pr = v.play();
    if (pr && pr.catch) pr.catch(() => {});
  }, [changePhase]);

  const replay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
    setProgress(0);
    changePhase("idle");
  }, [changePhase]);

  // image preload + intro trigger
  useEffect(() => {
    const im = new Image();
    im.onload = () => setImgOk(true);
    im.src = heroUrl;
    const t = setTimeout(() => setReady(true), 3000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (vidOk && imgOk) setReady(true);
  }, [vidOk, imgOk]);

  // scroll lock jab tak video chal rahi ho
  useEffect(() => {
    const lock = phase !== "done";
    document.documentElement.style.overflow = lock ? "hidden" : "";
    document.body.style.overflow = lock ? "hidden" : "";
    if (lock) window.scrollTo(0, 0);
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [phase]);

  // progress tracker
  useEffect(() => {
    if (phase !== "playing") return;
    let raf;
    const tick = () => {
      const v = videoRef.current;
      if (v && v.duration) setProgress(Math.min(v.currentTime / v.duration, 1));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // wheel / touch / keyboard
  useEffect(() => {
    let acc = 0;
    let touchY = null;

    const onWheel = (e) => {
      const ph = phaseRef.current;
      if (ph === "idle") {
        e.preventDefault();
        if (e.deltaY > 0) {
          acc += e.deltaY;
          if (acc > 50) {
            acc = 0;
            start();
          }
        }
      } else if (ph === "playing") {
        e.preventDefault();
      } else if (ph === "done" && window.scrollY <= 0 && e.deltaY < -40) {
        replay();
      }
    };

    const onTouchStart = (e) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e) => {
      const ph = phaseRef.current;
      const dy = touchY == null ? 0 : touchY - e.touches[0].clientY;
      if (ph === "idle") {
        e.preventDefault();
        if (dy > 40) start();
      } else if (ph === "playing") {
        e.preventDefault();
      } else if (ph === "done" && window.scrollY <= 0 && dy < -70) {
        replay();
      }
    };

    const onKey = (e) => {
      if (!["ArrowDown", "PageDown", " ", "Enter", "End"].includes(e.key))
        return;
      const ph = phaseRef.current;
      if (ph === "idle") {
        e.preventDefault();
        start();
      } else if (ph === "playing") {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [start, replay]);

  const altitude = Math.round(380 - (380 - 12) * progress);
  const idle = phase === "idle";
  const done = phase === "done";
  const heroState = !ready ? "before" : idle ? "in" : "out";

  return (
    <>
      <section className="relative h-[100svh] w-full snap-start overflow-hidden bg-black">
        {/* intro curtain */}
        <div
          className="pointer-events-none fixed inset-0 z-50 bg-[#0a0a0a]"
          style={{ opacity: ready ? 0 : 1, transition: "opacity 1400ms ease" }}
        />

        {/* SCENE BOX: hamesha 16:9, cover ki tarah screen bharta hai. Video, image, text, building sab isi ke andar */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="relative shrink-0"
            style={{
              width: "max(100vw, 177.78svh)",
              height: "max(56.25vw, 100svh)",
              containerType: "inline-size",
              animation: ready ? `introZoom 2400ms ${EASE} both` : "none",
              transform: ready ? undefined : "scale(1.06)",
            }}
          >
            {/* 1. video */}
            <video
              ref={videoRef}
              src="/hero.mp4"
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              onLoadedData={() => setVidOk(true)}
              onEnded={() => {
                setProgress(1);
                changePhase("done");
              }}
              className="absolute inset-0 h-full w-full"
            />

            {/* 2. CapCut watermark cover */}
            <div
              className="absolute left-0 top-0 h-[10%] w-[14%] backdrop-blur-[28px]"
              style={{
                maskImage:
                  "radial-gradient(ellipse at top left, #000 55%, transparent 100%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse at top left, #000 55%, transparent 100%)",
              }}
            />

            {/* 3. video gradients */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-black/50 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%] bg-gradient-to-t from-black/60 to-transparent" />

            {/* 4. hero image (peeche) */}
            <HeroLayer idle={idle} />

            {/* 5. hero heading (image ke upar, building ke peeche) */}
            <div
              className="pointer-events-none absolute portrait:hidden"
              style={{ left: "11.8%", top: "13.5%" }}
            >
              <RevealLines
                lines={["OWN THE", "NEW YORK", "SKYLINE"]}
                state={heroState}
                size="10.6cqw"
                indent={["0", "16.1cqw", "10.2cqw"]}
                delay={700}
              />
            </div>

            {/* 6. building cutout (text ke aage) */}
            <HeroLayer idle={idle} clip={CLIP} />

            {DEBUG && (
              <div
                className="pointer-events-none absolute inset-0 bg-red-500/40"
                style={{ clipPath: CLIP }}
              />
            )}
          </div>
        </div>

        {/* mobile (portrait) heading */}
        <div className="pointer-events-none absolute left-[6vw] top-[16vh] z-10 hidden portrait:block">
          <RevealLines
            lines={["OWN THE", "NEW YORK", "SKYLINE"]}
            state={heroState}
            size="clamp(2.6rem,13vw,5rem)"
            delay={700}
          />
        </div>

        <div className="grain pointer-events-none absolute inset-0 z-[5]" />

        {/* NAV */}
        <header
          className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-[3.5vw] py-6 text-white"
          style={{
            opacity: ready ? 1 : 0,
            transform: ready ? "none" : "translateY(-30px)",
            transition: `all 1100ms ${EASE} 500ms`,
          }}
        >
          <span className="text-[15px] font-extrabold tracking-[0.12em]">
            FUSION DEV
          </span>
          <nav className="flex gap-7 text-[13px] font-medium">
            {["Residences", "About", "Contact"].map((l) => (
              <a
                key={l}
                href={l === "Residences" ? "#residences" : "#"}
                onClick={(e) => {
                  e.preventDefault();
                  if (!done) return;
                  const ids = {
                    Residences: "residences",
                    About: "about",
                    Contact: "contact",
                  };
                  document
                    .getElementById(ids[l])
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="group relative"
              >
                {l}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-white transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>
        </header>

        {/* SCENE TEXTS */}
        {SCENES.map((s) => (
          <div
            key={s.lines[0]}
            className={`pointer-events-none absolute bottom-[13vh] z-10 ${
              s.align === "right" ? "right-[5vw]" : "left-[5vw]"
            }`}
          >
            <RevealLines
              lines={s.lines}
              state={sceneState(phase, progress, s)}
              align={s.align}
              size="clamp(1.5rem,4.2vw,4.4rem)"
            />
          </div>
        ))}

        {/* FINAL SCENE */}
        <div
          className={`absolute bottom-[13vh] left-[5vw] z-10 ${done ? "" : "pointer-events-none"}`}
        >
          <RevealLines
            lines={["YOUR WINDOW", "IS WAITING."]}
            state={done ? "in" : "before"}
            size="clamp(1.5rem,4.2vw,4.4rem)"
          />
          <a
            href="#residences"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById("residences")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="mt-6 inline-flex items-center gap-2 bg-[#121212] px-5 py-3 text-[13px] font-medium text-white hover:bg-white hover:text-black"
            style={{
              opacity: done ? 1 : 0,
              transform: done ? "none" : "translateY(20px)",
              transition: `opacity 900ms ${EASE} 700ms, transform 900ms ${EASE} 700ms, background-color 300ms, color 300ms`,
            }}
          >
            View the residences <span aria-hidden>→</span>
          </a>
        </div>

        {/* SCROLL INDICATOR */}
        <div
          className="absolute bottom-7 left-[3.5vw] z-20 flex items-center gap-3 text-[12px] text-white"
          style={{
            opacity: ready ? 1 : 0,
            transition: "opacity 1200ms ease 1200ms",
          }}
        >
          <span>{idle ? "Scroll" : done ? "Explore" : "Flying"}</span>
          <span className="relative h-px w-16 overflow-hidden bg-white/30">
            <span
              className="absolute inset-y-0 left-0 bg-white"
              style={{ width: `${progress * 100}%` }}
            />
            {idle && (
              <span className="absolute inset-y-0 w-1/3 bg-white animate-[shimmer_1.8s_ease-in-out_infinite]" />
            )}
          </span>
        </div>

        {/* HUD */}
        <div
          className="absolute bottom-6 right-[3.5vw] z-20 flex items-end gap-4 text-right text-[10px] leading-4 text-white/85"
          style={{
            opacity: ready ? 1 : 0,
            transition: "opacity 1200ms ease 1400ms",
          }}
        >
          <div>
            <div className="tracking-wider text-white/60">
              40.7484° N, 73.9857° W
            </div>
            <div className="text-[12px] font-medium text-white">
              {done ? "Floor 12 · West window" : `Altitude ${altitude} m`}
            </div>
          </div>
          <div className="relative grid h-8 w-8 place-items-center rounded-full border border-white/40">
            <span className="absolute -top-3.5 text-[9px] text-white/70">
              N
            </span>
            <span
              className="block h-3.5 w-px bg-white"
              style={{
                transform: `rotate(${progress * 50}deg)`,
                transition: "transform 200ms linear",
              }}
            />
          </div>
        </div>
      </section>

      <Sections />
    </>
  );
}
