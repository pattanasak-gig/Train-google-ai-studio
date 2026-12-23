import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import wokFireImg from './assets/images/padthai_wok_fire_1797999076483.jpg';
import ingredientsImg from './assets/images/padthai_ingredients_1797999076077.jpg';
import riverPrawnImg from './assets/images/padthai_river_prawn_1797999076078.jpg';
import diningTableImg from './assets/images/padthai_dining_table_1797999077301.jpg';
import classicEggImg from './assets/images/padthai_classic_egg_1797999077845.jpg';
import spicyWokImg from './assets/images/padthai_spicy_wok_1797999078716.jpg';

gsap.registerPlugin(ScrollTrigger);

const USER_PADTHAI_PHOTO = '/assets/aistudio/_______f112e4e0.jpg';

type DishId = 'classic' | 'egg' | 'spicy' | 'prawn';
type PortionLabel = 'ธรรมดา' | 'พิเศษ' | 'ชุดคู่ 2 จาน';
type SpiceLabel = 'ไม่เผ็ด' | 'เผ็ดกลาง' | 'เผ็ดจัดจ้าน';

interface BagItem {
  dish: DishId;
  portion: PortionLabel;
  spice: SpiceLabel;
  price: number;
  qty: number;
}

interface DishMeta {
  name: string;
  shortName: string;
  desc: string;
  basePrice: number;
  img: string;
  alt: string;
  cropLetterbox?: boolean;
}

const DISH_META: Record<DishId, DishMeta> = {
  classic: {
    name: 'ผัดไทยเส้นจันท์ดั้งเดิม',
    shortName: 'สูตรดั้งเดิม',
    desc: 'เส้นจันท์เหนียวนุ่ม เต้าหู้เหลือง กุ้งแห้ง ถั่วงอก และกุยช่ายสด',
    basePrice: 95,
    img: USER_PADTHAI_PHOTO,
    alt: 'ผัดไทยเส้นจันท์สูตรดั้งเดิม เสิร์ฟพร้อมถั่วงอก กุยช่าย ถั่วคั่ว พริกป่น และมะนาวสด',
    cropLetterbox: true,
  },
  egg: {
    name: 'ผัดไทยห่อไข่ลาวา',
    shortName: 'ห่อไข่ลาวา',
    desc: 'ห่อด้วยไข่ตาข่ายทองหอมกรอบนอกนุ่มใน เคียงกุ้งสดและเครื่องครบ',
    basePrice: 125,
    img: classicEggImg,
    alt: 'ผัดไทยห่อไข่ตาข่ายสีทองพร้อมกุ้งสด ถั่วงอก กุยช่าย ถั่วคั่ว และมะนาว',
  },
  spicy: {
    name: 'ผัดไทยกุ้งคั่วพริกเผา',
    shortName: 'คั่วพริกเผา',
    desc: 'ผัดไฟแรงคลุกพริกเผาคั่วหอมรสจัดจ้าน เสิร์ฟพร้อมกุ้งย่างไฟ',
    basePrice: 165,
    img: spicyWokImg,
    alt: 'ผัดไทยกุ้งคั่วพริกเผาสีส้มเงางาม โรยถั่วคั่ว พริกสดหั่นแว่น และมะนาว',
  },
  prawn: {
    name: 'ผัดไทยกุ้งแม่น้ำเผา',
    shortName: 'กุ้งแม่น้ำเผา',
    desc: 'กุ้งแม่น้ำตัวโตย่างเตาถ่าน ราดมันกุ้งคลุกซอสมะขามเข้มข้น',
    basePrice: 280,
    img: riverPrawnImg,
    alt: 'ผัดไทยกุ้งแม่น้ำเผาตัวใหญ่สองตัวบนจานเซรามิกสีเทาเข้ม',
  },
};

const HERO_DISH_IDS: DishId[] = ['classic', 'egg', 'prawn'];
const ALL_DISH_IDS: DishId[] = ['classic', 'egg', 'spicy', 'prawn'];

const PORTION_OPTIONS: { label: PortionLabel; delta: number; scale: number }[] = [
  { label: 'ธรรมดา', delta: 0, scale: 0.96 },
  { label: 'พิเศษ', delta: 30, scale: 1.0 },
  { label: 'ชุดคู่ 2 จาน', delta: 145, scale: 1.05 },
];

const SPICE_OPTIONS: SpiceLabel[] = ['ไม่เผ็ด', 'เผ็ดกลาง', 'เผ็ดจัดจ้าน'];

const SHOWCASE_STAGES = [
  {
    src: wokFireImg,
    alt: 'พ่อครัวผัดไทยกำลังสะบัดกระทะเหล็กบนเปลวไฟเตาถ่านในบรรยากาศกรุงเทพฯ ยามค่ำ',
    chapter: '01 / 04',
    title: 'ไฟแรงกระทะเหล็ก',
    sub: 'ผัดสดทีละจานบนเตาถ่าน ให้เส้นเคลือบซอสและมีกลิ่นหอมคั่วกระทะแท้',
  },
  {
    src: ingredientsImg,
    alt: 'วัตถุดิบทำผัดไทยจัดเรียงบนแผ่นหินสีเข้ม ทั้งเส้นจันท์ น้ำมะขามเปียก น้ำตาลมะพร้าว มะนาว เต้าหู้ และกุ้งแห้ง',
    chapter: '02 / 04',
    title: 'คัดสรรวัตถุดิบแท้',
    sub: 'เส้นจันท์เหนียวนุ่ม น้ำมะขามเปียกคั้นสด น้ำตาลมะพร้าวแม่กลอง และกุ้งแห้งชั้นดี',
  },
  {
    src: riverPrawnImg,
    alt: 'ผัดไทยกุ้งแม่น้ำเผาเสิร์ฟร้อนบนจานเซรามิกแฮนด์เมดพร้อมมะนาวและถั่วลิสงคั่ว',
    chapter: '03 / 04',
    title: 'กุ้งแม่น้ำย่างเตาถ่าน',
    sub: 'คัดกุ้งสดตัวโตทุกเช้า ย่างให้หอมเกรียมกำลังดีก่อนวางบนเส้นผัดไทยร้อนๆ',
  },
  {
    src: diningTableImg,
    alt: 'โต๊ะไม้ภายในร้านเตาผัดไทยยามเย็น พร้อมจานผัดไทย พวงเครื่องปรุงทองเหลือง และชาไทยเย็น',
    chapter: '04 / 04',
    title: 'มื้อค่ำอบอุ่นริมเจริญกรุง',
    sub: 'แวะมานั่งทานผัดไทยร้อนๆ คู่ชาไทยเย็นชื่นใจได้ทุกวันถึงสี่ทุ่ม',
  },
];

function computeItemPrice(dish: DishId, portion: PortionLabel): number {
  const base = DISH_META[dish].basePrice;
  if (portion === 'ชุดคู่ 2 จาน') {
    return base * 2 - 20;
  }
  const opt = PORTION_OPTIONS.find((p) => p.label === portion);
  return base + (opt?.delta ?? 0);
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [dish, setDish] = useState<DishId>('classic');
  const [portion, setPortion] = useState<PortionLabel>('ธรรมดา');
  const [spice, setSpice] = useState<SpiceLabel>('เผ็ดกลาง');
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [confirmedOrderNo, setConfirmedOrderNo] = useState<string | null>(null);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);
  const orderSeqRef = useRef<number>(1042);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 9;
      targetRotX = -ny * 7;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(-curRotY * 1.4).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.008})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 26,
          scale: 0.97,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 100);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const addToBag = () => {
    setConfirmedOrderNo(null);
    const itemPrice = computeItemPrice(dish, portion);
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.dish === dish &&
          item.portion === portion &&
          item.spice === spice
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        { dish, portion, spice, price: itemPrice, qty: 1 },
      ];
    });
    setDrawerOpen(true);
  };

  const updateBagQty = (idx: number, delta: number) => {
    setConfirmedOrderNo(null);
    setBag((prev) => {
      const next = [...prev];
      const updatedQty = next[idx].qty + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updatedQty };
      }
      return next;
    });
  };

  const handleCheckout = () => {
    if (bag.length === 0) return;
    const orderNum = `#${orderSeqRef.current}`;
    orderSeqRef.current += 1;
    setConfirmedOrderNo(orderNum);
    setBag([]);
  };

  const activeDish = DISH_META[dish];
  const currentPrice = computeItemPrice(dish, portion);
  const activeScale =
    PORTION_OPTIONS.find((p) => p.label === portion)?.scale ?? 1.0;
  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = bag.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-lockup" aria-label="เตาผัดไทย หน้าแรก">
            <svg
              className="brand-mark"
              width="24"
              height="20"
              viewBox="0 0 28 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 13C4 18.2 8.4 21 14 21C19.6 21 24 18.2 24 13H4Z"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M2 12.5H6M22 12.5H26"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M11 8C11 6 12.5 5.2 12.5 3.5M16.5 8.5C16.5 6.5 18 5.7 18 4"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
            <span>เตาผัดไทย</span>
          </a>

          <nav className="header-nav" aria-label="เมนูนำทางหลัก">
            <a href="#showcase" className="nav-link">
              เรื่องราว
            </a>
            <a href="#styles" className="nav-link">
              เปรียบเทียบรส
            </a>
            <a href="#craft" className="nav-link">
              วัตถุดิบ
            </a>
            <a href="#order" className="nav-link">
              สั่งอาหาร
            </a>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              id="theme-toggle"
              aria-label="สลับโหมดสีสว่างหรือมืด"
              title="สลับโหมดสี"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <svg
                id="theme-icon-sun"
                width="18"
                height="18"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="128" cy="128" r="56" stroke="currentColor" strokeWidth="18" />
                <line x1="128" y1="24" x2="128" y2="44" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="128" y1="212" x2="128" y2="232" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="24" y1="128" x2="44" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="212" y1="128" x2="232" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="54" y1="54" x2="68" y2="68" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="188" y1="188" x2="202" y2="202" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="54" y1="202" x2="68" y2="188" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="188" y1="68" x2="202" y2="54" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              </svg>
              <svg
                id="theme-icon-moon"
                width="18"
                height="18"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M210.69 158.18A96.78 96.78 0 0 1 192 160 96.11 96.11 0 0 1 96 64a96.78 96.78 0 0 1 1.82-18.69A96.04 96.04 0 1 0 210.69 158.18Z"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="icon-btn"
              id="bag-trigger"
              aria-label="เปิดตะกร้าสั่งอาหาร"
              onClick={() => setDrawerOpen(true)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="32"
                  y="72"
                  width="192"
                  height="144"
                  rx="16"
                  stroke="currentColor"
                  strokeWidth="18"
                />
                <path
                  d="M88 72V64a40 40 0 0 1 80 0v8"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
              </svg>
              <span className="bag-count" id="bag-count">
                {totalQty}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: Asymmetric Split Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <h1 className="hero-title">ผัดไทยเตาถ่าน หอมกลิ่นกระทะ</h1>
              <p className="hero-sub">
                เส้นจันท์เหนียวนุ่มผัดซอสมะขามเคี่ยว 4 ชั่วโมง บนไฟแรงกระทะเหล็กทีละจาน
                เสิร์ฟร้อนพร้อมกุ้งแม่น้ำเผาและเครื่องเคียงสดใหม่ทุกวัน
              </p>

              <div className="hero-actions">
                <a href="#order" className="btn btn-primary">
                  สั่งผัดไทยเลย
                </a>
                <a href="#showcase" className="btn btn-ghost">
                  ดูขั้นตอนการผัด
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="64"
                      y1="64"
                      x2="192"
                      y2="192"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="88 192 192 192 192 88"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>

              <div className="hero-meta">
                <span>เปิดทุกวัน 11:00 – 22:00 น.</span>
                <span aria-hidden="true">·</span>
                <span>ซอยเจริญกรุง 42 กรุงเทพฯ</span>
                <span aria-hidden="true">·</span>
                <span>ทำสดจานต่อจาน</span>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="plate-tilt-wrap"
                ref={tiltWrapRef}
                id="plate-tilt-wrap"
              >
                <div className="dish-frame dish-frame-hero">
                  <img
                    src={activeDish.img}
                    alt={activeDish.alt}
                    className={`dish-hero-img${activeDish.cropLetterbox ? ' is-crop-letterbox' : ''}`}
                    id="hero-dish-img"
                    referrerPolicy="no-referrer"
                    width={640}
                    height={360}
                  />
                </div>
              </div>
              <div className="dish-shadow" ref={shadowRef} aria-hidden="true" />

              <div
                className="hero-swatches"
                role="radiogroup"
                aria-label="เลือกดูเมนูผัดไทยยอดนิยม"
              >
                {HERO_DISH_IDS.map((key) => {
                  const meta = DISH_META[key];
                  const isActive = dish === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      className={`swatch-btn${isActive ? ' is-active' : ''}`}
                      aria-checked={isActive}
                      onClick={() => setDish(key)}
                    >
                      {meta.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 4-Stage Culinary Showcase */}
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.chapter}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <img
                    src={stage.src}
                    alt={stage.alt}
                    className="showcase-img"
                    referrerPolicy="no-referrer"
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <span className="showcase-chapter">
                  {SHOWCASE_STAGES[activeStage].chapter}
                </span>
                <h2 className="caption-title" id="caption-title">
                  {SHOWCASE_STAGES[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {SHOWCASE_STAGES[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="ขั้นตอนการทำผัดไทย"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.chapter}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                    aria-label={`ดูขั้นตอนที่ ${i + 1}`}
                    onClick={() => selectStage(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Flavor Comparison Slider */}
        <section id="styles" className="thermal-section">
          <div className="container thermal-grid">
            <div
              className="comparison-wrap"
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer">
                <img
                  src={spicyWokImg}
                  alt="ผัดไทยกุ้งคั่วพริกเผารสจัดจ้านพร้อมกุ้งย่างไฟและพริกสด"
                  className="comparison-img"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div
                className="comparison-layer comparison-cold"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 380ms var(--ease-out)'
                    : 'none',
                }}
              >
                <img
                  src={classicEggImg}
                  alt="ผัดไทยห่อไข่ตาข่ายดั้งเดิมรสกลมกล่อมหวานอมเปรี้ยว"
                  className="comparison-img"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                role="slider"
                tabIndex={0}
                aria-label="เลื่อนเปรียบเทียบระหว่างผัดไทยห่อไข่และผัดไทยคั่วพริกเผา"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 380ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <polyline
                      points="176 144 208 176 176 208"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="48"
                      y1="176"
                      x2="208"
                      y2="176"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="80 112 48 80 80 48"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="208"
                      y1="80"
                      x2="48"
                      y2="80"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="thermal-copy">
              <h2 className="section-title">กลมกล่อมดั้งเดิม หรือเผ็ดหอมพริกคั่ว</h2>
              <p className="section-sub">
                เลื่อนแถบเพื่อเทียบสองสไตล์ซิกเนเจอร์ของร้าน ทั้งแบบห่อไข่ตาข่ายนุ่มละมุน
                เปรี้ยวหวานลงตัว และแบบคั่วพริกเผาหอมไฟจัดจ้านพร้อมกุ้งย่าง
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="เลือกรสชาติผัดไทย"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  ห่อไข่ดั้งเดิม
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  คั่วพริกเผา
                </button>
              </div>

              <div className="thermal-metrics">
                <div className="metric-item">
                  <span className="metric-value">4 ชม.</span>
                  <span className="metric-label">เวลาเคี่ยวซอสมะขาม</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value">220°C</span>
                  <span className="metric-label">ความร้อนกระทะเหล็ก</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Asymmetric 3-Tile Editorial Bento */}
        <section id="craft" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <h2 className="section-title">ใส่ใจทุกรายละเอียดก่อนถึงจาน</h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile">
                <img
                  src={riverPrawnImg}
                  alt="กุ้งแม่น้ำเผาตัวใหญ่เสิร์ฟบนผัดไทยเส้นจันท์ร้อนๆ"
                  className="bento-img"
                  referrerPolicy="no-referrer"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">กุ้งแม่น้ำคัดสดทุกเช้า</h3>
                  <p className="bento-sub">
                    ย่างบนเตาถ่านให้เปลือกหอมกรอบ มันกุ้งเยิ้มคลุกเคล้าซอสมะขามสูตรเข้มข้น
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-top reveal-tile">
                <img
                  src={ingredientsImg}
                  alt="วัตถุดิบสดใหม่สำหรับผัดไทย เช่น มะขามเปียก น้ำตาลมะพร้าว และเส้นจันท์"
                  className="bento-img"
                  referrerPolicy="no-referrer"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">ซอสมะขามสูตรต้นตำรับ</h3>
                  <p className="bento-sub">
                    มะขามเปียกคั้นสด น้ำตาลมะพร้าวแม่กลอง และน้ำปลาแท้หมักธรรมชาติ
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title">ผัดสดทีละจาน</h3>
                    <p className="bento-sub">กระทะเหล็กหนาเก็บความร้อนทั่วถึง</p>
                  </div>
                  <span className="spec-meta">200 กรัม / จาน</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 5: Interactive Menu Configurator & Order */}
        <section id="order" className="order-section">
          <div className="container order-grid">
            <div>
              <div className="order-preview" id="order-preview">
                <div
                  className="order-frame"
                  style={{ transform: `scale(${activeScale})` }}
                >
                  <img
                    src={activeDish.img}
                    alt={activeDish.alt}
                    className={`order-dish-img${activeDish.cropLetterbox ? ' is-crop-letterbox' : ''}`}
                    id="order-dish-img"
                    referrerPolicy="no-referrer"
                    width={640}
                    height={360}
                  />
                </div>
              </div>
              <div className="order-caption-bar">
                <span>{activeDish.desc}</span>
              </div>
            </div>

            <div className="order-panel">
              <h2 className="section-title">{activeDish.name}</h2>
              <p className="order-price" id="order-price">
                ฿{currentPrice.toLocaleString('th-TH')}
              </p>

              <div className="config-group">
                <span className="config-label">เลือกเมนูผัดไทย</span>
                <div className="option-row">
                  {ALL_DISH_IDS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={`pill-option${dish === key ? ' is-active' : ''}`}
                      onClick={() => setDish(key)}
                    >
                      {DISH_META[key].shortName}
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">ขนาดเสิร์ฟ</span>
                <div className="option-row">
                  {PORTION_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      className={`pill-option${portion === opt.label ? ' is-active' : ''}`}
                      onClick={() => setPortion(opt.label)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">ระดับความเผ็ด</span>
                <div className="option-row">
                  {SPICE_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`pill-option${spice === opt ? ' is-active' : ''}`}
                      onClick={() => setSpice(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="spec-list">
                <div className="spec-row">
                  <span className="spec-key">เวลาเตรียมอาหาร</span>
                  <span className="spec-val">ผัดสดประมาณ 5–8 นาที</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">เครื่องเคียงฟรี</span>
                  <span className="spec-val">ถั่วงอก กุยช่าย ถั่วคั่ว พริกป่น มะนาวสด</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">รับอาหาร</span>
                  <span className="spec-val">ทานที่ร้าน รับกลับบ้าน หรือส่งด่วนในพื้นที่</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full"
                id="add-to-bag-btn"
                onClick={addToBag}
              >
                เพิ่มลงตะกร้า - ฿{currentPrice.toLocaleString('th-TH')}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">เตาผัดไทย</span>
          <span>เปิดทุกวัน 11:00 – 22:00 น. · ซอยเจริญกรุง 42 กรุงเทพฯ · โทร 02-884-1920</span>
          <span>© 2026 เตาผัดไทย</span>
        </div>
      </footer>

      {/* Slide-Over Order Bag Drawer */}
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            ตะกร้าสั่งอาหาร
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="ปิดตะกร้า"
            onClick={() => setDrawerOpen(false)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="200"
                y1="56"
                x2="56"
                y2="200"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <line
                x1="200"
                y1="200"
                x2="56"
                y2="56"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          {confirmedOrderNo ? (
            <div className="drawer-confirm">
              <div className="drawer-confirm-title">
                ยืนยันคำสั่งซื้อ {confirmedOrderNo}
              </div>
              <p className="drawer-confirm-sub">
                ทางร้านกำลังตั้งกระทะผัดร้อนๆ ให้คุณ รอรับอาหารได้ภายในประมาณ 15–20 นาทีครับ
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm drawer-confirm-btn"
                onClick={() => {
                  setConfirmedOrderNo(null);
                  setDrawerOpen(false);
                }}
              >
                กลับไปหน้าเมนู
              </button>
            </div>
          ) : bag.length === 0 ? (
            <div className="drawer-empty" id="drawer-empty">
              <p>ยังไม่มีรายการผัดไทยในตะกร้า</p>
              <a
                href="#order"
                className="btn btn-primary btn-sm"
                onClick={() => setDrawerOpen(false)}
              >
                เลือกเมนูผัดไทย
              </a>
            </div>
          ) : (
            <div className="drawer-items" id="drawer-items">
              {bag.map((item, idx) => {
                const meta = DISH_META[item.dish];
                return (
                  <div
                    key={`${item.dish}-${item.portion}-${item.spice}`}
                    className="bag-item"
                  >
                    <div className="bag-thumb-frame">
                      <img
                        src={meta.img}
                        alt={meta.name}
                        className={`bag-item-thumb${meta.cropLetterbox ? ' is-crop-letterbox' : ''}`}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="bag-item-info">
                      <div className="bag-item-name">{meta.name}</div>
                      <div className="bag-item-meta">
                        {item.portion} · {item.spice}
                      </div>
                      <div className="bag-item-price">
                        ฿{(item.price * item.qty).toLocaleString('th-TH')}
                      </div>
                      <div className="bag-qty-row">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="ลดจำนวน"
                          onClick={() => updateBagQty(idx, -1)}
                        >
                          -
                        </button>
                        <span className="bag-qty">{item.qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="เพิ่มจำนวน"
                          onClick={() => updateBagQty(idx, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="drawer-footer" id="drawer-footer" hidden={bag.length === 0}>
          <div className="drawer-total-row">
            <span>ยอดรวมทั้งหมด</span>
            <span className="drawer-total" id="drawer-total">
              ฿{totalPrice.toLocaleString('th-TH')}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-full"
            id="checkout-btn"
            onClick={handleCheckout}
          >
            ยืนยันสั่งซื้อ
          </button>
        </div>
      </aside>
    </>
  );
}
