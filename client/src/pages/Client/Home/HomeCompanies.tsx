import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import SectionHeader from "../../../components/SectionHeader";
import { apiRequest } from "../../../utils/api";
import { HOME_ITEM_ANIMATION_DELAY } from "./animationTiming";

interface HomeCompaniesProps {
  active?: boolean;
  onGoToPreviousPage?: () => void;
  onGoToNextPage?: () => void;
  onAnimationStart?: () => void;
  onAnimationEnd?: () => void;
}

interface Category {
  id: number;
  title: string;
  companies: string[];
}

const categories: Category[] = [
  {
    id: 1,
    title: "Multinational Companies",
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
  },
  {
    id: 2,
    title: "Group Companies",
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
  },
  {
    id: 3,
    title: "100% Foreign Shareholder Company",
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
  },
  {
    id: 4,
    title: "100% Foreign Liaison Office",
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
  },
  {
    id: 5,
    title: "Pharmaceuticals Companies",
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
  },
  {
    id: 6,
    title: "100% Export Oriented Garments Companies",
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
  },
  {
    id: 7,
    title: "Developers Companies",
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
  },
  {
    id: 8,
    title: "100% Foreign Based Companies",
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
  },
  {
    id: 9,
    title: "Others Companies",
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
  },
];

const LG_QUERY = "(min-width: 1024px)";

function Names({ names }: { names: string[] }) {
  return (
    <ul className="grid content-start gap-x-8 md:grid-cols-2">
      {names.map((name, i) => (
        <li
          key={i}
          className="border-b border-zinc-200 py-2.5 lg:py-[1.4vh] text-sm md:text-lg lg:text-[clamp(14px,2.1vh,19px)]"
        >
          {name}
        </li>
      ))}
    </ul>
  );
}

/**
 * lg+  : category list on the left, names of the selected one on the right.
 * < lg : the names open under the selected category.
 */
function CompanyIndex({ items }: { items: Category[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const current = items.find((c) => c.id === activeId) ?? items[0];
  const index = items.findIndex((c) => c.id === current?.id);

  const panelRef = useRef<HTMLDivElement>(null);
  const dirRef = useRef(0); // 1 = next, -1 = previous
  const busyRef = useRef(false);

  const goTo = (i: number) => {
    const next = items[i];
    if (!next || next.id === current?.id || busyRef.current) return;

    const panel = panelRef.current;
    // Phones / tablets: no side panel, so just open the list
    if (!panel || !window.matchMedia(LG_QUERY).matches) {
      dirRef.current = 0;
      setActiveId(next.id);
      return;
    }

    busyRef.current = true;
    dirRef.current = i > index ? 1 : -1;
    // 1. old box slides out
    gsap.to(panel, {
      y: -120 * dirRef.current,
      opacity: 0,
      duration: 0.175,
      ease: "power2.inOut",
      onComplete: () => setActiveId(next.id),
    });
  };

  // 2. new box slides in, then its title and names rise
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const dir = dirRef.current;
    if (!panel || !dir) return;

    const list = panel.querySelector("[data-scroll]");
    if (list) list.scrollTop = 0;

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        busyRef.current = false;
      },
    });
    tl.fromTo(
      panel,
      { y: 120 * dir, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.225 },
    )
      .fromTo(
        panel.querySelectorAll(".panel-word"),
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.15, stagger: 0.02 },
        "-=0.125",
      )
      .fromTo(
        panel.querySelectorAll("li"),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.2, stagger: 0.025 },
        "-=0.075",
      );

    return () => {
      tl.kill();
      busyRef.current = false;
    };
  }, [activeId]);

  return (
    <div className="grid w-full lg:h-full lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] lg:gap-10">
      <div className="flex flex-col lg:col-span-5 lg:min-h-0">
        {items.map((item) => {
          const selected = item.id === current?.id;
          return (
            <div
              key={item.id}
              data-box
              className={`flex flex-col border-b lg:flex-1 lg:min-h-0 ${
                selected ? "border-[#3B82F6]" : "border-zinc-200"
              }`}
            >
              <button
                type="button"
                aria-expanded={selected}
                onClick={() => goTo(items.indexOf(item))}
                className={`flex h-full w-full items-center justify-between gap-4 py-3 lg:py-0 text-left cursor-pointer transition-colors ${
                  selected
                    ? "text-[#0B1F3A]"
                    : "text-zinc-400 hover:text-[#0B1F3A]"
                }`}
              >
                <h3 className="flex flex-wrap gap-x-1.5 text-lg md:text-2xl lg:text-[clamp(15px,2.6vh,25px)] font-semibold tracking-tight leading-tight">
                  {item.title.split(" ").map((word, i) => (
                    <span key={i} className="inline-block">
                      <span className="box-word inline-block">{word}</span>
                    </span>
                  ))}
                </h3>
                {/* Blue bar marks the selected category */}
                <span
                  className={`h-[3px] shrink-0 bg-[#3B82F6] transition-all duration-300 ${
                    selected ? "w-12" : "w-0"
                  }`}
                />
              </button>

              {selected && (
                <div className="lg:hidden mb-3 rounded-2xl bg-[#F6F7F7] px-4 py-2 text-[#0B1F3A]">
                  <Names names={item.companies} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {current && (
        <div data-box className="hidden lg:block lg:col-span-7 min-h-0">
          <div className="h-full cursor-default">
            <div
              ref={panelRef}
              className="flex h-full flex-col rounded-3xl bg-[#F6F7F7] text-[#0B1F3A] p-8 xl:p-10"
            >
              <div className="flex items-end justify-between gap-6 pb-4">
                <p className="flex flex-wrap gap-x-1.5 text-2xl font-light leading-tight">
                  {current.title.split(" ").map((word, i) => (
                    <span
                      key={`${current.id}-${i}`}
                      className="panel-word inline-block"
                    >
                      {word}
                    </span>
                  ))}
                </p>
                <p className="text-6xl font-light leading-none tabular-nums text-[#3B82F6]">
                  {current.companies.length}
                </p>
              </div>
              <div data-scroll className="min-h-0 flex-1 overflow-y-auto">
                <Names key={current.id} names={current.companies} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const HomeCompanies = ({
  active = false,
  onGoToPreviousPage,
  onGoToNextPage,
  onAnimationStart,
  onAnimationEnd,
}: HomeCompaniesProps) => {
  const [items, setItems] = useState<Category[]>(categories);

  useEffect(() => {
    apiRequest("/clients")
      .then((data: any[]) => {
        if (data && data.length > 0) {
          setItems((prev) =>
            prev.map((c, idx) => {
              const matched =
                data.find(
                  (d) => d.title.toLowerCase() === c.title.toLowerCase(),
                ) || data[idx];
              return matched
                ? { ...c, companies: matched.companies || c.companies }
                : c;
            }),
          );
        }
      })
      .catch(() => {});
  }, []);

  const rootRef = useRef<HTMLDivElement>(null);
  const section1Ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hasBeenActiveRef = useRef(false);

  useLayoutEffect(() => {
    if (active) hasBeenActiveRef.current = true;
    if (!active && hasBeenActiveRef.current) return;

    const ctx = gsap.context(() => {
      const titleWords = titleRef.current?.querySelectorAll("h1 .word") ?? [];
      const boxElements = listRef.current
        ? Array.from(listRef.current.querySelectorAll("[data-box]")).sort(
            (a, b) => {
              const rectA = a.getBoundingClientRect();
              const rectB = b.getBoundingClientRect();
              return rectA.top - rectB.top || rectA.left - rectB.left;
            },
          )
        : [];
      const boxTitlesByBox = boxElements.map((box) =>
        Array.from(box.querySelectorAll(".box-word")),
      );
      const boxTitleWords = boxTitlesByBox.flat();

      // Initial state matching HomeService
      gsap.set(headerBadgeRef.current, { opacity: 0 });
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });
      if (boxElements.length > 0) {
        gsap.set(boxElements, { y: 60, opacity: 0 });
      }
      if (boxTitleWords.length > 0) {
        gsap.set(boxTitleWords, { y: 16, opacity: 0 });
      }

      if (!active) return;

      const tl = gsap.timeline({
        delay: HOME_ITEM_ANIMATION_DELAY,
        defaults: { ease: "power3.out" },
        onStart: () => {
          onAnimationStart?.();
        },
        onComplete: () => {
          onAnimationEnd?.();
        },
      });

      tl.to(headerBadgeRef.current, { opacity: 1, duration: 0.4 })
        .to(
          titleWords,
          { y: 0, opacity: 1, scale: 1, duration: 0.55, stagger: 0.07 },
          "-=0.2",
        )
        .addLabel("boxes", "-=0.25")
        .to(
          boxElements,
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.06 },
          "boxes",
        );

      boxTitlesByBox.forEach((words, i) => {
        if (words.length === 0) return;
        tl.to(
          words,
          { y: 0, opacity: 1, duration: 0.225, stagger: 0.03 },
          `boxes+=${i * 0.06 + 0.075}`,
        );
      });
    }, section1Ref);

    return () => ctx.revert();
  }, [active]);

  // Wheel / touch handling.
  // lg+  : the wheel moves to the previous / next page.
  // < lg : the page scrolls vertically and only changes page once the scroll
  //        reaches the very top / bottom.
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
      // Let the company panel scroll first if its names don't all fit
      const list = (e.target as HTMLElement).closest("[data-scroll]");
      if (list) {
        const canScroll =
          e.deltaY > 0
            ? list.scrollTop + list.clientHeight < list.scrollHeight - 1
            : list.scrollTop > 1;
        if (canScroll) {
          e.stopPropagation();
          return;
        }
      }

      if (isScrollMode()) {
        if (e.deltaY > 0 ? !atBottom() : !atTop()) {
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

    const handleTouchMove = (e: TouchEvent) => {
      if (!isScrollMode()) return;
      const diff = touchStartY - e.touches[0].clientY;
      if (diff > 0 && !atBottom()) e.stopPropagation();
      else if (diff < 0 && !atTop()) e.stopPropagation();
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
      {/* Tighter header on short lg screens */}
      <style>{`
        @media (min-width: 1024px) and (max-height: 820px) {
          .cmp-root { padding-bottom: 14px !important; }
          .cmp-header { padding-bottom: 4px !important; }
          .cmp-badge { margin-bottom: 2px !important; font-size: 15px !important; }
          .cmp-title { font-size: 42px !important; }
        }
        @media (min-width: 1024px) and (max-height: 700px) {
          .cmp-title { font-size: 34px !important; }
        }
      `}</style>

      <section
        ref={section1Ref}
        className="container mx-auto max-w-[1400px] flex flex-col shrink-0 lg:shrink lg:h-full"
      >
        <SectionHeader
          animate={false}
          bullet="Trusted connections"
          title="Our Client Network"
          badgeRef={headerBadgeRef}
          titleRef={titleRef}
          className="cmp-header pb-4 flex-shrink-0"
        />

        <div ref={listRef} className="w-full pt-2 pb-4 lg:flex-1 lg:min-h-0">
          <CompanyIndex items={items} />
        </div>
      </section>
    </div>
  );
};

export default HomeCompanies;