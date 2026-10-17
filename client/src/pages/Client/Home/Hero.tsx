import React, { useState, useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import {
  LayoutDashboard,
  Briefcase,
  Handshake,
  Users,
  Award,
  ShieldCheck,
  Building2,
  Building,
  UserCheck,
  Globe,
  Layers,
  Landmark,
  ExternalLink,
  Sparkles,
  MapPin,
  ArrowLeft,
} from "lucide-react";
import heroBg from "../../../assets/images/hero_bg.png";
import sidebarBg from "../../../assets/images/hero_bg-2.png";
import WorkModal, { type WorkItem } from "../../../components/WorkModal";
import SectionHeader from "../../../components/SectionHeader";
import { workData } from "./HomeWork";

interface HeroProps {
  standalone?: boolean;
  onGoToHomeWork?: () => void;
  title?: string;
  subtitle?: string;
  videoUrl?: string;
  isAdminMode?: boolean;
  onUpdateHero?: (
    title: string,
    subtitle: string,
    videoUrl: string,
  ) => Promise<void>;
  active?: boolean;
  onAnimationStart?: () => void;
  onAnimationEnd?: () => void;
}

/// Overview Data
const overviewStats = [
  {
    label: "Years of Trust",
    value: "25+",
    icon: Award,
    desc: "Tax & Legal Excellence",
  },
  {
    label: "Corporate Clients",
    value: "70+",
    icon: Users,
    desc: "MNCs & Conglomerates",
  },
  {
    label: "Individual Clients",
    value: "2100+",
    icon: ShieldCheck,
    desc: "NBR Assessment & Appeals",
  },
];

const overviewHighlights = [
  {
    title: "Corporate & RJSC Secretarial",
    desc: "Company formation, annual filings, share transfers, and FDI compliance.",
    badge: "Corporate",
  },
  {
    title: "Taxation & VAT Advisory",
    desc: "Corporate tax assessment, NBR tax holidays, and appellate representation.",
    badge: "Tax Advisory",
  },
  {
    title: "Liaison & Foreign Offices",
    desc: "BIDA approvals, 18B BB permissions, and expat work permits.",
    badge: "Foreign Investment",
  },
];

/// Services Categorized (from HomeService.tsx)
const heroServicesCategories = [
  {
    id: "local",
    label: "Local & Joint Venture",
    icon: Building2,
    badge: "RJSC & Corporate",
    services: [
      "Secretarial Works (RJSC) & Share Transfer",
      "Trade License, IRC & ERC Registration",
      "VAT Registration (Local & Import)",
      "Corporate Tax & Quarterly Financial Filing",
      "Tax Holiday & NBR Exemption Permissions",
      "Provident, Gratuity & Pension Fund Approvals",
    ],
  },
  {
    id: "liaison",
    label: "Liaison & Branch Office",
    icon: Building,
    badge: "Foreign Entity Setup",
    services: [
      "Liaison/Branch Office BIDA & BOI Permission",
      "18B Permission from Bangladesh Bank",
      "Annual Permission Renewal & Quarterly Accounts",
      "Corporate Tax & Legal Compliance for Foreign Entities",
      "Company’s other legal matters & court representation",
    ],
  },
  {
    id: "individual",
    label: "Expat & Individual Tax",
    icon: UserCheck,
    badge: "Personal & Expat",
    services: [
      "“E” Visa Recommendation & Work Permit",
      "Multiple Visa Permission & Renewal",
      "Security Clearance for Foreign Nationals",
      "Salary Tax Computation & Employee Returns",
      "Individual Income Tax Return Assessment",
    ],
  },
];

/// Clients Categorized (from Clients.tsx & HomeCompanies.tsx)
const heroClientCategories = [
  {
    id: "mnc",
    label: "Multinational",
    icon: Globe,
    clients: [
      "Grameen Phone Ltd.",
      "Grameenphone IT Ltd.",
      "Holcim Cement (Bangladesh) Ltd.",
      "Bayer Crops Science Limited",
      "Grameen Telecom",
      "Grameen Danone Foods Ltd.",
    ],
  },
  {
    id: "group",
    label: "Group Companies",
    icon: Layers,
    clients: [
      "Baly Group of Company",
      "Nur & Nahar Group",
      "NEN Group",
      "Shafiul Alam Steel Mills",
      "Fariha Spinning Mills",
      "Urmi Group of Company",
    ],
  },
  {
    id: "foreign",
    label: "Foreign Shareholder & Liaison",
    icon: Landmark,
    clients: [
      "Delegation of European Union",
      "VF Asia Limited",
      "Scomi Oiltools Limited",
      "Li & Fung (Bangladesh) Ltd.",
      "Triton Textile Limited",
      "Fullcharm Fashions Ltd.",
    ],
  },
];

const Hero: React.FC<HeroProps> = ({
  title,
  subtitle,
  active = true,
  onAnimationStart,
  onAnimationEnd,
}) => {
  const navigate = useNavigate();
  const [activeOption, setActiveOption] = useState<string>("Overview");
  const [mobileOptionOpened, setMobileOptionOpened] = useState<boolean>(false);
  const [selectedServiceCat, setSelectedServiceCat] = useState<string>("local");
  const [selectedClientCat, setSelectedClientCat] = useState<string>("mnc");
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const [worksContainer, setWorksContainer] =
    React.useState<HTMLDivElement | null>(null);
  const rightBoxRef = useRef<HTMLDivElement>(null);
  const [worksThumb, setWorksThumb] = useState<{ left: number; width: number }>(
    {
      left: 0,
      width: 100,
    },
  );
  const worksTrackRef = useRef<HTMLDivElement>(null);

  /// Scroll behaviour of the info box:
  /// - Below lg (mobile overlay and md): the box content scrolls vertically first.
  ///   Only when the content is at its start/end does the wheel/swipe bubble
  ///   up so the page can change.
  /// - lg and up, Works tab: cards move sideways with the wheel (scroll down ->
  ///   right-to-left), and the page only changes once the cards hit the end/start.
  React.useEffect(() => {
    const box = rightBoxRef.current;
    if (!box) return;

    const isSmall = () => !window.matchMedia("(min-width: 1024px)").matches;
    const isMobile = () => !window.matchMedia("(min-width: 768px)").matches;
    let lastConsumed = 0;

    const handleWheel = (e: WheelEvent) => {
      /// Ignore mostly-horizontal gestures (let the browser handle them)
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

      const scrollingDown = e.deltaY > 0;

      /// ── Below lg, or any tab other than Works: vertical scroll of the content area ──
      if (isSmall() || !worksContainer) {
        const scroller = contentContainerRef.current;
        if (!scroller) return;

        const atTop = scroller.scrollTop <= 1;
        const atBottom =
          scroller.scrollTop + scroller.clientHeight >=
          scroller.scrollHeight - 1;
        const canScroll = scrollingDown ? !atBottom : !atTop;

        if (canScroll) {
          /// Consume the wheel: scroll the box, block page change
          e.preventDefault();
          e.stopPropagation();
          lastConsumed = Date.now();
          scroller.scrollTop += e.deltaY;
        } else if (isMobile() || Date.now() - lastConsumed < 250) {
          /// Mobile overlay (< md): never hand the scroll to the page, even at
          /// the end. md: only swallow momentum right after hitting the end.
          e.preventDefault();
          e.stopPropagation();
        }
        /// else (md only): at the end -> bubble, the page changes
        return;
      }

      /// ── lg and up: horizontal Works cards ──
      if (!worksContainer) return;

      const maxScroll = worksContainer.scrollWidth - worksContainer.clientWidth;
      const atLeft = worksContainer.scrollLeft <= 1;
      const atRight = worksContainer.scrollLeft >= maxScroll - 1;
      const canScroll = scrollingDown ? !atRight : !atLeft;

      if (canScroll) {
        e.preventDefault();
        e.stopPropagation();
        lastConsumed = Date.now();
        worksContainer.scrollLeft += e.deltaY;
      } else if (Date.now() - lastConsumed < 250) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    /// Touch: remember if the content was already at its start/end when the
    /// swipe began. If it was not, the swipe belongs to the box and must not
    /// also change the page (even if it reaches the end during the swipe).
    let touchStartY = 0;
    let startAtTop = true;
    let startAtBottom = true;

    const handleTouchStart = (e: TouchEvent) => {
      if (isMobile()) e.stopPropagation();
      touchStartY = e.touches[0].clientY;
      const scroller = contentContainerRef.current;
      if (!scroller) return;
      startAtTop = scroller.scrollTop <= 1;
      startAtBottom =
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isMobile()) {
        e.stopPropagation();
        return;
      }
      if (!isSmall()) return;
      const diff = touchStartY - e.changedTouches[0].clientY;
      if (diff > 0 && !startAtBottom)
        e.stopPropagation(); /// swiped up -> content scrolled down
      else if (diff < 0 && !startAtTop) e.stopPropagation(); /// swiped down -> content scrolled up
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isMobile()) e.stopPropagation();
    };

    box.addEventListener("wheel", handleWheel, { passive: false });
    box.addEventListener("touchmove", handleTouchMove, { passive: true });
    box.addEventListener("touchstart", handleTouchStart, { passive: true });
    box.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      box.removeEventListener("wheel", handleWheel);
      box.removeEventListener("touchmove", handleTouchMove);
      box.removeEventListener("touchstart", handleTouchStart);
      box.removeEventListener("touchend", handleTouchEnd);
    };
  }, [worksContainer]);

  /// Custom horizontal scrollbar for the Works cards row (lg and up).
  /// It is drawn at bottom-2 of the data box and stays in sync with the row.
  React.useEffect(() => {
    const el = worksContainer;
    if (!el) return;

    const update = () => {
      const { scrollWidth, clientWidth, scrollLeft } = el;
      if (scrollWidth <= clientWidth + 1) {
        setWorksThumb({ left: 0, width: 100 });
        return;
      }
      setWorksThumb({
        left: (scrollLeft / scrollWidth) * 100,
        width: (clientWidth / scrollWidth) * 100,
      });
    };

    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro.disconnect();
    };
  }, [worksContainer]);

  const startThumbDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = worksContainer;
    const track = worksTrackRef.current;
    if (!el || !track) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startLeft = el.scrollLeft;
    const ratio = el.scrollWidth / track.clientWidth;
    const move = (ev: PointerEvent) => {
      el.scrollLeft = startLeft + (ev.clientX - startX) * ratio;
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = worksContainer;
    const track = worksTrackRef.current;
    if (!el || !track) return;
    const rect = track.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    el.scrollTo({
      left: ratio * el.scrollWidth - el.clientWidth / 2,
      behavior: "smooth",
    });
  };

  const heroContainerRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaButtonRef = useRef<HTMLButtonElement>(null);
  const dashboardBoxRef = useRef<HTMLDivElement>(null);
  const sidebarOptionsRef = useRef<HTMLDivElement>(null);
  const rightBoxHeaderRef = useRef<HTMLDivElement>(null);
  const titleContainerRef = useRef<HTMLDivElement>(null);
  const contentContainerRef = useRef<HTMLDivElement>(null);

  const options = [
    { id: "Overview", label: "Overview", icon: LayoutDashboard },
    { id: "Works", label: "Works", icon: Briefcase },
    { id: "Services", label: "Services", icon: Handshake },
    { id: "Clients", label: "Clients", icon: Users },
  ];

  /// Helper to handle CTA // Location navigation
  const handlePrimaryCta = () => {
    const address =
      "Eastern Mansion, Room # 3/7 (3rd Floor), 67/9 Pioneer Road, Kakrail, Dhaka-1000";
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    window.open(mapsUrl, "_blank", "noopener,noreferrer");
  };

  /// Title words array builder
  const getTitleWords = (option: string) => {
    switch (option) {
      case "Overview":
        return ["Overview", "—", "Company", "Highlights", "&", "Trust"];
      case "Works":
        return ["Works", "—", "Featured", "Case", "Studies"];
      case "Services":
        return ["Services", "—", "Core", "Advisory", "Solutions"];
      case "Clients":
        return ["Clients", "—", "Corporate", "Industry", "Leaders"];
      default:
        return [option];
    }
  };

  /// Entrance animation when entering Hero page (matching About // Work // Service pages)
  useLayoutEffect(() => {
    const titleWords =
      heroTitleRef.current?.querySelectorAll(".hero-word") ?? [];
    const sidebarButtons =
      sidebarOptionsRef.current?.querySelectorAll("button") ?? [];
    const initialDataEls =
      contentContainerRef.current?.querySelectorAll(".data-anim-item") ?? [];

    /// Initial state: hidden and positioned below // scaled up
    if (badgeRef.current) gsap.set(badgeRef.current, { opacity: 0, y: 20 });
    if (titleWords.length > 0) {
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });
    }
    if (subtitleRef.current)
      gsap.set(subtitleRef.current, { y: 60, opacity: 0 });
    if (ctaButtonRef.current)
      gsap.set(ctaButtonRef.current, { y: 40, opacity: 0 });
    if (dashboardBoxRef.current)
      gsap.set(dashboardBoxRef.current, { y: 80, opacity: 0 });
    if (sidebarButtons.length > 0)
      gsap.set(sidebarButtons, { y: 20, opacity: 0 });
    if (rightBoxHeaderRef.current)
      gsap.set(rightBoxHeaderRef.current, { y: 20, opacity: 0 });
    if (initialDataEls.length > 0)
      gsap.set(initialDataEls, { y: 35, opacity: 0 });

    if (!active) return;

    onAnimationStart?.();

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        onAnimationEnd?.();
      },
    });

    /// 1. Badge fades in
    if (badgeRef.current) {
      tl.to(badgeRef.current, { opacity: 1, y: 0, duration: 0.8 });
    }

    /// 2. Title word by word entrance (matching About // Work // Service pages)
    if (titleWords.length > 0) {
      tl.to(
        titleWords,
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.1,
          stagger: 0.12,
          ease: "power3.out",
        },
        "-=0.4",
      );
    }

    /// 3. Subtitle text comes from bottom
    if (subtitleRef.current) {
      tl.to(
        subtitleRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 1.0,
          ease: "power3.out",
        },
        "-=0.8",
      );
    }

    /// 4. Button comes from bottom
    if (ctaButtonRef.current) {
      tl.to(
        ctaButtonRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
        },
        "-=0.7",
      );
    }

    /// 5. Box comes from bottom
    if (dashboardBoxRef.current) {
      tl.to(
        dashboardBoxRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: "power3.out",
          /// Remove the leftover inline transform once the animation ends.
          /// A transform makes this element the containing block for absolute
          /// children, which stopped the mobile info box from covering the
          /// whole hero background.
          clearProps: "transform",
        },
        "-=0.7",
      );
    }

    /// 6. Content inside box animates
    if (sidebarButtons.length > 0) {
      tl.to(
        sidebarButtons,
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.6",
      );
    }

    if (rightBoxHeaderRef.current) {
      tl.to(
        rightBoxHeaderRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          ease: "power3.out",
        },
        "-=0.5",
      );
    }

    if (initialDataEls.length > 0) {
      tl.to(
        initialDataEls,
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: "power3.out",
        },
        "-=0.4",
      );
    }

    return () => {
      tl.kill();
    };
  }, [active, title]);

  /// useLayoutEffect runs before browser paint — GSAP sets opacity 0 before new content is ever visible
  useLayoutEffect(() => {
    /// --- Title words ---
    if (titleContainerRef.current) {
      const wordEls = Array.from(
        titleContainerRef.current.querySelectorAll<HTMLElement>(".word-item"),
      );
      if (wordEls.length > 0) {
        /// Strip CSS transitions so gsap.set doesn't trigger a CSS-animated "drop"
        wordEls.forEach((el) => (el.style.transition = "none"));
        gsap.killTweensOf(wordEls);
        gsap.set(wordEls, { y: 22, opacity: 0 });
        gsap.to(wordEls, {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.07,
          ease: "power2.out",
          onComplete: () => wordEls.forEach((el) => (el.style.transition = "")),
        });
      }
    }

    /// --- Content items ---
    if (contentContainerRef.current) {
      const dataEls = Array.from(
        contentContainerRef.current.querySelectorAll<HTMLElement>(
          ".data-anim-item",
        ),
      );
      if (dataEls.length > 0) {
        /// Strip CSS transitions (transition-all // transition-colors) before gsap.set
        /// to prevent the browser from animating y: 0 → 35 (the "going down" flash)
        dataEls.forEach((el) => (el.style.transition = "none"));
        gsap.killTweensOf(dataEls);
        gsap.set(dataEls, { y: 35, opacity: 0 });
        gsap.to(dataEls, {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.06,
          ease: "power3.out",
          /// Restore CSS transitions after animation so hover effects still work
          onComplete: () => dataEls.forEach((el) => (el.style.transition = "")),
        });
      }
    }
    /// No cleanup // revert — prevents reverse animation when switching tabs
  }, [activeOption, selectedServiceCat, selectedClientCat]);

  return (
    <div
      ref={heroContainerRef}
      className="w-full min-h-screen h-dvh bg-[#FEFEFE] container pt-24 pb-12"
    >
      {/* blue vertical scrollbar for the info box on sm and md screens */}
      <style>{`
        @media (max-width: 1023px) {
          .hero-blue-scroll {
            scrollbar-width: thin !important;
            scrollbar-color: #3B82F6 transparent !important;
          }
          .hero-blue-scroll::-webkit-scrollbar {
            width: 6px !important;
            height: 6px !important;
          }
          .hero-blue-scroll::-webkit-scrollbar-track {
            background: transparent !important;
          }
          .hero-blue-scroll::-webkit-scrollbar-thumb {
            background: #3B82F6 !important;
            border-radius: 9999px !important;
          }
        }
        /* lg screens with a short viewport (e.g. MacBook Air): compact the
           header and the two boxes so both fit above the bottom edge. */
        @media (min-width: 1024px) and (max-height: 820px) {
          .hero-badge { margin-bottom: 6px !important; padding: 3px 14px !important; font-size: 13px !important; }
          .hero-header { margin-top: 12px !important; margin-bottom: 12px !important; }
          .hero-title { font-size: 44px !important; line-height: 1.1 !important; }
          .hero-subtitle { margin-top: 6px !important; font-size: 14px !important; }
          .hero-cta { margin-top: 10px !important; padding: 6px 20px !important; }
          .hero-sidebar { padding: 14px 16px !important; min-height: 0 !important; }
          .hero-brand { margin-bottom: 8px !important; }
          .hero-options { gap: 2px !important; }
          .hero-opt { padding-top: 7px !important; padding-bottom: 7px !important; }
          .hero-side-footer { margin-top: 8px !important; padding-top: 8px !important; }
          .hero-rightbox { padding: 16px 20px !important; }
          .hero-work-img { height: 120px !important; }
        }
        @media (min-width: 1024px) and (max-height: 700px) {
          .hero-header { margin-top: 8px !important; margin-bottom: 8px !important; }
          .hero-title { font-size: 32px !important; }
          .hero-subtitle { margin-top: 4px !important; font-size: 12px !important; }
          .hero-cta { margin-top: 8px !important; padding: 5px 16px !important; font-size: 12px !important; }
          .hero-opt { padding-top: 5px !important; padding-bottom: 5px !important; }
          .hero-work-img { height: 100px !important; }
        }
        /* Works cards row (lg+): native bar hidden; a custom bar is drawn at
           bottom-2 of the data box instead. */
        @media (min-width: 1024px) {
          .hero-works-x {
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
          }
          .hero-works-x::-webkit-scrollbar {
            display: none !important;
          }
        }
      `}</style>
      {/* Main Box with Hero Background */}
      <div
        className="w-full h-full rounded-3xl bg-no-repeat bg-left-top bg-cover px-6 md:px-12 lg:px-22 flex flex-col justify-between overflow-hidden shadow-2xl relative"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        {/* Hero Header Section */}
        <div className="hero-header relative z-10 w-full flex flex-col items-center text-center mt-6 md:mt-8 mb-4 md:mb-6">
          <SectionHeader
            animate={false}
            wordClassName="hero-word text-zinc-900"
            bullet={
              <>
                <Sparkles className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#3B82F6]" />
                <span className="text-zinc-800">
                  25+ Years of Corporate & Tax Excellence
                </span>
              </>
            }
            badgeRef={badgeRef}
            badgeClassName="hero-badge hidden md:inline-flex px-3.5 py-1 rounded-full bg-white/40 backdrop-blur-xl backdrop-saturate-150 border border-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] shadow-sm"
            title={title || "Premier Corporate, Tax & Legal Advisory in Bangladesh"}
            titleRef={heroTitleRef}
            titleClassName="hero-title font-sans pb-[0.1em]"
            subtitleRef={subtitleRef}
            subtitleClassName="hero-subtitle text-zinc-700"
            subtitle={(() => {
              const text =
                subtitle ||
                "Trusted tax assessment, VAT compliance, corporate law, and RJSC advisory for leading multinationals and enterprises.";
              if (text.includes("multinational")) {
                const parts = text.split(/(multinationals|multinational)/i);
                return parts.map((part, idx) =>
                  /multinational/i.test(part) ? (
                    <span key={idx} className="text-[#2563EB] font-bold">
                      {part}
                    </span>
                  ) : (
                    part
                  ),
                );
              }
              return text;
            })()}
          />

          <button
            ref={ctaButtonRef}
            onClick={handlePrimaryCta}
            className="hero-cta mt-4 md:mt-5 bg-white hover:bg-zinc-100 text-black font-semibold px-4 py-2 text-xs md:text-sm md:px-6 md:py-2.5 rounded-full border border-zinc-200 transition-colors duration-200 shadow-lg cursor-pointer hover:scale-105 active:scale-95 flex items-center gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5 md:w-4 md:h-4 text-black" />
            <span>Find Us</span>
          </button>
        </div>

        {/* Lower Dashboard Panel Container.
            `md:relative` (not `relative`) so that on small screens the
            absolute info box is positioned against the main hero box above.
            The single grid row fills all remaining height (never smaller than
            its content), so both boxes stretch and sit flush at the bottom. */}
        <div
          ref={dashboardBoxRef}
          className="md:relative z-10 w-full flex-1 min-h-0 grid grid-cols-1 md:grid-cols-4 grid-rows-[minmax(min-content,1fr)] md:grid-rows-[minmax(0,1fr)] gap-0 mt-auto"
        >
          {/* Part 1: Left Sidebar Section with Background */}
          <div
            className={`hero-sidebar md:col-span-1 h-full rounded-2xl md:rounded-tl-[24px] md:rounded-tr-none md:rounded-bl-none md:rounded-br-none overflow-hidden flex flex-col p-3 lg:p-6 min-h-[220px] md:min-h-[280px] bg-cover bg-center shadow-xl relative border border-white/60 md:border-r-0 ${
              mobileOptionOpened ? "hidden md:flex" : "flex"
            }`}
            style={{ backgroundImage: `url(${sidebarBg})` }}
          >
            {/* Glass Tint Overlay: white from top-left fading into blue */}
            <div className="absolute inset-0 rounded-2xl md:rounded-tl-[24px] md:rounded-tr-none md:rounded-bl-none md:rounded-br-none bg-gradient-to-br from-white/95 via-white/55 to-blue-300/40 backdrop-blur-xl backdrop-saturate-150 z-0" />
            <div className="absolute inset-0 rounded-2xl md:rounded-tl-[24px] md:rounded-tr-none md:rounded-bl-none md:rounded-br-none shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] pointer-events-none z-0" />

            <div className="relative z-10 flex flex-col h-full justify-between">
              <div>
                {/* Brand Title */}
                <div className="hero-brand font-bold text-xs sm:text-sm md:text-lg lg:text-base text-zinc-900 tracking-wider mb-2 lg:mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#3B82F6] animate-pulse"></span>
                  <span>CHOWDHURY CONSULTANTS</span>
                </div>

                {/* Sidebar Options */}
                <div
                  ref={sidebarOptionsRef}
                  className="hero-options flex flex-col gap-0 lg:gap-2"
                >
                  {options.map((opt) => {
                    const Icon = opt.icon;
                    const isActive = activeOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setActiveOption(opt.id);
                          setMobileOptionOpened(true);
                        }}
                        className={`hero-opt flex items-center gap-3 w-full px-3 py-2 lg:px-3.5 lg:py-2.5 rounded-xl text-left transition-colors duration-200 cursor-pointer border border-transparent outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 active:outline-none select-none ${
                          isActive
                            ? "text-zinc-900 md:bg-black/5 md:text-zinc-900 md:font-semibold md:shadow-sm"
                            : "text-zinc-600 md:hover:text-zinc-900 md:hover:bg-black/5"
                        }`}
                      >
                        <Icon
                          className={`w-4.5 h-4.5 md:w-5 md:h-5 lg:w-4.5 lg:h-4.5 ${
                            isActive
                              ? "text-zinc-500 md:text-[#3B82F6]"
                              : "text-zinc-500"
                          }`}
                        />
                        <span className="text-sm md:text-lg lg:text-base">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sidebar Quick Footer */}
              <div className="hero-side-footer mt-2 pt-2 lg:mt-4 lg:pt-3 border-t border-black/10 text-[11px] md:text-sm lg:text-[11px] text-zinc-500 flex items-center justify-between">
                <span>NBR Registered Firm</span>
                <span className="text-[#2563EB] font-semibold">25+ Yrs</span>
              </div>
            </div>
          </div>

          {/* Part 2: Right Main Box (Dynamic Data Content) */}
          <div
            ref={rightBoxRef}
            className={`hero-rightbox min-h-0 bg-gradient-to-br from-white/75 via-white/55 to-white/40 backdrop-blur-2xl backdrop-saturate-150 rounded-3xl md:rounded-tl-none md:rounded-tr-[24px] md:rounded-bl-none md:rounded-br-none p-4 md:p-6 flex-col justify-between shadow-2xl overflow-hidden ${
              mobileOptionOpened
                ? "flex absolute inset-0 z-30 w-full h-full max-h-none md:inset-y-0 md:left-auto md:right-0 md:w-3/4 md:z-auto"
                : "hidden md:flex md:absolute md:inset-y-0 md:right-0 md:w-3/4"
            }`}
          >
            {/* Custom Curved Border Accent */}
            <div className="absolute inset-0 rounded-3xl md:rounded-tl-none md:rounded-tr-[24px] md:rounded-bl-none md:rounded-br-none border border-white/60 pointer-events-none z-25 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(255,255,255,0.25)]" />

            {/* Header row in Right Box */}
            <div
              ref={rightBoxHeaderRef}
              className="flex justify-between items-center w-full pb-3 border-b border-zinc-200 gap-2"
            >
              {/* Back arrow for mobile view (top-left corner) */}
              <button
                onClick={() => setMobileOptionOpened(false)}
                aria-label="Back"
                className="md:hidden flex items-center justify-center w-9 h-9 rounded-full text-zinc-900 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4.5 h-4.5 text-[#3B82F6]" />
              </button>
              {/* Word-by-Word Animated Title Container */}
              <div
                ref={titleContainerRef}
                className="flex items-center gap-1.5 overflow-hidden flex-wrap"
              >
                {getTitleWords(activeOption).map((word, idx) => (
                  <span
                    key={`${activeOption}-${idx}`}
                    className={`word-item inline-block text-lg md:text-2xl lg:text-xl font-bold tracking-wide ${
                      word === activeOption
                        ? "text-zinc-900"
                        : word === "—"
                          ? "text-[#3B82F6]"
                          : "text-zinc-500 font-medium text-xs md:text-base lg:text-sm"
                    }`}
                  >
                    {word}
                  </span>
                ))}
              </div>

              {/* Action Link per Tab */}
              {activeOption === "Works" && (
                <button
                  onClick={() => navigate("/work")}
                  className="text-xs md:text-sm lg:text-xs text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1 font-medium cursor-pointer transition-colors"
                >
                  <span>View All Works</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
              {activeOption === "Services" && (
                <button
                  onClick={() => navigate("/services")}
                  className="text-xs md:text-sm lg:text-xs text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1 font-medium cursor-pointer transition-colors"
                >
                  <span>All 30+ Services</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
              {activeOption === "Clients" && (
                <button
                  onClick={() => navigate("/clients")}
                  className="text-xs md:text-sm lg:text-xs text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1 font-medium cursor-pointer transition-colors"
                >
                  <span>View All Clients</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Dynamic Tab Body (Content Animated Bottom-to-Top) */}
            <div
              ref={contentContainerRef}
              className={`flex-1 py-3 pr-1 space-y-3 ${
                activeOption === "Works"
                  ? "min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain custom-scrollbar hero-blue-scroll lg:overflow-hidden"
                  : "min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain custom-scrollbar hero-blue-scroll"
              }`}
            >
              {/* TAB 1: OVERVIEW */}
              {activeOption === "Overview" && (
                <div className="space-y-4">
                  {/* Top Stats Cards Grid */}
                  <div className="grid grid-cols-3 gap-3">
                    {overviewStats.map((stat, idx) => {
                      const StatIcon = stat.icon;
                      return (
                        <div
                          key={idx}
                          className="data-anim-item bg-zinc-50 border border-zinc-200 rounded-xl p-3 flex flex-col justify-between"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs md:text-sm lg:text-xs text-zinc-500 font-medium">
                              {stat.label}
                            </span>
                            <StatIcon className="w-4 h-4 text-[#3B82F6]" />
                          </div>
                          <div className="text-xl md:text-3xl lg:text-2xl font-bold text-zinc-900 tracking-tight">
                            {stat.value}
                          </div>
                          <div className="text-[10px] md:text-xs lg:text-[10px] text-zinc-400 truncate mt-0.5">
                            {stat.desc}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Core Highlights List */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                    {overviewHighlights.map((item, idx) => (
                      <div
                        key={idx}
                        className="data-anim-item bg-zinc-50 border border-zinc-200 rounded-xl p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                          <span className="text-xs md:text-sm lg:text-xs font-semibold text-zinc-900">
                            {item.title}
                          </span>
                          <span className="text-[10px] md:text-xs lg:text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 font-medium">
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-[11px] md:text-sm lg:text-[11px] text-zinc-500 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: WORKS */}
              {activeOption === "Works" && (
                <div className="space-y-3 lg:h-full lg:overflow-y-hidden">
                  {/* < md: 2-column grid, vertical scroll only.
                      md and up: original horizontal card row. */}
                  <div
                    ref={setWorksContainer}
                    className="hero-works-x grid grid-cols-2 gap-3 pb-2 lg:flex lg:h-full lg:items-start lg:overflow-x-auto lg:overflow-y-auto works-scrollbar"
                  >
                    {workData.slice(0, 8).map((work) => {
                      const extraCount = work.images.length - 3;
                      return (
                        <div
                          key={work.id}
                          onClick={() => setSelectedWork(work)}
                          className="data-anim-item min-w-0 lg:shrink-0 lg:w-[200px] p-2.5 rounded-xl border bg-zinc-50 border-zinc-200 flex flex-col justify-between cursor-pointer hover:bg-zinc-100 transition-colors"
                        >
                          <div className="text-center mb-2">
                            <h3 className="text-base lg:text-sm font-semibold text-zinc-900 break-words lg:truncate">
                              {work.company}
                            </h3>
                            <div className="text-xs lg:text-[10px] text-zinc-600 font-medium break-words lg:truncate">
                              {work.service}
                            </div>
                          </div>

                          <div className="w-full border-t border-zinc-200 mb-2"></div>

                          {/* 2x2 Image Grid */}
                          <div className="bg-zinc-100 rounded-lg border border-zinc-200 overflow-hidden grid grid-cols-2 grid-rows-2 divide-x divide-y divide-zinc-200 hero-work-img h-[120px] md:h-[150px] lg:h-[140px]">
                            <div className="relative overflow-hidden">
                              <img
                                src={work.images[0]}
                                alt={`${work.company} 1`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="relative overflow-hidden">
                              {work.images[1] ? (
                                <img
                                  src={work.images[1]}
                                  alt={`${work.company} 2`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-zinc-100" />
                              )}
                            </div>
                            <div className="relative overflow-hidden">
                              {work.images[2] ? (
                                <img
                                  src={work.images[2]}
                                  alt={`${work.company} 3`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-zinc-100" />
                              )}
                            </div>
                            <div className="relative overflow-hidden bg-zinc-100 flex items-center justify-center">
                              {extraCount > 0 ? (
                                <div className="w-full h-full flex flex-col items-center justify-center p-1 text-center bg-black/40">
                                  <span className="text-xs lg:text-[10px] font-bold text-white">
                                    {extraCount}+ see all
                                  </span>
                                </div>
                              ) : work.images[3] ? (
                                <img
                                  src={work.images[3]}
                                  alt={`${work.company} 4`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-zinc-100" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: SERVICES */}
              {activeOption === "Services" && (
                <div className="space-y-3">
                  {/* Category Pills */}
                  <div className="data-anim-item flex flex-wrap lg:flex-nowrap gap-2 border-b border-zinc-200 pb-2 lg:overflow-x-auto no-scrollbar">
                    {heroServicesCategories.map((cat) => {
                      const CatIcon = cat.icon;
                      const isActive = selectedServiceCat === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedServiceCat(cat.id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm lg:text-xs font-medium text-left lg:whitespace-nowrap transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[#3B82F6] text-white font-semibold shadow-md"
                              : "bg-zinc-100 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200"
                          }`}
                        >
                          <CatIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Category Service List */}
                  {heroServicesCategories
                    .filter((cat) => cat.id === selectedServiceCat)
                    .map((cat) => (
                      <div key={cat.id} className="space-y-2">
                        <div className="data-anim-item text-xs md:text-sm lg:text-xs text-zinc-500 font-medium flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                          <span>Key Offerings under {cat.label}</span>
                          <span className="text-[10px] md:text-xs lg:text-[10px] text-[#2563EB]">
                            {cat.badge}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {cat.services.map((srv, idx) => (
                            <div
                              key={idx}
                              className="data-anim-item flex items-start gap-2 bg-zinc-50 p-2.5 rounded-lg border border-zinc-200"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] shrink-0 mt-1" />
                              <span className="text-xs md:text-sm lg:text-xs text-zinc-800 leading-tight">
                                {srv}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {/* TAB 4: CLIENTS */}
              {activeOption === "Clients" && (
                <div className="space-y-3">
                  {/* Category Pills */}
                  <div className="data-anim-item flex flex-wrap lg:flex-nowrap gap-2 border-b border-zinc-200 pb-2 lg:overflow-x-auto no-scrollbar">
                    {heroClientCategories.map((cat) => {
                      const CatIcon = cat.icon;
                      const isActive = selectedClientCat === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedClientCat(cat.id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm lg:text-xs font-medium text-left lg:whitespace-nowrap transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[#3B82F6] text-white font-semibold shadow-md"
                              : "bg-zinc-100 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200"
                          }`}
                        >
                          <CatIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Client List Grid */}
                  {heroClientCategories
                    .filter((cat) => cat.id === selectedClientCat)
                    .map((cat) => (
                      <div key={cat.id} className="space-y-2">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                          {cat.clients.map((client, idx) => (
                            <div
                              key={idx}
                              className="data-anim-item min-w-0 bg-zinc-50 border border-zinc-200 p-2.5 rounded-xl flex items-center gap-2.5"
                            >
                              <div className="w-2 h-2 rounded-full bg-[#3B82F6] shrink-0" />
                              <span className="min-w-0 text-xs md:text-sm lg:text-xs font-medium text-zinc-800 leading-tight break-words lg:truncate">
                                {client}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                  <div className="data-anim-item bg-zinc-50 p-2.5 rounded-lg border border-zinc-200 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-xs md:text-sm lg:text-xs text-zinc-500 mt-2">
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#3B82F6] shrink-0" />
                      Trusted by 70+ Multinationals & Group Conglomerates
                    </span>
                    <button
                      onClick={() => navigate("/clients")}
                      className="text-[#2563EB] hover:underline text-xs md:text-sm lg:text-xs font-medium cursor-pointer"
                    >
                      Browse All →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Works: horizontal scrollbar, 8px (bottom-2) above the footer line (lg and up) */}
            {activeOption === "Works" && worksThumb.width < 100 && (
              <div
                ref={worksTrackRef}
                onClick={handleTrackClick}
                className="hidden lg:block relative shrink-0 h-1.5 mb-2 rounded-full bg-black/10 cursor-pointer"
              >
                <div
                  onPointerDown={startThumbDrag}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    left: `${worksThumb.left}%`,
                    width: `${worksThumb.width}%`,
                  }}
                  className="absolute top-0 h-full rounded-full bg-[#3B82F6] cursor-grab active:cursor-grabbing touch-none"
                />
              </div>
            )}

            {/* Bottom Footer Row inside Right Box */}
            <div className="pt-3 border-t border-zinc-200 flex items-center justify-between text-xs md:text-sm lg:text-xs text-zinc-500">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#3B82F6] inline-block"></span>
                <span className="text-zinc-600 font-medium">
                  Chowdhury & Associates
                </span>
              </div>
              <button
                onClick={handlePrimaryCta}
                className="text-[#2563EB] hover:text-[#1D4ED8] font-medium flex items-center gap-1 cursor-pointer transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Find Us</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Work Popup Modal */}
      <WorkModal
        work={selectedWork}
        initialIndex={0}
        onClose={() => setSelectedWork(null)}
      />
    </div>
  );
};

export default Hero;