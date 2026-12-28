import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import founderImg from "../../../assets/images/Md_Wahab_Hossain_Chowdhury.png";
import SectionHeader from "../../../components/SectionHeader";
import { apiRequest } from "../../../utils/api";
import { HOME_ITEM_ANIMATION_DELAY } from "./animationTiming";

interface AboutProps {
  active?: boolean;
  onAnimationStart?: () => void;
  onAnimationEnd?: () => void;
}

/// â”€â”€ lg and up: the design is built once at a fixed "stage" size taken from the
/// desktop screenshot (1920px wide) and then scaled uniformly to fit the screen,
/// so every laptop shows exactly the same design, just smaller. â”€â”€
const STAGE_W = 1920; /// design width
const STAGE_H = 620; /// design height for content area below the header (image 600 + breathing room)
const CONTENT_W = 1778; /// width of the content area on the 1920px design
const MIN_SCALE = 0.5; /// safety floor so text never becomes unreadably small

const LG_QUERY = "(min-width: 1024px)";

const HomeAbout = ({
  active = false,
  onAnimationStart,
  onAnimationEnd,
}: AboutProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const section1Ref = useRef<HTMLElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const headerContainerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const paragraphsRef = useRef<HTMLDivElement>(null);
  const hasBeenActiveRef = useRef(false);

  const [isLg, setIsLg] = useState<boolean>(
    typeof window !== "undefined" && window.matchMedia(LG_QUERY).matches,
  );
  const [scale, setScale] = useState<number>(1);
  const [fetchDone, setFetchDone] = useState(false);

  const [companyData, setCompanyData] = useState<{
    bullet: string;
    name: string;
    role: string;
    image: string;
    video: string;
    paragraphs: string[];
  }>({
    bullet: "Our founder",
    name: "Md. Wahab Hossain Chowdhury",
    role: "Founder & Managing Partner",
    image: founderImg,
    video: "",
    paragraphs: [
      "We provide a wide range of professional services to clients in the public, private, and sole proprietorship sectors.",
      "We are committed to providing quality, reliable, and professional services tailored to the needs of our clients. Our aim is to build long-term relationships and help our clients achieve their goals through effective and practical solutions.",
    ],
  });

  useEffect(() => {
    let cancelled = false;
    apiRequest("/about")
      .then((res) => {
        if (cancelled) return;
        if (res && res.companyFounder) {
          setCompanyData({
            bullet: res.companyFounder.bullet || "Our founder",
            name: res.companyFounder.name || "Md. Wahab Hossain Chowdhury",
            role: res.companyFounder.role || "Founder & Managing Partner",
            image: res.companyFounder.image || founderImg,
            video: res.companyFounder.video || "",
            paragraphs:
              res.companyFounder.paragraphs && res.companyFounder.paragraphs.length > 0
                ? res.companyFounder.paragraphs
                : [
                    "We provide a wide range of professional services to clients in the public, private, and sole proprietorship sectors.",
                    "We are committed to providing quality, reliable, and professional services tailored to the needs of our clients.",
                  ],
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setFetchDone(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /// Work out the scale that makes the 1920 x 620 stage fit the free space.
  /// useLayoutEffect so the right scale is applied before the first paint.
  useLayoutEffect(() => {
    const root = sectionRef.current;
    const spacer = spacerRef.current;
    if (!root || !spacer) return;

    const mq = window.matchMedia(LG_QUERY);

    const update = () => {
      setIsLg(mq.matches);
      if (!mq.matches) {
        setScale(1);
        return;
      }
      const availW = root.clientWidth;
      const headerH = headerContainerRef.current?.offsetHeight ?? 140;
      const availH = root.clientHeight - spacer.offsetHeight - headerH;
      const s = Math.min(availW / STAGE_W, availH / STAGE_H);
      setScale(Math.max(MIN_SCALE, s));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(root);
    // The header height changes when the title wraps // fonts load
    if (headerContainerRef.current) ro.observe(headerContainerRef.current);
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  /// Below lg the page scrolls vertically (Y). While the content can still
  /// scroll, the wheel // swipe belongs to this page and must not change the
  /// section. Only at the very top // bottom does it bubble up to the pager.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const isScrollMode = () => !window.matchMedia(LG_QUERY).matches;
    let lastConsumed = 0;

    const handleWheel = (e: WheelEvent) => {
      if (!isScrollMode()) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

      const scrollingDown = e.deltaY > 0;
      const atTop = el.scrollTop <= 1;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
      const canScroll = scrollingDown ? !atBottom : !atTop;

      if (canScroll) {
        e.preventDefault();
        e.stopPropagation();
        lastConsumed = Date.now();
        el.scrollTop += e.deltaY;
      } else if (Date.now() - lastConsumed < 250) {
        /// Swallow momentum right after hitting the end
        e.preventDefault();
        e.stopPropagation();
      }
    };

    let touchStartY = 0;
    let startAtTop = true;
    let startAtBottom = true;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
      startAtTop = el.scrollTop <= 1;
      startAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!isScrollMode()) return;
      const diff = touchStartY - e.changedTouches[0].clientY;
      if (diff > 0 && !startAtBottom) e.stopPropagation(); /// swiped up -> content scrolled down
      else if (diff < 0 && !startAtTop) e.stopPropagation(); /// swiped down -> content scrolled up
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    el.addEventListener("touchstart", handleTouchStart, { passive: true });
    el.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);

  useLayoutEffect(() => {
    if (active) hasBeenActiveRef.current = true;
    if (!active && hasBeenActiveRef.current) return;

    const ctx = gsap.context(() => {
      const titleWords = titleRef.current?.querySelectorAll("h1 .word") ?? [];

      // Step 1: Words start from bottom (y: 60) and 0 opacity, scaled up ~1.3x (15px bigger)
      gsap.set(headerBadgeRef.current, { opacity: 0 });
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });
      gsap.set(subtitleRef.current, { y: 60, opacity: 0 });

      // Left side text items for staggered reveal from bottom to top
      const leftItems = paragraphsRef.current
        ? Array.from(paragraphsRef.current.children)
        : [];
      gsap.set(leftItems, { y: 50, opacity: 0 });

      // Image box comes from further down (y: 200)
      gsap.set(boxRef.current, { y: 200, opacity: 0 });
      if (imageRef.current) gsap.set(imageRef.current, { scale: 1.4 });

      if (!active || !fetchDone) return;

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

      // Header bullet point (blue badge) opacity 0 -> 1
      tl.to(headerBadgeRef.current, { opacity: 1, duration: 0.4 })

        // Both word reveal (y: 60 -> 0, opacity: 0 -> 1) and scale (scale: 1.3 -> 1) happen simultaneously WORD-BY-WORD
        .to(
          titleWords,
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.55,
            stagger: 0.07,
            ease: "power3.out",
          },
          "-=0.2",
        )
        .to(subtitleRef.current, { y: 0, opacity: 1, duration: 0.55 }, "-=0.4")

        // Left side items stagger bottom to top (y: 50 -> 0, opacity: 0 -> 1)
        .to(
          leftItems,
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.1,
            ease: "power3.out",
          },
          "-=0.4",
        )

        // Right side image box starts at the EXACT SAME TIME as the left side text items ("<")
        .to(boxRef.current, { y: 0, opacity: 1, duration: 0.7 }, "<")
        .to(
          imageRef.current,
          { scale: 1, duration: 0.7, ease: "power2.out" },
          "<",
        );
    }, section1Ref);

    return () => ctx.revert();
  }, [active, fetchDone, companyData]);

  return (
    <div
      ref={sectionRef}
      id="about-scroll"
      className="relative w-full h-screen overflow-y-auto overflow-x-hidden overscroll-contain lg:overflow-hidden bg-[#FEFEFE] lg:snap-y lg:snap-mandatory shadow-none border-none"
    >
      {/* Section 1 */}
      <section
        ref={section1Ref}
        className="relative w-full min-h-full lg:h-full flex flex-col snap-start"
      >
        {/* Space under the fixed navbar */}
        <div
          ref={spacerRef}
          className="shrink-0"
          style={{ height: "calc(var(--navbar-h) + var(--bullet-gap))" }}
        />

        {/* Top Founder Header - Centered (unscaled, 100% identical to SectionHeader.tsx) */}
        <SectionHeader
          ref={headerContainerRef}
          animate={false}
          bullet={companyData.bullet}
          title={companyData.name}
          subtitle={companyData.role}
          badgeRef={headerBadgeRef}
          titleRef={titleRef}
          subtitleRef={subtitleRef}
          className="pb-4 sm:pb-6 lg:pb-8 px-6 lg:px-0 shrink-0"
        />

        {/* Free space under the header.
            < lg : column, content centered vertically (no scaling).
            lg+  : the scaled stage is centered in this space (both ways).
            FIX: this wrapper used to be a column with `justify-center` on lg
            too. The stage's real layout box is always 620px tall (scaling is
            only a transform), so on short screens it was taller than the free
            space and `justify-center` pushed it UP, over the header. */}
        <div className="w-full flex-1 min-h-0 flex flex-col justify-center lg:flex-row lg:items-center lg:justify-center">
          {/* Scaler: on lg+ it has exactly the size of the scaled stage, so the
              centering above works on the visual size. < lg: plain wrapper. */}
          <div
            className="w-full min-w-0 lg:w-auto lg:shrink-0"
            style={
              isLg
                ? { width: STAGE_W * scale, height: STAGE_H * scale }
                : undefined
            }
          >
            {/* lg+: the fixed 1920 x 620 design, scaled from its top-left corner */}
            <div
              className="w-full lg:origin-top-left"
              style={
                isLg
                  ? {
                      width: STAGE_W,
                      height: STAGE_H,
                      transform: `scale(${scale})`,
                    }
                  : undefined
              }
            >
              {/* Content area (1778px wide on the desktop design) */}
              <div
                className="w-full mx-auto px-0"
                style={isLg ? { width: CONTENT_W } : undefined}
              >
                {/* Content Section.
                    < lg : title -> image -> paragraphs (stacked, page scrolls in Y)
                    lg+  : text on the left, 550 x 600 image on the right */}
                <div className="relative z-10 w-full flex flex-col lg:flex-row items-center justify-between gap-6 px-6 md:px-12 lg:px-50 pb-10 md:pb-20 lg:pb-0 lg:h-[600px]">
                  {/* Text (below the image on < lg, left side on lg+) */}
                  <div
                    ref={paragraphsRef}
                    className="order-2 lg:order-1 w-full lg:w-auto max-w-xl text-left flex flex-col gap-4"
                  >
                    {/* Item 1: blue bullet point & badge text */}
                    <div className="flex items-center gap-2 text-[#3B82F6] font-medium text-sm md:text-base">
                      <span className="w-2 h-2 rounded-full bg-[#3B82F6] inline-block"></span>
                      <span>Our Firm at a Glance</span>
                    </div>

                    {/* Item 2: Title and established text */}
                    <div className="flex flex-wrap gap-x-2 gap-y-0 sm:flex-nowrap sm:gap-1 items-end text-zinc-600 text-sm md:text-[18px]">
                      <h2 className="text-3xl md:text-4xl font-semibold text-black tracking-tight">
                        Chowdhury Consultants
                      </h2>
                      <span className="">established in 2001</span>
                    </div>

                    {/* Dynamic Paragraphs from Database */}
                    {companyData.paragraphs.map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-zinc-600 text-sm md:text-[18px] leading-relaxed"
                      >
                        {para}
                      </p>
                    ))}
                  </div>

                  {/* Image (right of the text on lg+, directly under the title on < lg) */}
                  <div
                    ref={boxRef}
                    className="order-1 lg:order-2 w-full max-w-[420px] md:max-w-[500px] aspect-[550/600] lg:aspect-auto lg:w-[550px] lg:max-w-none lg:h-[600px] lg:shrink-0 rounded-3xl overflow-hidden shadow-sm"
                  >
                    <div className="bg-zinc-100 w-full h-full flex items-center justify-center overflow-hidden rounded-3xl">
                      {companyData.video ? (
                        <video
                          src={companyData.video}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="w-full h-full object-cover rounded-3xl"
                        />
                      ) : (
                        <img
                          ref={imageRef}
                          src={companyData.image || founderImg}
                          alt={companyData.name}
                          className="w-full h-full object-cover rounded-3xl"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomeAbout;
