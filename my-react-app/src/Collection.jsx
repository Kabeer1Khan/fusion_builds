import { useEffect, useRef, useState } from 'react'
import img1 from './assets/other_sec_imgs/img1.webp'
import img2 from './assets/other_sec_imgs/img2.webp'
import img3 from './assets/other_sec_imgs/img3.webp'

const EASE = 'cubic-bezier(.16,1,.3,1)'
const AUTO_MS = 3200 // har suite kitni der dikhe (milliseconds)

// Names, text, price ya image order badalni ho to sirf yahan se badlo
const SUITES = [
  {
    name: 'The Park Penthouse',
    img: img1,
    desc: 'A full floor above Central Park, with a corner terrace and the whole skyline waiting beyond the glass.',
    price: '$12,500,000',
    door: 'Door 71A',
    place: 'Central Park South',
  },
  {
    name: 'The Franklin Loft',
    img: img2,
    desc: 'A cast-iron building in Tribeca, with arched windows, exposed brick and long afternoons of light.',
    price: '$6,450,000',
    door: 'Door 3C',
    place: 'Tribeca',
  },
  {
    name: 'The Hudson Suite',
    img: img3,
    desc: 'High above Hudson Yards, a glass corner over the river made for sunsets.',
    price: '$9,800,000',
    door: 'Door 48B',
    place: 'Hudson Yards',
  },
]

function useInView(ref, threshold = 0.3) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold])
  return seen
}

function Lines({ lines, colors = [], show, delay = 0, size }) {
  return (
    <h2 className="display" style={{ fontSize: size }}>
      {lines.map((l, i) => (
        <span key={l} className="block overflow-hidden whitespace-nowrap py-[0.08em] -my-[0.04em]">
          <span
            className="block will-change-transform"
            style={{
              color: colors[i],
              transform: show ? 'translateY(0)' : 'translateY(112%)',
              transition: `transform 1100ms ${EASE} ${delay + i * 110}ms`,
            }}
          >
            {l}
          </span>
        </span>
      ))}
    </h2>
  )
}

function Fade({ show, delay = 0, y = 22, className = '', style, children }) {
  return (
    <div
      className={className}
      style={{
        opacity: show ? 1 : 0,
        transform: show ? 'none' : `translateY(${y}px)`,
        transition: `opacity 900ms ease ${delay}ms, transform 1000ms ${EASE} ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// 4 corner brackets
function Brackets({ size = 6 }) {
  const s = { position: 'absolute', width: size, height: size }
  return (
    <>
      <span style={{ ...s, top: 0, left: 0, borderTop: '1px solid', borderLeft: '1px solid' }} />
      <span style={{ ...s, top: 0, right: 0, borderTop: '1px solid', borderRight: '1px solid' }} />
      <span style={{ ...s, bottom: 0, left: 0, borderBottom: '1px solid', borderLeft: '1px solid' }} />
      <span style={{ ...s, bottom: 0, right: 0, borderBottom: '1px solid', borderRight: '1px solid' }} />
    </>
  )
}

/* ================= SECTION 4: Three doors. Pick one. (auto-play) ================= */
export default function Collection() {
  const ref = useRef(null)
  const manual = useRef(false)
  const [idx, setIdx] = useState(0)
  const seen = useInView(ref, 0.5)

  // section dikhte hi suites khud badalte hain (Park -> Franklin -> Hudson), phir ruk jaate hain
  useEffect(() => {
    if (!seen) return
    let i = 0
    const id = setInterval(() => {
      if (manual.current || i >= SUITES.length - 1) {
        clearInterval(id)
        return
      }
      i += 1
      setIdx(i)
    }, AUTO_MS)
    return () => clearInterval(id)
  }, [seen])

  const pick = (i) => {
    manual.current = true
    setIdx(i)
  }

  return (
    <section id="collection" ref={ref} className="relative h-[100svh] snap-start overflow-hidden bg-[#efebe4] text-[#161514]">
      {/* ---------- image panel ---------- */}
      <div
        className="absolute left-3 right-3 top-3 h-[38svh] overflow-hidden bg-neutral-300 md:bottom-[2.5vh] md:left-[52%] md:right-[0.8vw] md:top-[2.5vh] md:h-auto"
        style={{
          clipPath: seen ? 'inset(0 0 0 0)' : 'inset(0 0 0 100%)',
          transition: `clip-path 1500ms ${EASE} 150ms`,
        }}
      >
        {SUITES.map((s, i) => (
          <img
            key={s.name}
            src={s.img}
            alt={s.name}
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              opacity: idx === i ? 1 : 0,
              transform: idx === i ? 'scale(1)' : 'scale(1.12)',
              transition: `opacity 1100ms ease, transform 2200ms ${EASE}`,
            }}
          />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent" />
        <div className="absolute bottom-4 right-5 grid text-right text-[10px] text-white/90">
          {SUITES.map((s, i) => (
            <span
              key={s.door}
              className="col-start-1 row-start-1 flex gap-5"
              style={{
                opacity: idx === i ? 1 : 0,
                transform: idx === i ? 'none' : 'translateY(8px)',
                transition: `all 700ms ease ${idx === i ? 300 : 0}ms`,
              }}
            >
              <span>{s.door}</span>
              <span>{s.place}</span>
            </span>
          ))}
        </div>
      </div>

      {/* decorative rule + plus marks */}
      <div
        className="absolute left-[3.5%] right-[48.5%] top-[21vh] hidden h-px origin-left bg-black/20 md:block"
        style={{ transform: seen ? 'scaleX(1)' : 'scaleX(0)', transition: `transform 1400ms ${EASE} 300ms` }}
      />
      <span className="absolute left-[51.4%] top-[19.8vh] hidden text-[15px] font-light leading-none md:block">+</span>
      <span className="absolute bottom-[1.4vh] left-[51.4%] hidden text-[15px] font-light leading-none md:block">+</span>

      {/* ---------- header: title + tabs ---------- */}
      <Fade show={seen} className="absolute left-[5vw] top-[5vh] z-10 md:left-[3.5%] md:top-[9vh]">
        <span
          className="display"
          style={{ fontSize: 16, lineHeight: 0.95, textTransform: 'none', color: '#161514', letterSpacing: '-0.02em' }}
        >
          The
          <br />
          collection
        </span>
      </Fade>

      <Fade show={seen} delay={150} className="absolute left-[20.5%] top-[8.5vh] hidden flex-col gap-2 text-[11px] md:flex">
        {SUITES.map((s, i) => (
          <button
            key={s.name}
            onClick={() => pick(i)}
            className="relative w-fit cursor-pointer text-left"
            style={{ opacity: idx === i ? 1 : 0.5, transition: 'opacity 500ms ease' }}
          >
            {s.name}
            <span
              className="absolute -bottom-0.5 left-0 h-px w-full origin-left bg-current"
              style={{ transform: `scaleX(${idx === i ? 1 : 0})`, transition: `transform 600ms ${EASE}` }}
            />
          </button>
        ))}
      </Fade>

      {/* ---------- thumbnails ---------- */}
      <div className="absolute left-[3.5%] top-[40vh] hidden flex-col gap-4 md:flex">
        {SUITES.map((s, i) => (
          <Fade key={s.name} show={seen} delay={350 + i * 120} y={18}>
            <button onClick={() => pick(i)} className="relative block h-[64px] w-[52px] cursor-pointer">
              <img
                src={s.img}
                alt=""
                className="h-full w-full object-cover"
                style={{ opacity: idx === i ? 1 : 0.65, transition: 'opacity 500ms ease' }}
              />
              <span
                className="absolute -inset-[5px]"
                style={{
                  opacity: idx === i ? 1 : 0,
                  transform: idx === i ? 'scale(1)' : 'scale(1.3)',
                  transition: `all 600ms ${EASE}`,
                }}
              >
                <Brackets />
              </span>
            </button>
          </Fade>
        ))}
      </div>

      {/* ---------- main content ---------- */}
      <div className="absolute bottom-8 left-5 right-5 md:bottom-[9vh] md:left-[14.4%] md:right-[50%]">
        <Lines
          lines={['THREE', 'DOORS.', 'PICK ONE.']}
          colors={['#0f0f10', '#0f0f10', '#7b7d84']}
          show={seen}
          delay={200}
          size="clamp(2rem,5.4vw,6rem)"
        />

        <div className="mt-5 grid md:mt-7">
          {SUITES.map((s, i) => (
            <div
              key={s.name}
              className="col-start-1 row-start-1"
              style={{
                opacity: seen && idx === i ? 1 : 0,
                transform: seen && idx === i ? 'none' : 'translateY(14px)',
                transition: `opacity 600ms ease ${idx === i ? 250 : 0}ms, transform 900ms ${EASE} ${idx === i ? 250 : 0}ms`,
                pointerEvents: idx === i ? 'auto' : 'none',
              }}
            >
              <div className="text-[12px] font-semibold">{s.name}</div>
              <p className="mt-2 max-w-[34ch] text-[11.5px] leading-relaxed text-neutral-600">{s.desc}</p>
              <div className="mt-3 text-[11px] font-semibold">{s.price}</div>
            </div>
          ))}
        </div>

        <Fade show={seen} delay={700} className="mt-7 md:mt-9">
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="group relative inline-flex px-3.5 py-2.5 text-[11px] font-medium"
          >
            <span className="absolute inset-0 transition-all duration-300 group-hover:-inset-1">
              <Brackets size={7} />
            </span>
            <span className="relative">Request a viewing</span>
          </a>
        </Fade>
      </div>
    </section>
  )
}