import React, { useState, useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { ExternalLink, Sparkles, MapPin, X } from "lucide-react";
import heroBg from "../../../assets/images/hero_bg.png";
import WorkModal, { type WorkItem } from "../../../components/WorkModal";
import SectionHeader from "../../../components/SectionHeader";
import { workData } from "./HomeWork";

interface HeroProps {
  standalone?: boolean;
  onGoToHomeWork?: () => void;
  badge?: string;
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

const Hero: React.FC<HeroProps> = ({
  badge,
  title,
  subtitle,
  active = true,
  onAnimationStart,
  onAnimationEnd,
}) => {
  const navigate = useNavigate();
  const activeOption = "Works";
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

  /// Phones only (< md): the works box starts collapsed (title + "View Works"
  /// button). Tapping the button expands it to cover the whole hero background.
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const heroContainerRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaButtonRef = useRef<HTMLButtonElement>(null);
  const dashboardBoxRef = useRef<HTMLDivElement>(null);
  const rightBoxHeaderRef = useRef<HTMLDivElement>(null);
  const titleContainerRef = useRef<HTMLDivElement>(null);
  const contentContainerRef = useRef<HTMLDivElement>(null);

  /// Close the full-screen works box when leaving the hero page
  React.useEffect(() => {
    if (!active) setMobileExpanded(false);
  }, [active]);

  /// Small fade-in when the works box opens on a phone
  useLayoutEffect(() => {
    if (!mobileExpanded) return;
    if (rightBoxRef.current) {
      gsap.fromTo(
        rightBoxRef.current,
        { opacity: 0, scale: 0.96 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.35,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    }
    const els =
      contentContainerRef.current?.querySelectorAll(".data-anim-item");
    if (els && els.length > 0) {
      gsap.fromTo(
        els,
        { y: 35, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: "power3.out" },
      );
    }
  }, [mobileExpanded]);

  /// Scroll behaviour of the info box:
  /// - Phone, collapsed: nothing is swallowed, the page scrolls/changes normally.
  /// - Phone, expanded overlay: the box content scrolls vertically and the
  ///   page never changes underneath.
  /// - md (tablet): the box content scrolls vertically first. Only when the
  ///   content is at its start/end does the wheel/swipe bubble up so the page
  ///   can change.
  /// - lg and up, Works tab: cards move sideways with the wheel (scroll down ->
  ///   right-to-left). The wheel is always consumed here, so reaching the end
  ///   of the cards never scrolls on to the next page.
  React.useEffect(() => {
    const box = rightBoxRef.current;
    if (!box) return;

    const isSmall = () => !window.matchMedia("(min-width: 1024px)").matches;
    const isMobile = () => !window.matchMedia("(min-width: 768px)").matches;
    /// true only when the full-screen works box is open on a phone
    const isOverlay = () => isMobile() && mobileExpanded;
    let lastConsumed = 0;

    const handleWheel = (e: WheelEvent) => {
      /// Ignore mostly-horizontal gestures (let the browser handle them)
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

      /// Phone with the box collapsed: let the page handle the scroll
      if (isMobile() && !mobileExpanded) return;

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
      /// Always consume the wheel over the cards: once the row reaches its
      /// end the page must not scroll on to the next one.
      if (!worksContainer) return;

      const maxScroll = worksContainer.scrollWidth - worksContainer.clientWidth;
      const atLeft = worksContainer.scrollLeft <= 1;
      const atRight = worksContainer.scrollLeft >= maxScroll - 1;
      const canScroll = scrollingDown ? !atRight : !atLeft;

      e.preventDefault();
      e.stopPropagation();

      if (canScroll) {
        lastConsumed = Date.now();
        worksContainer.scrollLeft += e.deltaY;
      }
    };

    /// Touch: remember if the content was already at its start/end when the
    /// swipe began. If it was not, the swipe belongs to the box and must not
    /// also change the page (even if it reaches the end during the swipe).
    let touchStartY = 0;
    let startAtTop = true;
    let startAtBottom = true;

    const handleTouchStart = (e: TouchEvent) => {
      if (isOverlay()) e.stopPropagation();
      touchStartY = e.touches[0].clientY;
      const scroller = contentContainerRef.current;
      if (!scroller) return;
      startAtTop = scroller.scrollTop <= 1;
      startAtBottom =
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isOverlay()) {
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
      if (isOverlay()) e.stopPropagation();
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
  }, [worksContainer, mobileExpanded]);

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
      case "Works":
        return mobileExpanded
          ? ["Our", "Works"]
          : ["Our", "Works", "—", "Trusted", "by", "Leading", "Companies"];
      default:
        return [option];
    }
  };

  /// Entrance animation when entering Hero page (matching About // Work // Service pages)
  useLayoutEffect(() => {
    const titleWords =
      heroTitleRef.current?.querySelectorAll(".hero-word") ?? [];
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
      tl.to(badgeRef.current, { opacity: 1, y: 0, duration: 0.5 });
    }

    /// 2. Title word by word entrance (matching About // Work // Service pages)
    if (titleWords.length > 0) {
      tl.to(
        titleWords,
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.3",
      );
    }

    /// 3. Subtitle text comes from bottom
    if (subtitleRef.current) {
      tl.to(
        subtitleRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
        },
        "-=0.5",
      );
    }

    /// 4. Button comes from bottom
    if (ctaButtonRef.current) {
      tl.to(
        ctaButtonRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power3.out",
        },
        "-=0.45",
      );
    }

    /// 5. Box comes from bottom
    if (dashboardBoxRef.current) {
      tl.to(
        dashboardBoxRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          /// Remove the leftover inline transform once the animation ends.
          /// A transform makes this element the containing block for absolute
          /// children, which stopped the mobile info box from covering the
          /// whole hero background.
          clearProps: "transform",
        },
        "-=0.45",
      );
    }

    /// 6. Content inside box animates
    if (rightBoxHeaderRef.current) {
      tl.to(
        rightBoxHeaderRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "power3.out",
        },
        "-=0.35",
      );
    }

    if (initialDataEls.length > 0) {
      tl.to(
        initialDataEls,
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.04,
          ease: "power3.out",
        },
        "-=0.3",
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
  }, [activeOption, mobileExpanded]);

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
           header and the two boxes so both fit above the bottom edge.
           (The work cards now size themselves with flex, so no fixed
           .hero-work-img heights are needed here.) */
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
        }
        @media (min-width: 1024px) and (max-height: 700px) {
          .hero-header { margin-top: 8px !important; margin-bottom: 8px !important; }
          .hero-title { font-size: 32px !important; }
          .hero-subtitle { margin-top: 4px !important; font-size: 12px !important; }
          .hero-cta { margin-top: 8px !important; padding: 5px 16px !important; font-size: 12px !important; }
          .hero-opt { padding-top: 5px !important; padding-bottom: 5px !important; }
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
                  {badge || "Since 2001"}
                </span>
              </>
            }
            badgeRef={badgeRef}
            badgeClassName="hero-badge hidden md:inline-flex px-3.5 py-1 rounded-full bg-white/40 backdrop-blur-xl backdrop-saturate-150 border border-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] shadow-sm"
            title={title || "Trusted Tax, VAT & Corporate Advisory for Businesses in Bangladesh"}
            titleRef={heroTitleRef}
            titleClassName="hero-title font-sans pb-[0.1em]"
            subtitleRef={subtitleRef}
            subtitleClassName="hero-subtitle text-zinc-700"
            subtitle={(() => {
              const text =
                subtitle ||
                "Tax, VAT, RJSC and BIDA services for multinationals, foreign-owned companies and local businesses since 2001.";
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
            `md:relative` (not `relative`) so that on phones the absolute,
            expanded works box is positioned against the main hero box above
            and covers the whole background. On phones the wrapper only takes
            the height of its content (collapsed box); from md up it fills the
            remaining height so both boxes sit flush at the bottom. */}
        <div
          ref={dashboardBoxRef}
          className="md:relative z-10 w-full max-md:flex-none md:flex-1 min-h-0 mt-auto"
        >
          {/* Main Box (Dynamic Data Content) */}
          <div
            ref={rightBoxRef}
            className={`hero-rightbox w-full min-h-0 bg-gradient-to-br from-white/75 via-white/55 to-white/40 backdrop-blur-2xl backdrop-saturate-150 p-4 md:p-6 flex flex-col justify-between shadow-2xl overflow-hidden md:relative md:h-full md:rounded-t-3xl ${
              mobileExpanded
                ? "max-md:absolute max-md:inset-0 max-md:z-30 max-md:h-full max-md:rounded-3xl max-md:bg-none max-md:bg-white/90"
                : "max-md:relative max-md:h-auto max-md:rounded-t-3xl"
            }`}
          >
            {/* Custom Curved Border Accent */}
            <div
              className={`absolute inset-0 border border-white/60 pointer-events-none z-25 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(255,255,255,0.25)] md:rounded-t-3xl ${
                mobileExpanded ? "max-md:rounded-3xl" : "max-md:rounded-t-3xl"
              }`}
            />

            {/* Header row in Right Box */}
            <div
              ref={rightBoxHeaderRef}
              className="flex justify-between items-center w-full pb-3 border-b border-zinc-200 gap-2"
            >
              {/* Word-by-Word Animated Title Container */}
              <div
                ref={titleContainerRef}
                className="flex items-center gap-1.5 overflow-hidden flex-wrap"
              >
                {getTitleWords(activeOption).map((word, idx) => (
                  <span
                    key={`${activeOption}-${idx}`}
                    className={`word-item inline-block text-lg md:text-2xl lg:text-xl font-bold tracking-wide ${
                      idx < 2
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

              {/* Action Links per Tab */}
              {activeOption === "Works" && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => navigate("/work")}
                    className={`text-xs md:text-sm lg:text-xs text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1 font-medium cursor-pointer transition-colors ${
                      mobileExpanded ? "" : "max-md:hidden"
                    }`}
                  >
                    <span>View All Works</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>

                  {mobileExpanded && (
                    <button
                      onClick={() => setMobileExpanded(false)}
                      aria-label="Close works"
                      className="md:hidden p-1.5 rounded-full bg-white border border-zinc-200 text-zinc-700 active:scale-95 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Phones only: shown while the box is collapsed */}
            {!mobileExpanded && (
              <button
                onClick={() => setMobileExpanded(true)}
                className="md:hidden mt-3 w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold py-2.5 rounded-full shadow-md active:scale-95 transition cursor-pointer"
              >
                View Works
              </button>
            )}

            {/* Dynamic Tab Body (Content Animated Bottom-to-Top).
                Hidden on phones until the box is expanded. */}
            <div
              ref={contentContainerRef}
              className={`flex-1 py-3 pr-1 space-y-3 ${
                mobileExpanded ? "" : "max-md:hidden"
              } ${
                activeOption === "Works"
                  ? "min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain custom-scrollbar hero-blue-scroll lg:overflow-hidden"
                  : "min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain custom-scrollbar hero-blue-scroll"
              }`}
            >
              {/* TAB 2: WORKS */}
              {activeOption === "Works" && (
                <div className="space-y-3 lg:space-y-0 lg:h-full lg:overflow-y-hidden">
                  {/* < lg: 2-column grid, vertical scroll only.
                      lg and up: horizontal card row; cards stretch to the
                      full height of the box. */}
                  <div
                    ref={setWorksContainer}
                    className="hero-works-x grid grid-cols-2 gap-3 pb-2 lg:flex lg:h-full lg:items-stretch lg:overflow-x-auto lg:overflow-y-hidden works-scrollbar"
                  >
                    {workData.slice(0, 8).map((work) => {
                      const extraCount = work.images.length - 3;
                      return (
                        <div
                          key={work.id}
                          onClick={() => setSelectedWork(work)}
                          className="data-anim-item min-w-0 lg:shrink-0 lg:w-[260px] lg:h-full p-3 rounded-xl border bg-zinc-50 border-zinc-200 flex flex-col cursor-pointer hover:bg-zinc-100 transition-colors"
                        >
                          <div className="text-center mb-2">
                            <h3 className="text-base lg:text-base font-semibold text-zinc-900 break-words lg:truncate">
                              {work.company}
                            </h3>
                            <div className="text-xs lg:text-xs text-zinc-600 font-medium break-words lg:truncate">
                              {work.service}
                            </div>
                          </div>

                          <div className="w-full border-t border-zinc-200 mb-2"></div>

                          {/* 2x2 Image Grid (fills the remaining card height on lg+) */}
                          <div className="bg-zinc-100 rounded-lg border border-zinc-200 overflow-hidden grid grid-cols-2 grid-rows-2 divide-x divide-y divide-zinc-200 hero-work-img h-[120px] md:h-[150px] lg:h-auto lg:flex-1 lg:min-h-0">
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
                                  <span className="text-xs lg:text-xs font-bold text-white">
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
                  Chowdhury Consultants 26+ years
                </span>
              </div>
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