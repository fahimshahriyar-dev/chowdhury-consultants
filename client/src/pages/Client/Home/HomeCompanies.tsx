import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import {
  Globe,
  Layers,
  Share2,
  Landmark,
  Pill,
  Shirt,
  Building2,
  Earth,
  MoreHorizontal,
  ArrowRight,
  ShieldCheck,
  Award,
  Users,
  X,
} from "lucide-react";
import SectionHeader from "../../../components/SectionHeader";
import { apiRequest } from "../../../utils/api";

interface HomeCompaniesProps {
  active?: boolean;
  onGoToPreviousPage?: () => void;
  onGoToNextPage?: () => void;
  onAnimationStart?: () => void;
  onAnimationEnd?: () => void;
}

const stats = [
  {
    label: "Years of Trust",
    value: "25+",
    icon: <Award className="w-4 h-4 text-[#3B82F6]" />,
  },
  {
    label: "Corporate Clients",
    value: "70+",
    icon: <Users className="w-4 h-4 text-[#3B82F6]" />,
  },
  {
    label: "Individual Clients",
    value: "2100+",
    icon: <ShieldCheck className="w-4 h-4 text-[#3B82F6]" />,
  },
];

interface CompanyBox {
  id: number;
  title: string;
  icon: React.ReactNode;
  companies: string[];
  /** Grid placement classes for the bento layout (lg and up only) */
  gridClass: string;
}

const iconClass = "w-4 h-4 lg:w-5 lg:h-5 text-[#3B82F6] flex-shrink-0 mt-px";

const boxes: CompanyBox[] = [
  {
    id: 1,
    title: "Multinational Companies",
    icon: <Globe className={iconClass} />,
    companies: [
      "Grameen Phone Ltd.",
      "Grameenphone IT Ltd.",
      "Holcim Cement (Bangladesh) Ltd.",
      "Bayer Crops Science Limited",
      "Grameen Telecom",
      "Grameen Danone Foods Ltd.",
      "Grameen Distribution Limited",
      "Grameen Shakti Samajik Babosa Limited",
      "Grameen Anergy Limited",
      "Grameen Shakti",
    ],
    // Box 1 - top left, short
    gridClass: "lg:col-start-1 lg:col-span-4 lg:row-start-1",
  },
  {
    id: 2,
    title: "Group Companies",
    icon: <Layers className={iconClass} />,
    companies: [
      "Baly Group of Company",
      "Nur & Nahar Group of Company",
      "NEN Group of Company",
      "Shafiul Alam Steel Mills Group of Company",
      "Fariha Spinning Mills & Textile Mills Ltd. Group of company",
      "K. Ali Group of Industries",
      "Urmi Group of Company",
      "Ezzy Group of Company",
      "Lucky Group of Company",
      "Shamoli Garments Ltd. Group of Company",
    ],
    // Box 2 - top, next to Box 1, short
    gridClass: "lg:col-start-5 lg:col-span-4 lg:row-start-1",
  },
  {
    id: 3,
    title: "100% Foreign Shareholder Company",
    icon: <Share2 className={iconClass} />,
    companies: [
      "The Delegation of European Union",
      "Fullcharm Fashions Knitwear Ltd.",
      "Vanessa Enterprise Ltd.",
      "Scomi Oiltools Limited",
      "Caigle Bangladesh Trading Ltd.",
      "Fucheng Enterprise Ltd.",
      "Xing Sheng (HK) Bangladesh Ltd.",
      "Global Energy Bangladesh Ltd.",
      "Pacific Rim Logistics Ltd.",
      "Orient Global Services Ltd.",
    ],
    // Box 3 - top right, tall (row 1 + row 2)
    gridClass: "lg:col-start-9 lg:col-span-2 lg:row-start-1 lg:row-span-2",
  },
  {
    id: 4,
    title: "100% Foreign Liaison Office",
    icon: <Landmark className={iconClass} />,
    companies: [
      "Triton Textile Limited",
      "VF Asia Limited",
      "Vinarco Services (Thailand) Ltd.",
      "ECOM Agro industrial Asia Pte. Ltd.",
      "Sun fortune Private Ltd.",
      "Consulting Services International Ltd.",
      "Li & Fung (Bangladesh) Ltd.",
      "Target Sourcing Services Ltd.",
      "H&M Hennes & Mauritz Overseas Ltd.",
      "Marks & Spencer Asia Ltd.",
    ],
    // Box 4 - far top right, tall (row 1 + row 2)
    gridClass: "lg:col-start-11 lg:col-span-2 lg:row-start-1 lg:row-span-2",
  },
  {
    id: 5,
    title: "Pharmaceuticals Companies",
    icon: <Pill className={iconClass} />,
    companies: [
      "Rephco Pharmaceuticals Ltd.",
      "Sanofi Aventis Limited",
      "Bangladesh Hospital Services Ltd.",
      "Inbiz Chemotic Limited",
      "Rockea Chemical Ind. Limited",
      "Novartis Bangladesh Ltd.",
      "Square Pharmaceuticals Ltd.",
      "Beximco Pharmaceuticals Ltd.",
      "Incepta Pharmaceuticals Ltd.",
    ],
    // Box 5 - left, tall (row 2 + row 3)
    gridClass: "lg:col-start-1 lg:col-span-2 lg:row-start-2 lg:row-span-2",
  },
  {
    id: 6,
    title: "100% Export Oriented Garments Companies",
    icon: <Shirt className={iconClass} />,
    companies: [
      "ASRO Fashion Limited",
      "Doel House Limited",
      "Mercury Knitwear (Pvt.) Ltd.",
      "Mercury Appeals (Pvt.) Limited",
      "Pole Star Apparels (Pvt.) Ltd.",
      "ABR Sweaters Limited",
      "Asia Appeals Manufacturing Co. Limited",
      "Myth Limited",
      "Sungarh Textile Ltd.",
      "Envoy Textiles Limited",
    ],
    // Box 6 - next to Box 5, tall (row 2 + row 3)
    gridClass: "lg:col-start-3 lg:col-span-2 lg:row-start-2 lg:row-span-2",
  },
  {
    id: 7,
    title: "Developers Companies",
    icon: <Building2 className={iconClass} />,
    companies: [
      "Jaas Proprieties Limited",
      "Mystical Properties Limited",
      "Nur & Naher Properties Limited",
      "SAS Building Makers Ltd.",
      "SAS Structural Limited",
      "Building Technology & Ideas Ltd.",
      " Concord Real Estate & Development",
      "Sheltech (Pvt.) Ltd.",
      "Navana Real Estate Ltd.",
    ],
    // Box 7 - middle, short (row 2 only)
    gridClass: "lg:col-start-5 lg:col-span-4 lg:row-start-2",
  },
  {
    id: 8,
    title: "100% Foreign Based Companies",
    icon: <Earth className={iconClass} />,
    companies: [
      "Nokia Dhaka Ltd.",
      "Hop Lun (Bangladesh) Ltd.",
      "Reder Certification Services Limited",
      "Procetral & Gamble Bangladesh (Pvt.) Ltd.",
      "Coco Cola Vebarage Ltd.",
      "Gillette Bangladesh (Pvt.) Ltd.",
      "Sony Ericsson Mobile Communications International AB.",
      "World Cat Ltd.",
      "Broadcast Worldwide Ltd.",
      "TVS Interconnect Systems Ltd.",
    ],
    // Box 8 - bottom, under Box 7, short
    gridClass: "lg:col-start-5 lg:col-span-4 lg:row-start-3",
  },
  {
    id: 9,
    title: "Others Companies",
    icon: <MoreHorizontal className={iconClass} />,
    companies: [
      "Cross World Limited",
      "Cross World Power Limited",
      "SBS Express International Ltd.",
      "IHT Bangladesh Limited",
      "Shaheen Cable Wire Drawings Ltd.",
      "Farzana Shakil Makeovers Salon Limited",
      "Comilla Consortium Limited",
      "Apex Footwear Limited",
      "United Power Generation & Distribution Ltd.",
      "Brac Bank Ltd.",
    ],
    // Box 9 - bottom right, short
    gridClass: "lg:col-start-9 lg:col-span-4 lg:row-start-3",
  },
];

// < lg : every box has a fixed height and they are stacked one by one.
// lg+  : the boxes fill the bento grid cells.
const boxClass =
  "cmp-box relative bg-[#F6F7F7] rounded-lg border border-transparent hover:border-zinc-200 transition-colors flex flex-col p-3 md:p-3.5 overflow-hidden h-[220px] md:h-[320px] shrink-0 lg:h-auto lg:shrink";

interface CompanyCardProps {
  box: CompanyBox;
  onSeeAll: (box: CompanyBox) => void;
}

/**
 * One bento box. Every company chip is rendered, the box clips the overflow,
 * and a full-width "See all" button sits centered at the bottom with a
 * gradient so the chips fade out behind it.
 */
const CompanyCard = ({ box, onSeeAll }: CompanyCardProps) => (
  <div data-box className={`${boxClass} ${box.gridClass}`}>
    <div className="flex items-start gap-1.5 min-w-0">
      {box.icon}
      <h3 className="cmp-box-title text-sm md:text-xl lg:text-[15px] font-bold text-black tracking-tight leading-tight flex flex-wrap gap-x-1.5">
        {box.title.split(" ").map((word, i) => (
          <span key={i} className="inline-block">
            <span className="box-word inline-block will-change-transform">
              {word}
            </span>
          </span>
        ))}
      </h3>
    </div>

    {/* All options - clipped by the box (overflow hidden) */}
    <div className="cmp-chips flex flex-wrap content-start gap-1.5 mt-2.5 flex-1 min-h-0 overflow-hidden">
      {box.companies.map((name, i) => (
        <span
          key={i}
          className="cmp-chip inline-flex items-center gap-1.5 bg-white/95 hover:bg-white text-zinc-700 hover:text-zinc-900 rounded-full px-2.5 py-1 md:px-3.5 md:py-1.5 lg:px-2.5 lg:py-1 text-xs sm:text-[12.5px] md:text-[17px] lg:text-[12.5px] font-medium border border-zinc-200/70 hover:border-[#3B82F6]/40 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_2px_8px_rgba(59,130,246,0.12)] transition-all duration-200 max-w-full leading-snug group/tag cursor-default"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#2563EB] flex-shrink-0 group-hover/tag:scale-125 transition-transform" />
          <span className="truncate">{name}</span>
        </span>
      ))}
    </div>

    {/* Fade + full-width See all button, pinned to the bottom of the box */}
    <div className="absolute inset-x-0 bottom-0 pt-[38px] bg-gradient-to-t from-[#F6F7F7] from-35% via-[#F6F7F7]/90 via-65% to-transparent">
      <button
        type="button"
        onClick={() => onSeeAll(box)}
        className="cmp-seeall w-full py-3 flex items-center justify-center gap-1.5 text-xs md:text-lg lg:text-sm font-semibold text-black group cursor-pointer"
      >
        See all
        <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#3B82F6] group-hover:translate-x-0.5 transition-all" />
      </button>
    </div>
  </div>
);

const LG_QUERY = "(min-width: 1024px)";

const HomeCompanies = ({
  active = false,
  onGoToPreviousPage,
  onGoToNextPage,
  onAnimationStart,
  onAnimationEnd,
}: HomeCompaniesProps) => {
  const [selectedCategory, setSelectedCategory] = useState<CompanyBox | null>(
    null,
  );
  const [companyBoxes, setCompanyBoxes] = useState<CompanyBox[]>(boxes);

  useEffect(() => {
    apiRequest("/clients")
      .then((data: any[]) => {
        if (data && data.length > 0) {
          setCompanyBoxes((prev) =>
            prev.map((b, idx) => {
              const matched = data.find(
                (d) => d.title.toLowerCase() === b.title.toLowerCase()
              ) || data[idx];
              return matched
                ? { ...b, companies: matched.companies || b.companies }
                : b;
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  const rootRef = useRef<HTMLDivElement>(null);
  const section1Ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const titleWords = titleRef.current?.querySelectorAll("h1 .word") ?? [];
      const statItems = statsRef.current
        ? Array.from(statsRef.current.children)
        : [];
      const boxElements = gridRef.current
        ? Array.from(gridRef.current.querySelectorAll("[data-box]")).sort(
            (a, b) => {
              const rectA = a.getBoundingClientRect();
              const rectB = b.getBoundingClientRect();
              return rectA.top - rectB.top || rectA.left - rectB.left;
            },
          )
        : [];
      const boxTitleWords = boxElements.flatMap((box) =>
        Array.from(box.querySelectorAll(".box-word")),
      );
      const boxTitlesByBox = boxElements.map((box) =>
        Array.from(box.querySelectorAll(".box-word")),
      );

      // Initial state matching HomeService
      gsap.set(headerBadgeRef.current, { opacity: 0 });
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });

      if (statItems.length > 0) {
        gsap.set(statItems, { y: 30, opacity: 0 });
      }

      if (boxElements.length > 0) {
        gsap.set(boxElements, { y: 60, opacity: 0 });
      }

      if (boxTitleWords.length > 0) {
        gsap.set(boxTitleWords, { y: 16, opacity: 0 });
      }

      if (!active) return;

      onAnimationStart?.();

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          onAnimationEnd?.();
        },
      });

      // 1. blue badge fade in
      tl.to(headerBadgeRef.current, { opacity: 1, duration: 0.8 })
        // 2. Title word by word entrance (matching HomeService exactly)
        .to(
          titleWords,
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.1,
            stagger: 0.14,
            ease: "power3.out",
          },
          "-=0.4",
        )
        // 3. Stats entrance
        .to(
          statItems,
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
          },
          "-=0.6",
        )
        // 4 & 5. Boxes appear top boxes first; each box's title reveals
        // word by word as soon as its box starts to appear
        .addLabel("boxes", "-=0.5")
        .to(
          boxElements,
          {
            y: 0,
            opacity: 1,
            duration: 1.0,
            stagger: 0.12,
            ease: "power3.out",
          },
          "boxes",
        );

      boxTitlesByBox.forEach((words, i) => {
        tl.to(
          words,
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: "power3.out",
          },
          `boxes+=${i * 0.12 + 0.15}`,
        );
      });
    }, section1Ref);

    return () => ctx.revert();
  }, [active]);

  // Wheel // touch handling.
  // lg+  : any wheel moves to the previous // next page (as before).
  // < lg : the page scrolls vertically (boxes are stacked). Events are kept
  //        away from the parent pager while the content can still scroll, and
  //        only change the page once the scroll reaches the very top // bottom.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const isScrollMode = () => !window.matchMedia(LG_QUERY).matches;
    const atTop = () => root.scrollTop <= 1;
    const atBottom = () =>
      root.scrollTop + root.clientHeight >= root.scrollHeight - 1;

    let lastScrolled = 0;
    const handleScroll = () => {
      lastScrolled = Date.now();
    };

    const handleWheel = (e: WheelEvent) => {
      if (isScrollMode()) {
        const scrollingDown = e.deltaY > 0;
        // Content can still scroll in that direction -> let it scroll and
        // keep the parent pager from reacting
        if (scrollingDown ? !atBottom() : !atTop()) {
          e.stopPropagation();
          return;
        }
        // Ignore momentum right after the content stopped scrolling
        if (Date.now() - lastScrolled < 300) {
          e.stopPropagation();
          return;
        }
      }

      if (e.deltaY < -15) {
        onGoToPreviousPage?.();
      } else if (e.deltaY > 15) {
        onGoToNextPage?.();
      }
    };

    let touchStartY = 0;
    let startAtTop = true;
    let startAtBottom = true;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
      startAtTop = atTop();
      startAtBottom = atBottom();
    };

    // While the content can scroll in the swipe direction, the parent must not
    // see the gesture (it may call preventDefault and block native scrolling).
    const handleTouchMove = (e: TouchEvent) => {
      if (!isScrollMode()) return;
      const diff = touchStartY - e.touches[0].clientY;
      if (diff > 0 && !atBottom()) e.stopPropagation(); /// content scrolls down
      else if (diff < 0 && !atTop()) e.stopPropagation(); /// content scrolls up
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!isScrollMode()) return;
      const diff = touchStartY - e.changedTouches[0].clientY;
      if (diff > 0 && !startAtBottom) e.stopPropagation();
      else if (diff < 0 && !startAtTop) e.stopPropagation();
    };

    root.addEventListener("scroll", handleScroll, { passive: true });
    root.addEventListener("wheel", handleWheel, { passive: true });
    root.addEventListener("touchstart", handleTouchStart, { passive: true });
    root.addEventListener("touchmove", handleTouchMove, { passive: true });
    root.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      root.removeEventListener("scroll", handleScroll);
      root.removeEventListener("wheel", handleWheel);
      root.removeEventListener("touchstart", handleTouchStart);
      root.removeEventListener("touchmove", handleTouchMove);
      root.removeEventListener("touchend", handleTouchEnd);
    };
  }, [onGoToPreviousPage, onGoToNextPage]);

  return (
    <div
      ref={rootRef}
      id="companies-scroll"
      className="cmp-root relative w-full h-dvh overflow-y-auto overflow-x-hidden overscroll-contain lg:overflow-hidden touch-pan-y bg-[#FEFEFE] pb-10 lg:pb-8 px-4 md:px-12 lg:px-20 flex flex-col"
      style={{ paddingTop: "calc(var(--navbar-h) + var(--bullet-gap))" }}
    >
      {/* lg screens with a short viewport (e.g. MacBook Air): tighter spacing,
          but larger text than before so it stays readable. */}
      <style>{`
        @media (min-width: 1024px) and (max-height: 820px) {
          .cmp-root { padding-bottom: 14px !important; }
          .cmp-header { padding-bottom: 4px !important; }
          .cmp-badge { margin-bottom: 2px !important; font-size: 15px !important; }
          .cmp-title { font-size: 42px !important; }
          .cmp-stats { margin-top: 6px !important; }
          .cmp-stat { padding: 3px 14px !important; }
          .cmp-stat span { font-size: 13px !important; }
          .cmp-grid { gap: 12px !important; padding-top: 4px !important; padding-bottom: 0 !important; }
          .cmp-box { padding: 10px 12px !important; }
          .cmp-box-title { font-size: 16px !important; }
          .cmp-chips { gap: 5px !important; margin-top: 8px !important; }
          .cmp-chip { font-size: 13px !important; padding: 3px 10px !important; }
          .cmp-seeall { padding-top: 8px !important; padding-bottom: 8px !important; font-size: 14px !important; }
        }
        @media (min-width: 1024px) and (max-height: 700px) {
          .cmp-title { font-size: 34px !important; }
          .cmp-stat span { font-size: 12px !important; }
          .cmp-grid { gap: 10px !important; }
          .cmp-box { padding: 8px 10px !important; }
          .cmp-box-title { font-size: 14.5px !important; }
          .cmp-chips { gap: 4px !important; margin-top: 6px !important; }
          .cmp-chip { font-size: 12px !important; padding: 2px 9px !important; }
          .cmp-seeall { padding-top: 6px !important; padding-bottom: 6px !important; font-size: 13px !important; }
        }
      `}</style>

      <section
        ref={section1Ref}
        className="container mx-auto max-w-[1400px] flex flex-col shrink-0 lg:shrink lg:h-full"
      >
        {/* Header - Matching HomeService animation & layout */}
        <SectionHeader
          animate={false}
          bullet="Trusted connections"
          title="Our Client Network"
          badgeRef={headerBadgeRef}
          titleRef={titleRef}
          className="cmp-header pb-4 flex-shrink-0"
        />

          {/* Quick Metrics Bar */}
          <div
            ref={statsRef}
            className="cmp-stats flex flex-wrap items-center justify-center gap-2 md:gap-4 lg:gap-6 mt-3"
          >
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="cmp-stat flex items-center gap-2 bg-[#F6F7F7] px-3 lg:px-4 py-1 lg:py-1.5 rounded-full border border-zinc-200/60"
              >
                {stat.icon}
                <span className="text-[11px] md:text-base lg:text-xs font-bold text-black">
                  {stat.value}
                </span>
                <span className="text-[11px] md:text-base lg:text-xs text-zinc-500 font-normal">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

        {/* < lg : boxes stacked one by one (page scrolls in Y)
            lg+  : bento grid matching the reference image */}
        <div
          ref={gridRef}
          className="cmp-grid w-full flex flex-col gap-3 md:gap-4 pt-2 pb-4 lg:grid lg:grid-cols-12 lg:gap-[18px] lg:flex-1 lg:min-h-0 lg:grid-rows-[4fr_3fr_4fr]"
        >
          {companyBoxes.map((box) => (
            <CompanyCard
              key={box.id}
              box={box}
              onSeeAll={setSelectedCategory}
            />
          ))}
        </div>
      </section>

      {/* Company Details Popup Modal — rendered in a portal so it covers the navbar */}
      {selectedCategory &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
            style={{ zIndex: 9999 }}
            onClick={() => setSelectedCategory(null)}
          >
            <div
              className="bg-white rounded-3xl p-6 md:p-8 max-w-xl w-full max-h-[80vh] flex flex-col shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-2.5">
                  {selectedCategory.icon}
                  <h3 className="text-lg md:text-xl font-bold text-black tracking-tight">
                    {selectedCategory.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500 hover:text-black hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto py-5 px-1">
                <p className="text-xs text-zinc-400 mb-3 font-medium">
                  {selectedCategory.companies.length} Total Companies:
                </p>
                <div className="flex flex-col gap-2">
                  {selectedCategory.companies.map((comp, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 text-sm md:text-lg font-medium text-zinc-800 flex items-center gap-2.5"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#3B82F6] flex-shrink-0" />
                      <span>{comp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default HomeCompanies;