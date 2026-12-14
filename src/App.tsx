import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Menu, Minus, Plus, Quote, Star, X } from 'lucide-react';
import BenefitsCarton3D from './components/three/BenefitsCarton3D';
import PackagingBlueprint3D from './components/three/PackagingBlueprint3D';
import FaqCarton3D from './components/three/FaqCarton3D';
import {
  EditorialAvatar,
  PackagingArticleArtwork,
  SunriseHabitArtwork,
} from './components/EditorialVisuals';
import { SafeImage } from './components/SafeImage';
import { CartItem, ShopDrawer } from './components/ShopDrawer';
import { ArticleModal } from './components/ArticleModal';
import { AccountModal } from './components/AccountModal';
import {
  FAQ_ITEMS,
  JOURNAL_ARTICLES,
  JournalArticle,
  ProductOption,
  SAVOR_PRODUCTS,
  TESTIMONIALS,
} from './data/savorData';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const pageRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [activeArticle, setActiveArticle] = useState<JournalArticle | null>(null);
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: ProductOption, isSubscription: boolean) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.product.id === product.id && i.isSubscription === isSubscription,
      );
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { product, isSubscription, quantity: 1 }];
    });
  };

  const handleUpdateQty = (productId: string, isSubscription: boolean, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.isSubscription === isSubscription
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64, duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-wordmark', {
        y: 30,
        opacity: 0,
        duration: 1.0,
        delay: 0.16,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.to('.hero-bg-img', {
        scale: 1.07,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-card',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.utils.toArray<HTMLElement>('.reveal-block').forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 87%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.stat-counter').forEach((el) => {
        const target = Number(el.dataset.target || 0);
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.val)}%`;
          },
        });
      });
    }, pageRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const currentTestimonial = TESTIMONIALS[activeTestimonialIdx];

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F5F5F5] text-[#111111] overflow-x-clip">
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-[#F5F5F5]/95">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('top');
            }}
            className="font-display text-[17px] font-medium tracking-tight text-[#111111] whitespace-nowrap shrink-0"
          >
            Savor
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[10px] font-medium tracking-[0.06em] text-[#111111]/85"
          >
            <button
              type="button"
              onClick={() => {
                if (cart.length === 0) {
                  handleAddToCart(SAVOR_PRODUCTS[0], true);
                }
                setShopOpen(true);
              }}
              className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              SHOP
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('science')}
              className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              SCIENCE
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ABOUT
            </button>
          </nav>

          <div className="flex items-center gap-6 shrink-0">
            <button
              type="button"
              onClick={() => setShopOpen(true)}
              className="hidden md:inline-block text-[10px] font-medium tracking-[0.06em] text-[#111111]/85 hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              BAG ({totalBagCount})
            </button>
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="hidden md:inline-block text-[10px] font-medium tracking-[0.06em] text-[#111111]/85 hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ACCOUNT
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden w-10 h-10 flex items-center justify-center text-[#111111] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-[#F5F5F5] border-t border-[#111111]/10 px-6 py-4 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setShopOpen(true);
              }}
              className="block w-full text-left py-2 text-xs font-medium tracking-[0.06em]"
            >
              SHOP · BAG ({totalBagCount})
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('science')}
              className="block w-full text-left py-2 text-xs font-medium tracking-[0.06em]"
            >
              SCIENCE
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="block w-full text-left py-2 text-xs font-medium tracking-[0.06em]"
            >
              ABOUT
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setAccountOpen(true);
              }}
              className="block w-full text-left py-2 text-xs font-medium tracking-[0.06em]"
            >
              ACCOUNT
            </button>
          </div>
        )}
      </header>

      <main
        id="top"
        className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 pt-1 space-y-16 md:space-y-24"
      >
        {/* 1. HERO SECTION */}
        <section className="hero-card relative rounded-[16px] md:rounded-[22px] overflow-hidden min-h-[560px] sm:min-h-[600px] lg:min-h-[620px] flex flex-col justify-between bg-[#46493E]">
          <SafeImage
            src="/src/assets/images/hero_savor_hand_1796888989622.jpg"
            alt="Hand holding a Savor 0.5L cold-pressed green supplement carton by sunlit coastal ocean"
            className="hero-bg-img absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b md:bg-gradient-to-r from-black/45 via-black/15 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15"
          />

          {/* Centered on mobile, top-left on desktop */}
          <div className="relative z-10 px-6 pt-10 sm:p-10 lg:p-12 max-w-lg mx-auto md:mx-0 text-center md:text-left">
            <h1
              className="hero-reveal font-display font-medium text-white tracking-tight leading-[1.04]"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)', textWrap: 'balance' }}
            >
              Sip the Future of Wellness.
            </h1>
            <p className="hero-reveal mt-3 text-xs sm:text-[13px] text-white/90 max-w-[38ch] mx-auto md:mx-0 leading-relaxed">
              Premium cold-pressed supplements packaged cleanly for your body and the planet.
            </p>
            <div className="hero-reveal mt-5">
              <button
                type="button"
                onClick={() => setShopOpen(true)}
                className="inline-flex items-center justify-center rounded-full bg-white text-[#111111] px-6 py-2.5 text-[10px] font-semibold tracking-[0.06em] hover:bg-[#F0EFEA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                SHOP NOW
              </button>
            </div>
          </div>

          {/* Bottom Architectural Display Logotype */}
          <div
            aria-hidden="true"
            className="hero-wordmark relative z-10 select-none pointer-events-none px-2 sm:px-6 -mb-3 sm:-mb-6 lg:-mb-8"
          >
            <div className="font-display font-medium tracking-[-0.045em] text-white/48 leading-[0.76] text-[27vw] sm:text-[22vw] lg:text-[238px] text-center">
              savor
            </div>
          </div>
        </section>

        {/* 2. ABOUT SAVOR SECTION */}
        <section id="about" className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="md:col-span-6 flex flex-col justify-between gap-7 py-1">
            <div className="reveal-block max-w-md mx-auto md:mx-0 text-center md:text-left space-y-3.5">
              <p className="text-[10px] font-medium tracking-[0.08em] text-[#5A5D5A]">
                ABOUT SAVOR
              </p>
              <h2
                className="font-display font-medium text-[#111111] tracking-tight leading-[1.12]"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', textWrap: 'balance' }}
              >
                Savor - Crafted For Your Daily Vitality
              </h2>
              <p className="text-xs sm:text-[13px] text-[#5A5D5A] leading-relaxed max-w-[44ch] mx-auto md:mx-0">
                At Savor, we believe wellness should feel as effortless as it is nourishing.
                That&apos;s why we craft cold-pressed functional supplement juices made with clean
                ingredients.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShopOpen(true)}
                  className="w-full md:w-auto inline-flex items-center justify-center rounded-full border border-[#111111]/35 text-[#111111] px-7 py-2.5 text-[10px] font-semibold tracking-[0.06em] hover:bg-[#111111] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  SHOP NOW
                </button>
              </div>
            </div>

            {/* 50K+ Happy Wellness Seekers Banner */}
            <div className="reveal-block relative rounded-[16px] overflow-hidden bg-gradient-to-r from-[#2A353E] via-[#344350] to-[#242D35] text-white px-5 py-5 sm:px-6 flex items-center justify-center md:justify-start gap-4">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_80%_20%,#8AB4C8,transparent_60%)]"
              />
              <div className="relative z-10 flex items-center -space-x-2.5">
                <EditorialAvatar variant="sarah" className="w-9 h-9 ring-2 ring-[#2B3742]" />
                <EditorialAvatar variant="marcus" className="w-9 h-9 ring-2 ring-[#2B3742]" />
                <EditorialAvatar variant="elena" className="w-9 h-9 ring-2 ring-[#2B3742]" />
                <EditorialAvatar variant="noah" className="w-9 h-9 ring-2 ring-[#2B3742]" />
              </div>
              <div className="relative z-10 text-xs sm:text-[13px] font-medium leading-snug tabular-nums">
                50K+ Happy
                <br />
                Wellness Seekers
              </div>
            </div>
          </div>

          <div className="md:col-span-6 reveal-block">
            <div className="relative rounded-[18px] overflow-hidden h-[400px] sm:h-[460px] md:h-full md:min-h-[450px] bg-[#2D3843]">
              <SafeImage
                src="/src/assets/images/about_man_coast_1796888990575.jpg"
                alt="Man holding Savor cold-pressed juice carton along a rocky ocean coastline"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
              />
              <div className="absolute bottom-6 left-6 right-6 z-10">
                <p className="font-display text-xl sm:text-2xl font-medium text-white leading-[1.15] max-w-[15ch]">
                  A Better You Starts with Savor
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. SAVOR - BENEFITS (THREE.JS INTERACTIVE POURING CARTON) */}
        <section id="benefits" className="pt-2">
          <div className="reveal-block text-center max-w-md mx-auto space-y-2.5">
            <p className="text-[10px] font-medium tracking-[0.08em] text-[#5A5D5A]">
              SAVOR - BENEFITS
            </p>
            <p className="text-xs sm:text-[13px] text-[#2B2D2B] leading-relaxed">
              The Savor carton delivers the pure vitality of cold-pressed functional juice, packaged
              with plant-based materials and a lighter footprint for the planet.
            </p>
          </div>

          <div className="relative mt-4 lg:mt-6">
            {/* Desktop Floating Metric Callouts positioned cleanly like reference */}
            <div className="hidden md:block absolute top-[12%] left-[4%] lg:left-[8%] z-10 pointer-events-none reveal-block">
              <div
                className="stat-counter font-display text-3xl lg:text-[40px] font-medium tracking-tight tabular-nums text-[#111111]"
                data-target="97"
              >
                97%
              </div>
              <div className="text-xs font-medium text-[#2B2D2B] mt-0.5">
                Plant-based materials
              </div>
            </div>

            <div className="hidden md:block absolute top-[12%] right-[4%] lg:right-[8%] z-10 pointer-events-none reveal-block">
              <div
                className="stat-counter font-display text-3xl lg:text-[40px] font-medium tracking-tight tabular-nums text-[#111111]"
                data-target="65"
              >
                65%
              </div>
              <div className="text-xs font-medium text-[#2B2D2B] mt-0.5">
                Lower carbon footprint
              </div>
            </div>

            <div className="hidden md:block absolute bottom-[4%] left-[43%] lg:left-[46%] z-10 pointer-events-none reveal-block">
              <div
                className="stat-counter font-display text-3xl lg:text-[40px] font-medium tracking-tight tabular-nums text-[#111111]"
                data-target="18"
              >
                18%
              </div>
              <div className="text-xs font-medium text-[#2B2D2B] mt-0.5">
                Lower climate impact
              </div>
            </div>

            {/* 3D Interactive Pouring Carton */}
            <BenefitsCarton3D />

            {/* Mobile 3-Column Metrics Row */}
            <div className="grid grid-cols-3 gap-3 mt-3 md:hidden">
              <div>
                <div className="font-display text-2xl font-medium tabular-nums">97%</div>
                <div className="text-[11px] text-[#5A5D5A] leading-tight mt-0.5">
                  Plant-based materials
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-medium tabular-nums">65%</div>
                <div className="text-[11px] text-[#5A5D5A] leading-tight mt-0.5">
                  Lower carbon footprint
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-medium tabular-nums">18%</div>
                <div className="text-[11px] text-[#5A5D5A] leading-tight mt-0.5">
                  Lower climate impact
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. PURE VITALITY, ZERO COMPROMISE */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-stretch">
          {/* Desktop Left Photo / Mobile Bottom Row Left Photo */}
          <div className="order-2 md:order-1 md:col-span-6 reveal-block">
            <div className="grid grid-cols-[1.15fr_0.85fr] md:grid-cols-1 gap-3 h-full">
              <div className="rounded-[16px] md:rounded-[20px] overflow-hidden h-[250px] sm:h-[340px] md:h-[540px] bg-[#DFE6E9]">
                <SafeImage
                  src="/src/assets/images/vitality_grass_stretch_1796888990065.jpg"
                  alt="Runner leaping in mid-air and athlete stretching on sunlit green park grass"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              {/* Mobile-only right-hand companion portrait matching reference mobile view */}
              <div className="md:hidden rounded-[16px] overflow-hidden h-[250px] sm:h-[340px] bg-[#D9DDD4]">
                <SafeImage
                  src="/src/assets/images/vitality_portrait_man_1796888990155.jpg"
                  alt="Smiling athlete outdoors surrounded by sunlit foliage"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          {/* Desktop Right Text + Bottom Portrait / Mobile Top Text */}
          <div className="order-1 md:order-2 md:col-span-6 flex flex-col justify-between gap-8 py-1">
            <div className="reveal-block max-w-md mx-auto md:mx-0 text-center md:text-left space-y-3.5 md:pt-4">
              <h2
                className="font-display font-medium text-[#111111] tracking-tight leading-[1.1]"
                style={{ fontSize: 'clamp(1.75rem, 3.1vw, 2.45rem)', textWrap: 'balance' }}
              >
                Pure Vitality, Zero Compromise
              </h2>
              <p className="text-xs sm:text-[13px] text-[#5A5D5A] leading-relaxed max-w-[42ch] mx-auto md:mx-0">
                Cold-pressed daily nutrients crafted for instant energy and effortless wellness.
                Sourced from nature, delivered clean.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShopOpen(true)}
                  className="w-full md:w-auto inline-flex items-center justify-center rounded-full bg-[#111111] text-white px-7 py-3 text-[10px] font-semibold tracking-[0.06em] hover:bg-[#2B2B2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  TRY SAVOR TODAY
                </button>
              </div>
            </div>

            <div className="hidden md:flex reveal-block justify-end">
              <div className="rounded-[18px] overflow-hidden w-full max-w-[270px] aspect-[3/3.6] bg-[#D9DDD4]">
                <SafeImage
                  src="/src/assets/images/vitality_portrait_man_1796888990155.jpg"
                  alt="Smiling athlete outdoors surrounded by sunlit foliage"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 5. THE ECO-CONSCIOUS PACKAGING BEHIND SAVOR */}
        <section id="packaging" className="pt-2">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Heading + Bottom CAP Callout */}
            <div className="lg:col-span-3 flex flex-col justify-between gap-8 lg:min-h-[370px] text-center lg:text-left">
              <h2
                className="reveal-block font-display font-medium text-[#111111] tracking-tight leading-[1.1] max-w-xs mx-auto lg:mx-0"
                style={{ fontSize: 'clamp(1.7rem, 2.7vw, 2.2rem)', textWrap: 'balance' }}
              >
                The Eco-Conscious Packaging Behind Savor
              </h2>

              <div className="hidden lg:block reveal-block space-y-1">
                <div className="text-[10px] font-semibold tracking-[0.08em] text-[#111111]">
                  CAP
                </div>
                <p className="text-[11px] text-[#5A5D5A] leading-relaxed max-w-[30ch]">
                  Cap derived from bio-based tall oil, a renewable byproduct from the Nordic
                  paper-making process.
                </p>
              </div>
            </div>

            {/* Center 3D Unfolded Die-Cut Blueprint */}
            <div className="lg:col-span-6 reveal-block">
              <PackagingBlueprint3D />
            </div>

            {/* Right LINING + CARTON Callouts (Centered vertical stack on mobile) */}
            <div className="lg:col-span-3 flex flex-col justify-between gap-6 lg:gap-8 lg:min-h-[370px] text-center lg:text-left">
              <div className="reveal-block space-y-1 max-w-xs mx-auto lg:mx-0">
                <div className="text-[10px] font-semibold tracking-[0.08em] text-[#111111]">
                  LINING
                </div>
                <p className="text-[11px] text-[#5A5D5A] leading-relaxed">
                  Ultra-thin protective barrier lining designed to preserve freshness and block
                  external elements safely.
                </p>
              </div>

              <div className="lg:hidden space-y-1 max-w-xs mx-auto">
                <div className="text-[10px] font-semibold tracking-[0.08em] text-[#111111]">
                  CAP
                </div>
                <p className="text-[11px] text-[#5A5D5A] leading-relaxed">
                  Cap derived from bio-based tall oil, a renewable byproduct from the Nordic
                  paper-making process.
                </p>
              </div>

              <div className="reveal-block space-y-1 max-w-xs mx-auto lg:mx-0">
                <div className="text-[10px] font-semibold tracking-[0.08em] text-[#111111]">
                  CARTON
                </div>
                <p className="text-[11px] text-[#5A5D5A] leading-relaxed">
                  Crafted from FSC® certified paper, sourced from responsibly managed Nordic forests
                  and controlled wood networks.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. WHAT SAVOR USERS ARE SAYING */}
        <section className="reveal-block relative rounded-[20px] md:rounded-[24px] overflow-hidden min-h-[580px] sm:min-h-[480px] lg:min-h-[510px] flex flex-col justify-between p-5 sm:p-10 lg:p-12 bg-[#3B5E6F]">
          <SafeImage
            src="/src/assets/images/testimonial_ocean_carton_1796888990611.jpg"
            alt="Two hands holding a matte beige Savor carton against calm ocean waves"
            className="absolute inset-0 w-full h-full object-cover object-center sm:object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b sm:bg-gradient-to-r from-[#2D4856]/60 via-[#2D4856]/20 to-transparent"
          />

          <div className="relative z-10 max-w-sm mx-auto sm:mx-0 text-center sm:text-left pt-2 sm:pt-0">
            <h2
              className="font-display font-medium text-white tracking-tight leading-[1.1]"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', textWrap: 'balance' }}
            >
              What Savor Users Are Saying
            </h2>
          </div>

          <div className="relative z-10 mt-auto w-full max-w-[350px] mx-auto sm:mx-0 rounded-[16px] bg-white text-[#111111] p-5 sm:p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <Quote className="w-6 h-6 text-[#111111]/75 stroke-[1.5]" />
              <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                {Array.from({ length: currentTestimonial.rating }).map((_, idx) => (
                  <Star key={idx} className="w-3.5 h-3.5 fill-[#E49D28] text-[#E49D28]" />
                ))}
              </div>
            </div>

            <blockquote className="text-[13px] sm:text-sm text-[#232523] leading-relaxed min-h-[70px]">
              &ldquo;{currentTestimonial.quote}&rdquo;
            </blockquote>

            <div className="flex flex-col items-center gap-2 pt-1">
              <div className="flex items-center -space-x-2">
                {TESTIMONIALS.map((item, idx) => {
                  const selected = idx === activeTestimonialIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTestimonialIdx(idx)}
                      aria-label={`Read review from ${item.name}`}
                      className={`rounded-full transition-transform cursor-pointer ${
                        selected
                          ? 'ring-2 ring-[#111111] scale-110 z-10'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      <EditorialAvatar variant={item.avatarId} className="w-8 h-8" />
                    </button>
                  );
                })}
              </div>
              <div className="text-center">
                <div className="text-[11px] font-semibold text-[#111111]">
                  {currentTestimonial.name}
                </div>
                <div className="text-[10px] text-[#5A5D5A]">{currentTestimonial.role}</div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. SCIENCE, STORIES & SUSTAINABLE LIVING */}
        <section id="science" className="space-y-7">
          <div className="reveal-block flex flex-col md:flex-row md:items-end justify-between gap-3 text-center md:text-left">
            <h2
              className="font-display font-medium text-[#111111] tracking-tight leading-[1.1] max-w-md mx-auto md:mx-0"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', textWrap: 'balance' }}
            >
              Science, Stories &amp; Sustainable Living
            </h2>
            <p className="text-[11px] sm:text-xs text-[#5A5D5A] max-w-[34ch] mx-auto md:mx-0 leading-relaxed">
              Expert insights into daily vitality rituals - written to help you get the most out of
              every plant-based drop.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1.45fr_1fr_1fr] gap-5 items-start">
            {JOURNAL_ARTICLES.map((article, idx) => {
              const aspectClass =
                idx === 0
                  ? 'aspect-[4/3.65]'
                  : idx === 1
                    ? 'aspect-[4/3.1]'
                    : 'aspect-[4/2.45]';

              return (
                <article
                  key={article.id}
                  onClick={() => setActiveArticle(article)}
                  className="reveal-block group cursor-pointer space-y-2.5"
                >
                  <div
                    className={`rounded-[14px] overflow-hidden bg-[#EBEAE8] ${aspectClass} transition-transform duration-300 group-hover:-translate-y-0.5`}
                  >
                    {article.imageSrc ? (
                      <SafeImage
                        src={article.imageSrc}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : article.visualVariant === 'packaging' ? (
                      <PackagingArticleArtwork />
                    ) : (
                      <SunriseHabitArtwork />
                    )}
                  </div>

                  <div className="space-y-1 pt-0.5">
                    <div className="flex items-center gap-2 text-[10px] text-[#5A5D5A]">
                      <span className="font-semibold uppercase tracking-[0.06em] text-[#111111]">
                        {article.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTime}</span>
                    </div>
                    <h3 className="font-display text-sm sm:text-[15px] font-medium text-[#111111] leading-snug group-hover:underline underline-offset-4">
                      {article.title}
                    </h3>
                    <div className="text-[10px] text-[#5A5D5A]">{article.date}</div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 8. FREQUENTLY ASKED QUESTIONS */}
        <section id="faq" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pt-2">
          <div className="lg:col-span-5 reveal-block space-y-3 text-center lg:text-left">
            <h2
              className="font-display font-medium text-[#111111] tracking-tight leading-[1.1]"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', textWrap: 'balance' }}
            >
              Frequently Asked Questions
            </h2>
            <p className="text-[11px] sm:text-xs text-[#5A5D5A] leading-relaxed max-w-[34ch] mx-auto lg:mx-0">
              Find answers to common questions about our cold-pressed daily green juice
              subscriptions and plant-based packaging.
            </p>
            <div className="pt-2 flex justify-center lg:justify-start">
              <FaqCarton3D />
            </div>
          </div>

          <div className="lg:col-span-7 reveal-block">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="border-b border-[#111111]/15">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="font-display text-xs sm:text-sm font-medium text-[#111111] group-hover:text-[#353835]">
                      {item.question}
                    </span>
                    <span className="w-6 h-6 rounded-full border border-[#111111]/30 flex items-center justify-center shrink-0 text-[#111111] group-hover:bg-[#111111] group-hover:text-white transition-colors">
                      {isOpen ? <Minus className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="pb-4 pr-10 text-xs text-[#5A5D5A] leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* 9. FOOTER */}
      <footer className="mt-20 md:mt-24 bg-[#0D0D0D] text-white">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 lg:px-10 py-12 sm:py-14 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <div className="font-display text-2xl font-medium tracking-tight">Savor</div>
              <p className="text-xs text-white/65 max-w-[30ch] leading-relaxed">
                Subscribe to Savor updates &amp; be the first to know about our promotions as well
                as news.
              </p>

              {!newsletterOpen && !newsletterSubscribed ? (
                <button
                  type="button"
                  onClick={() => setNewsletterOpen(true)}
                  className="text-[11px] font-medium text-white/80 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Join newsletter
                </button>
              ) : newsletterSubscribed ? (
                <p className="text-[11px] text-[#98B48B]">
                  Subscribed. Welcome to Savor updates.
                </p>
              ) : (
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex items-center gap-2 max-w-xs pt-1"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    aria-label="Email address for Savor newsletter"
                    className="flex-1 min-w-0 rounded-full bg-white/10 border border-white/15 px-3.5 py-2 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-white/50"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-white text-[#111111] px-4 py-2 text-[11px] font-semibold hover:bg-white/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Join
                  </button>
                </form>
              )}
            </div>

            <div className="md:col-span-7 grid grid-cols-3 gap-6 text-[10px] tracking-[0.06em]">
              <div className="space-y-2.5">
                <div className="text-white/50 font-medium">CATALOGUE</div>
                <ul className="space-y-2 text-white/85">
                  <li>
                    <button
                      type="button"
                      onClick={() => setShopOpen(true)}
                      className="hover:text-white cursor-pointer"
                    >
                      SHOP
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('science')}
                      className="hover:text-white cursor-pointer"
                    >
                      SCIENCE
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('about')}
                      className="hover:text-white cursor-pointer"
                    >
                      ABOUT
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('benefits')}
                      className="hover:text-white cursor-pointer"
                    >
                      INGREDIENTS
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setShopOpen(true)}
                      className="hover:text-white cursor-pointer"
                    >
                      DAILY GREEN
                    </button>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <div className="text-white/50 font-medium">INFORMATION</div>
                <ul className="space-y-2 text-white/85">
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('about')}
                      className="hover:text-white cursor-pointer"
                    >
                      REVIEWS
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setShopOpen(true)}
                      className="hover:text-white cursor-pointer"
                    >
                      PAYMENT AND DELIVERY
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('faq')}
                      className="hover:text-white cursor-pointer"
                    >
                      FAQS
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('science')}
                      className="hover:text-white cursor-pointer"
                    >
                      BLOG
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('packaging')}
                      className="hover:text-white cursor-pointer"
                    >
                      COOPERATION
                    </button>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <div className="text-white/50 font-medium">PERSONAL</div>
                <ul className="space-y-2 text-white/85">
                  <li>
                    <button
                      type="button"
                      onClick={() => setAccountOpen(true)}
                      className="hover:text-white cursor-pointer"
                    >
                      ACCOUNTS PROFILE
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setAccountOpen(true)}
                      className="hover:text-white cursor-pointer"
                    >
                      MY ORDERS
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('science')}
                      className="hover:text-white cursor-pointer"
                    >
                      MY REVIEWS
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('faq')}
                      className="hover:text-white cursor-pointer"
                    >
                      CONTACTS
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-white/55 tracking-[0.06em]">
            <div>© 1999 - 2026 SAVOR. ALL RIGHTS RESERVED</div>
            <div className="flex items-center gap-4 text-white/80 font-medium">
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('top');
                }}
                aria-label="Savor Facebook"
                className="hover:text-white transition-colors"
              >
                f
              </a>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('top');
                }}
                aria-label="Savor X"
                className="hover:text-white transition-colors"
              >
                𝕏
              </a>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('top');
                }}
                aria-label="Savor LinkedIn"
                className="hover:text-white transition-colors"
              >
                in
              </a>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('top');
                }}
                aria-label="Savor Pinterest"
                className="hover:text-white transition-colors"
              >
                P
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* INTERACTIVE DRAWERS & MODALS */}
      <ShopDrawer
        open={shopOpen}
        onClose={() => setShopOpen(false)}
        items={cart}
        onAddItem={handleAddToCart}
        onUpdateQty={handleUpdateQty}
        onClearCart={() => setCart([])}
      />

      <ArticleModal article={activeArticle} onClose={() => setActiveArticle(null)} />

      <AccountModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        onOpenShop={() => setShopOpen(true)}
      />
    </div>
  );
}
