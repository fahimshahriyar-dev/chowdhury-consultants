import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { gsap } from "gsap";
import { ArrowRight, UserRound } from "lucide-react";
import Navbar from "../../components/Navbar";
import SectionHeader from "../../components/SectionHeader";
import founderImg from "../../assets/images/Md_Wahab_Hossain_Chowdhury.png";
import { apiRequest } from "../../utils/api";

// ─── Member data ───────────────────────────────────────────────────────────────
interface Member {
  badge: string;
  name: string;
  image: string | null;
  video?: string | null;
  // sectionBadge: blue bullet text above the paragraphs
  sectionBadge?: string;
  firmInfo?: { name: string; established: string };
  paragraphs: string[];
  // imageLeft: if true the image column renders on the left (lg and up)
  imageLeft?: boolean;
}

const MEMBERS: Member[] = [
  {
    badge: "Our founder & managing partner",
    name: "Md. Wahab Hossain Chowdhury",
    image: founderImg,
    imageLeft: true,
    sectionBadge: "CA(CC) ITP",
    paragraphs: [
      "Md. Wahab Hossain Chowdhury is a distinguished Chartered Accountant (CC) and Income Tax Practitioner (ITP) with over two decades of unwavering commitment to professional excellence.",
      "He founded Chowdhury Consultants in 2001 with a vision to deliver world-class audit, taxation, and advisory services to a diverse clientele spanning the public sector, private enterprises, and sole proprietorships across Bangladesh.",
      "Under his leadership the firm has grown into a trusted partner for clients seeking integrity-driven, practical, and results-oriented financial solutions.",
    ],
  },
  {
    badge: "Our partner",
    name: "Md. Shahidul Islam Chowdhury",
    image:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&h=650&fit=crop",
    sectionBadge: "M.A. LLB Advocate, Judge Court, Dhaka",
    paragraphs: [
      "Md. Shahidul Islam Chowdhury is a highly respected legal practitioner and Partner at Chowdhury Consultants, bringing a wealth of expertise in corporate and commercial law.",
      "Holding a Master of Arts and a Bachelor of Laws (LLB), he is an enrolled Advocate at the Judge Court, Dhaka, where he has represented clients across a broad spectrum of civil, corporate, and regulatory matters.",
      "His legal acumen strengthens the firm's advisory capacity, ensuring that clients receive sound, compliant, and strategically informed guidance on all legal and regulatory fronts.",
    ],
  },
  {
    badge: "Partner",
    name: "Nasrin Akter",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&h=650&fit=crop",
    paragraphs: [
      "Ms. Akter brings extensive expertise in corporate taxation and VAT advisory, helping organisations navigate Bangladesh's evolving fiscal landscape.",
      "She is instrumental in designing tax-efficient structures and has successfully represented numerous clients before the National Board of Revenue.",
    ],
  },
  {
    badge: "Partner",
    name: "Md. Shahidul Islam",
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&h=650&fit=crop",
    paragraphs: [
      "Mr. Shahidul Islam specialises in statutory audit and financial reporting under IFRS and BFRS, serving listed companies and large conglomerates.",
      "He leads the firm's quality-control framework, ensuring that every engagement meets the highest standards of professional excellence.",
    ],
  },
  {
    badge: "Associate partner",
    name: "Farhana Hossain",
    image:
      "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=600&h=650&fit=crop",
    paragraphs: [
      "Ms. Hossain focuses on management consulting and internal audit, helping clients strengthen governance, risk management, and operational efficiency.",
      "She has led transformative advisory projects across banking, manufacturing, and the NGO sector over her career.",
    ],
  },
  {
    badge: "Associate partner",
    name: "Tanvir Ahmed Chowdhury",
    image:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=650&fit=crop",
    paragraphs: [
      "Mr. Tanvir Ahmed Chowdhury brings deep knowledge in corporate secretarial services, company law, and regulatory filings with RJSC.",
      "He advises clients on incorporation, restructuring, and compliance with the Companies Act, ensuring seamless interaction with regulators.",
    ],
  },
];

// ─── Responsive layout system (same approach as HomeAbout.tsx) ─────────────────
// lg and up: every section is built once at a fixed 1920px "stage" and scaled
//            uniformly to fit the screen, so all laptops show the same design.
// below lg : the section stacks (title -> image -> text) and scrolls in Y.
const STAGE_W = 1920; // design width
const STAGE_H = 620; // design height of the content area below the header
const CONTENT_W = 1778; // width of the content area on the 1920px design
const MIN_SCALE = 0.5; // safety floor so text never becomes unreadably small
const LG_QUERY = "(min-width: 1024px)";

// Below lg the section scrolls vertically. While it can still scroll, the
// wheel / swipe belongs to the section; only at the very top / bottom does it
// bubble up to the page-level pager (which changes the section).
const useInnerScrollGuard = (ref: { current: HTMLElement | null }) => {
  useEffect(() => {
    const el = ref.current;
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
        // Swallow momentum right after hitting the end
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
      if (diff > 0 && !startAtBottom) e.stopPropagation(); // swiped up -> content scrolled down
      else if (diff < 0 && !startAtTop) e.stopPropagation(); // swiped down -> content scrolled up
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    el.addEventListener("touchstart", handleTouchStart, { passive: true });
    el.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchend", handleTouchEnd);
    };
  }, [ref]);
};

// Works out the scale that makes the 1920 x 620 stage fit the free space under
// the header. useLayoutEffect so the right scale is applied before first paint.
const useStageScale = (
  rootRef: { current: HTMLElement | null },
  spacerRef: { current: HTMLElement | null },
  headerRef: { current: HTMLElement | null },
  watchKey: string,
) => {
  const [isLg, setIsLg] = useState<boolean>(
    typeof window !== "undefined" && window.matchMedia(LG_QUERY).matches,
  );
  const [scale, setScale] = useState<number>(1);

  useLayoutEffect(() => {
    const root = rootRef.current;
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
      const headerH = headerRef.current?.offsetHeight ?? 140;
      const availH = root.clientHeight - spacer.offsetHeight - headerH;
      const s = Math.min(availW / STAGE_W, availH / STAGE_H);
      setScale(Math.max(MIN_SCALE, s));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(root);
    // The header height changes when the title wraps (long names / new person)
    if (headerRef.current) ro.observe(headerRef.current);
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [rootRef, spacerRef, headerRef, watchKey]);

  return { isLg, scale };
};

// ─── Section shell: scroll container + header + scaled stage ───────────────────
interface SectionShellProps {
  badge: React.ReactNode;
  title: string;
  /** Changing this remounts the header (used to re-split the title words) */
  titleKey?: string;
  badgeRef: React.Ref<HTMLDivElement>;
  titleRef: React.Ref<HTMLHeadingElement>;
  children: React.ReactNode;
}

const SectionShell = forwardRef<HTMLElement, SectionShellProps>(
  ({ badge, title, titleKey, badgeRef, titleRef, children }, ref) => {
    const rootRef = useRef<HTMLElement>(null);
    const spacerRef = useRef<HTMLDivElement>(null);
    const headerRef = useRef<HTMLDivElement>(null);

    // Hand the root <section> to the parent (used as the GSAP scope)
    useImperativeHandle(ref, () => rootRef.current as HTMLElement);

    useInnerScrollGuard(rootRef);
    const { isLg, scale } = useStageScale(
      rootRef,
      spacerRef,
      headerRef,
      titleKey ?? title,
    );

    return (
      <section
        ref={rootRef}
        className="relative w-full h-full overflow-y-auto overflow-x-hidden overscroll-contain lg:overflow-hidden bg-[#FEFEFE]"
      >
        <div className="relative w-full min-h-full lg:h-full flex flex-col">
          {/* Space under the fixed navbar */}
          <div
            ref={spacerRef}
            className="shrink-0"
            style={{ height: "calc(var(--navbar-h) + var(--bullet-gap))" }}
          />

          {/* Header (never scaled) */}
          <SectionHeader
            key={titleKey}
            ref={headerRef}
            animate={false}
            bullet={badge}
            title={title}
            badgeRef={badgeRef}
            titleRef={titleRef}
            className="pb-4 sm:pb-6 lg:pb-8 px-6 lg:px-0 shrink-0"
          />

          {/* Free space under the header.
              < lg : column, content centered vertically (no scaling).
              lg+  : the scaled stage is centered in this space (both ways). */}
          <div className="w-full flex-1 min-h-0 flex flex-col justify-center lg:flex-row lg:items-center lg:justify-center">
            {/* Scaler: on lg+ it has exactly the size of the scaled stage */}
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
                  {children}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  },
);

SectionShell.displayName = "SectionShell";

// ─── Placeholder avatar ────────────────────────────────────────────────────────
const AvatarPlaceholder = () => (
  <div className="w-full h-full bg-zinc-100 flex flex-col items-center justify-center rounded-3xl select-none gap-3">
    <UserRound className="w-24 h-24 text-zinc-300" strokeWidth={1} />
    <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-widest">
      Photo coming soon
    </span>
  </div>
);

// ─── Single member section ─────────────────────────────────────────────────────
interface MemberSectionProps {
  member: Member;
  isActive: boolean;
}

const MemberSection = ({ member, isActive }: MemberSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const paragraphsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const titleWords = titleRef.current?.querySelectorAll(".word") ?? [];

      gsap.set(headerBadgeRef.current, { opacity: 0 });
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });

      const leftItems = paragraphsRef.current
        ? Array.from(paragraphsRef.current.children)
        : [];
      gsap.set(leftItems, { y: 50, opacity: 0 });
      gsap.set(boxRef.current, { y: 200, opacity: 0 });
      if (imageRef.current) gsap.set(imageRef.current, { scale: 1.4 });

      if (!isActive) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.to(headerBadgeRef.current, { opacity: 1, duration: 0.4 }).to(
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
      );

      tl.to(boxRef.current, { y: 0, opacity: 1, duration: 0.7 }, "-=0.3");
      if (imageRef.current) {
        tl.to(
          imageRef.current,
          { scale: 1, duration: 0.7, ease: "power2.out" },
          "<",
        );
      }

      tl.to(
        leftItems,
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.125, ease: "power3.out" },
        "-=0.45",
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [isActive]);

  return (
    <SectionShell
      ref={sectionRef}
      badge={<span className="capitalize">{member.badge}</span>}
      title={member.name}
      badgeRef={headerBadgeRef}
      titleRef={titleRef}
    >
      {/* Content.
          < lg : title -> image -> text (stacked, section scrolls in Y)
          lg+  : image left/right (imageLeft), 550 x 600, text on the other side */}
      <div className="relative z-10 w-full flex flex-col lg:flex-row items-center justify-between gap-6 px-6 md:px-12 lg:px-50 pb-12 md:pb-20 lg:pb-0 lg:h-[600px]">
        {/* Image */}
        <div
          ref={boxRef}
          className={`order-1 ${
            member.imageLeft ? "lg:order-1" : "lg:order-2"
          } w-full max-w-[420px] md:max-w-[500px] aspect-[550/600] lg:aspect-auto lg:w-[550px] lg:max-w-none lg:h-[600px] lg:shrink-0 rounded-3xl overflow-hidden shadow-sm`}
        >
          <div className="bg-zinc-100 w-full h-full flex items-center justify-center overflow-hidden rounded-3xl">
            {member.video ? (
              <video
                src={member.video}
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover rounded-3xl"
              />
            ) : member.image ? (
              <img
                ref={imageRef}
                src={member.image}
                alt={member.name}
                className="w-full h-full object-cover rounded-3xl"
              />
            ) : (
              <AvatarPlaceholder />
            )}
          </div>
        </div>

        {/* Text */}
        <div
          ref={paragraphsRef}
          className={`order-2 ${
            member.imageLeft ? "lg:order-2" : "lg:order-1"
          } w-full lg:w-auto max-w-xl text-left flex flex-col gap-4`}
        >
          <div className="flex items-center gap-2 text-[#3B82F6] font-medium text-sm md:text-base">
            <span className="w-2 h-2 rounded-full bg-[#3B82F6] inline-block" />
            <span>{member.sectionBadge ?? "Our Firm at a Glance"}</span>
          </div>
          {member.firmInfo && (
            <div className="flex flex-wrap gap-x-2 gap-y-0 sm:flex-nowrap sm:gap-1 items-end text-zinc-600 text-sm md:text-[18px]">
              <h2 className="text-3xl md:text-4xl font-semibold text-black tracking-tight">
                {member.firmInfo.name}
              </h2>
              <span>{member.firmInfo.established}</span>
            </div>
          )}
          {member.paragraphs.map((p, i) => (
            <p
              key={i}
              className="text-zinc-600 text-sm md:text-[18px] leading-relaxed"
            >
              {p}
            </p>
          ))}
        </div>
      </div>
    </SectionShell>
  );
};

// ─── Dot navigator ─────────────────────────────────────────────────────────────
const ScrollDots = ({
  total,
  active,
  onDotClick,
}: {
  total: number;
  active: number;
  onDotClick: (i: number) => void;
}) => (
  <div className="fixed right-2 lg:right-6 top-1/2 -translate-y-1/2 z-[200] flex flex-col gap-3">
    {Array.from({ length: total }).map((_, i) => (
      <button
        key={i}
        onClick={() => onDotClick(i)}
        aria-label={`Go to member ${i + 1}`}
        className="group flex items-center justify-end gap-2 cursor-pointer"
      >
        <span
          className={`hidden lg:inline text-[10px] font-semibold tracking-widest uppercase transition-all duration-300 ${
            i === active ? "opacity-100 text-black" : "opacity-0 text-zinc-400"
          }`}
        >
          {String(i + 1).padStart(2, "0")}
        </span>
        <span
          className={`rounded-full transition-all duration-300 ${
            i === active
              ? "w-2.5 h-2.5 bg-[#3B82F6]"
              : "w-1.5 h-1.5 bg-zinc-300 group-hover:bg-zinc-400"
          }`}
        />
      </button>
    ))}
  </div>
);

// ─── Slider Item Data ─────────────────────────────────────────────────────────
interface SliderPerson {
  name: string;
  sectionBadge: string;
  image: string | null;
  video?: string | null;
  paragraphs: string[];
}

const EXECUTIVES: SliderPerson[] = [
  {
    name: "Md. Moniruzzaman",
    sectionBadge: "FCA",
    image:
      "https://images.unsplash.com/photo-1615109398623-88346a601842?w=600&h=650&fit=crop",
    paragraphs: [
      "Md. Moniruzzaman is a Fellow Chartered Accountant (FCA) with comprehensive experience in audit, risk advisory, and financial management.",
      "He plays a pivotal role in maintaining auditing excellence and delivering tailored financial consultancy for enterprise clients.",
    ],
  },
  {
    name: "Md. Humayun Kabir",
    sectionBadge: "FCA",
    image:
      "https://images.unsplash.com/photo-1556157382-97eda2d62296?w=600&h=650&fit=crop",
    paragraphs: [
      "Md. Humayun Kabir is a Fellow Chartered Accountant (FCA) specialising in corporate taxation, direct and indirect tax strategies, and regulatory compliance.",
      "His strategic guidance helps businesses optimise tax obligations while staying aligned with changing tax framework requirements.",
    ],
  },
  {
    name: "Nur-E-Alam Siddique",
    sectionBadge: "ACA",
    image:
      "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=600&h=650&fit=crop",
    paragraphs: [
      "Nur-E-Alam Siddique is an Associate Chartered Accountant (ACA) dedicated to statutory audit, corporate assurance, and business valuation.",
      "He contributes extensively to financial oversight, corporate reporting accuracy, and advisory services across multiple industry sectors.",
    ],
  },
];

const MANAGERS: SliderPerson[] = [
  {
    name: "Sk. Al Mamun Hossain",
    sectionBadge: "CA(CC) ITP",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&h=650&fit=crop",
    paragraphs: [
      "Sk. Al Mamun Hossain is a qualified CA(CC) and Income Tax Practitioner (ITP) managing complex audit and taxation engagements.",
      "He ensures client operations remain fully compliant with statutory regulations while providing actionable financial insights.",
    ],
  },
  {
    name: "Md. Shamim Hossain",
    sectionBadge: "CA(CC) ITP",
    image:
      "https://images.unsplash.com/photo-1601412436009-d964bd02edbc?w=600&h=650&fit=crop",
    paragraphs: [
      "Md. Shamim Hossain is an experienced CA(CC) and Income Tax Practitioner (ITP) overseeing tax compliance and financial reporting.",
      "He assists organisations in streamlining their fiscal workflows and implementing effective corporate governance practices.",
    ],
  },
  {
    name: "Md. Juwel Akram Ripo",
    sectionBadge: "ITP",
    image:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&h=650&fit=crop",
    paragraphs: [
      "Md. Juwel Akram Ripo is an Income Tax Practitioner (ITP) with specialized expertise in tax filing, assessments, and dispute resolution.",
      "He supports businesses and individual clients across Bangladesh in navigating complex tax environments efficiently.",
    ],
  },
];

const ASSISTANT_MANAGERS: SliderPerson[] = [
  {
    name: "Md. Sumon Sarker",
    sectionBadge: "Assistant manager",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600&h=650&fit=crop",
    paragraphs: [
      "Md. Sumon Sarker plays a key role as Assistant Manager in audit field operations and financial reporting supervision.",
      "He works closely with client teams to ensure accurate document compilation and operational transparency.",
    ],
  },
  {
    name: "Md. Bayazid",
    sectionBadge: "Assistant manager",
    image:
      "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=600&h=650&fit=crop",
    paragraphs: [
      "Md. Bayazid contributes as Assistant Manager to corporate compliance, tax assessment support, and internal control reviews.",
      "His attention to detail strengthens engagement quality across varied client portfolios.",
    ],
  },
  {
    name: "Md. Zulfikar Hossain",
    sectionBadge: "Assistant manager",
    image:
      "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=600&h=650&fit=crop",
    paragraphs: [
      "Md. Zulfikar Hossain works as Assistant Manager focusing on assurance engagements and statutory filings.",
      "He facilitates efficient audit execution and supports client advisory requirements.",
    ],
  },
];

const SUPPORT_STAFFS: SliderPerson[] = [
  {
    name: "Md. Imran Hossain",
    sectionBadge: "support staff",
    image:
      "https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=600&h=650&fit=crop",
    paragraphs: [
      "Md. Imran Hossain provides essential operational and administrative support for daily office workflow.",
      "He assists the team with documentation management, client correspondence, and logistics coordination.",
    ],
  },
  {
    name: "Mrs. Sahana Begum",
    sectionBadge: "support staff",
    image:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&h=650&fit=crop",
    paragraphs: [
      "Mrs. Sahana Begum manages administrative services and operational routines within the firm.",
      "She ensures smooth daily functioning and supports administrative efficiency across all departments.",
    ],
  },
  {
    name: "Mrs. Taslima Akhter",
    sectionBadge: "support staff",
    image:
      "https://images.unsplash.com/photo-1601233749202-95d04d5b3c00?w=600&h=650&fit=crop",
    paragraphs: [
      "Mrs. Taslima Akhter handles records management, document processing, and office coordination.",
      "Her dedicated support contributes to seamless communication and internal administrative workflow.",
    ],
  },
];

// ─── Reusable Slider Section (Used for Section 3, 4, 5 & 6) ───────────────────
interface SliderSectionProps {
  badgeTitle: string;
  items: SliderPerson[];
  isActive: boolean;
}

const SliderSection = ({ badgeTitle, items, isActive }: SliderSectionProps) => {
  // How many times the arrow has been clicked. The list is rotated by this
  // amount: [A, B, C] -> [B, C, A] -> [C, A, B] -> [A, B, C] ...
  const [offset, setOffset] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const leftSideRef = useRef<HTMLDivElement>(null);
  const smallBoxesRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const rightSideRef = useRef<HTMLDivElement>(null);

  // Rotated order: index 0 is the big image, the rest are thumbnails.
  const ordered = items.map((_, i) => items[(i + offset) % items.length]);
  const selectedPerson = ordered[0];
  // Next person sits right beside the big image (larger), the last one is furthest left (smallest).
  const thumbnails = ordered.slice(1).reverse();

  const handleNext = () => setOffset((o) => (o + 1) % items.length);

  // Initial Section Entrance Animation
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const titleWords = titleRef.current?.querySelectorAll(".word") ?? [];
      const rightItems = rightSideRef.current?.children ?? [];
      const smallBtns = smallBoxesRef.current?.children ?? [];

      gsap.set(headerBadgeRef.current, { opacity: 0 });
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });
      gsap.set(leftSideRef.current, { opacity: 1 });

      // All 3 image boxes start from bottom (y: 200, opacity: 0)
      if (smallBtns.length > 0) gsap.set(smallBtns, { y: 200, opacity: 0 });
      gsap.set(boxRef.current, { y: 200, opacity: 0 });
      if (imageRef.current) gsap.set(imageRef.current, { scale: 1.4 });
      gsap.set(rightItems, { y: 50, opacity: 0 });

      if (!isActive) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // 1. Badge & Title
      tl.to(headerBadgeRef.current, { opacity: 1, duration: 0.4 }).to(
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
      );

      // 2. Main big box (largest) comes from bottom to top first
      tl.to(
        boxRef.current,
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
        "-=0.3",
      );
      if (imageRef.current) {
        tl.to(
          imageRef.current,
          { scale: 1, duration: 0.6, ease: "power2.out" },
          "<",
        );
      }

      // 3. Small thumbnail boxes come next from largest to smallest (right to left)
      if (smallBtns.length > 0) {
        // Reverse array of small thumbnail elements so middle one (larger) animates first, then smallest
        const reversedBtns = Array.from(smallBtns).reverse();
        tl.to(
          reversedBtns,
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.09,
            ease: "power3.out",
          },
          "-=0.35",
        );
      }

      // 4. Right side text details
      tl.to(
        rightItems,
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: "power3.out" },
        "-=0.4",
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [isActive]);

  // Remember which person was last shown. Unlike a "first render" boolean flag,
  // this survives React Strict Mode's double-invoked effects.
  const prevOffsetRef = useRef(offset);

  // Content and Title swap animation — only when the order actually changes
  useEffect(() => {
    if (prevOffsetRef.current === offset) return; // mount / Strict Mode re-run → do nothing
    prevOffsetRef.current = offset;

    if (imageRef.current) {
      gsap.fromTo(
        imageRef.current,
        { scale: 1.15, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, ease: "power2.out" },
      );
    }

    if (smallBoxesRef.current) {
      gsap.fromTo(
        smallBoxesRef.current.children,
        { x: -20, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.3, stagger: 0.05, ease: "power2.out" },
      );
    }

    if (titleRef.current) {
      const words = titleRef.current.querySelectorAll(".word");
      gsap.fromTo(
        words,
        { y: 40, opacity: 0, scale: 1.2 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.35,
          stagger: 0.04,
          ease: "power3.out",
        },
      );
    }

    if (rightSideRef.current) {
      gsap.fromTo(
        rightSideRef.current.children,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.25, stagger: 0.05, ease: "power2.out" },
      );
    }
  }, [offset]);

  return (
    <SectionShell
      ref={sectionRef}
      titleKey={selectedPerson.name}
      badge={<span className="capitalize">{badgeTitle}</span>}
      title={selectedPerson.name}
      badgeRef={headerBadgeRef}
      titleRef={titleRef}
    >
      {/* Main Content Layout.
          < lg : big photo -> thumbnails -> text (stacked, section scrolls in Y)
          lg+  : thumbnails + big photo on the left, text on the right */}
      <div className="relative z-10 w-full flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12 px-6 md:px-12 lg:px-40 pb-12 md:pb-20 lg:pb-0 lg:h-[600px]">
        {/* Photo Cards Slider */}
        <div
          ref={leftSideRef}
          className="flex flex-col items-center lg:flex-row lg:items-end gap-4 lg:gap-6 w-full lg:w-auto flex-shrink-0"
        >
          {/* Secondary small boxes for the other persons (tiered sizes) */}
          <div
            ref={smallBoxesRef}
            className="order-2 lg:order-1 flex flex-row items-end justify-start gap-3 lg:gap-4 w-full max-w-[420px] md:max-w-[500px] lg:w-auto lg:max-w-none"
          >
            {thumbnails.map((person, rank) => {
              const isFurthestLeft = rank === 0;

              return (
                <div
                  key={person.name}
                  className={`w-[64px] h-[84px] ${
                    isFurthestLeft
                      ? "lg:w-[85px] lg:h-[110px]"
                      : "lg:w-[110px] lg:h-[140px]"
                  } rounded-2xl lg:rounded-3xl overflow-hidden shadow-sm bg-zinc-100 relative group flex-shrink-0`}
                >
                  {person.video ? (
                    <video
                      src={person.video}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover rounded-2xl lg:rounded-3xl"
                    />
                  ) : person.image ? (
                    <img
                      src={person.image}
                      alt={person.name}
                      className="w-full h-full object-cover rounded-2xl lg:rounded-3xl"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-100 p-2">
                      <UserRound
                        className={`w-6 h-6 ${
                          isFurthestLeft ? "lg:w-8 lg:h-8" : "lg:w-10 lg:h-10"
                        } text-zinc-400`}
                        strokeWidth={1.5}
                      />
                      <span
                        className={`${
                          isFurthestLeft ? "text-[10px]" : "text-[11px]"
                        } font-semibold text-zinc-700 text-center mt-1 line-clamp-1`}
                      >
                        {person.name.split(" ").slice(-1)[0]}
                      </span>
                      {person.sectionBadge && (
                        <span className="text-[9px] text-zinc-400 font-medium">
                          {person.sectionBadge}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Main selected big box */}
          <div
            ref={boxRef}
            className="order-1 lg:order-2 relative w-full max-w-[420px] md:max-w-[500px] aspect-[550/600] lg:aspect-auto lg:w-[550px] lg:max-w-none lg:h-[600px] lg:shrink-0 rounded-3xl overflow-hidden shadow-sm bg-zinc-100 flex items-center justify-center"
          >
            {selectedPerson.video ? (
              <video
                src={selectedPerson.video}
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover rounded-3xl"
              />
            ) : selectedPerson.image ? (
              <img
                ref={imageRef}
                src={selectedPerson.image}
                alt={selectedPerson.name}
                className="w-full h-full object-cover rounded-3xl"
              />
            ) : (
              <AvatarPlaceholder />
            )}

            {/* Next arrow — bottom right of the big image */}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Show next person"
              className="absolute bottom-5 right-5 w-12 h-12 rounded-full bg-white/90 backdrop-blur text-black shadow-md flex items-center justify-center cursor-pointer hover:bg-[#3B82F6] hover:text-white transition-colors duration-300"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Selected person details */}
        <div
          ref={rightSideRef}
          className="w-full lg:w-auto max-w-xl text-left flex flex-col gap-4"
        >
          {selectedPerson.sectionBadge && (
            <div className="flex items-center gap-2 text-[#3B82F6] font-medium text-sm md:text-base">
              <span className="w-2 h-2 rounded-full bg-[#3B82F6] inline-block" />
              <span>{selectedPerson.sectionBadge}</span>
            </div>
          )}

          {selectedPerson.paragraphs.map((p, i) => (
            <p
              key={i}
              className="text-zinc-600 text-sm md:text-[18px] leading-relaxed"
            >
              {p}
            </p>
          ))}
        </div>
      </div>
    </SectionShell>
  );
};

// ─── Main About page ───────────────────────────────────────────────────────────
const About = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [memberList, setMemberList] = useState<Member[]>(MEMBERS);
  const [executives, setExecutives] = useState<SliderPerson[]>(EXECUTIVES);
  const [managers, setManagers] = useState<SliderPerson[]>(MANAGERS);
  const [assistantManagers, setAssistantManagers] =
    useState<SliderPerson[]>(ASSISTANT_MANAGERS);
  const [supportStaffs, setSupportStaffs] =
    useState<SliderPerson[]>(SUPPORT_STAFFS);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isScrollingRef = useRef(false);

  useEffect(() => {
    apiRequest("/about")
      .then((res) => {
        if (res && res.members && res.members.length > 0) {
          const mapped: Member[] = res.members.map((m: any, idx: number) => ({
            badge: m.badge || (idx === 0 ? "Our founder & managing partner" : "Our partner"),
            name: m.name,
            image: m.image || (idx === 0 ? founderImg : null),
            video: m.video || null,
            sectionBadge: m.sectionBadge || "",
            paragraphs: m.paragraphs || [],
            imageLeft: m.imageLeft !== undefined ? m.imageLeft : idx === 0,
          }));
          setMemberList(mapped);
        }
        if (res?.executives?.length > 0) setExecutives(res.executives);
        if (res?.managers?.length > 0) setManagers(res.managers);
        if (res?.assistantManagers?.length > 0) {
          setAssistantManagers(res.assistantManagers);
        }
        if (res?.supportStaffs?.length > 0) setSupportStaffs(res.supportStaffs);
      })
      .catch(() => {});
  }, []);

  const sliderSections = [
    { badgeTitle: "Our executives", items: executives },
    { badgeTitle: "Our managers", items: managers },
    { badgeTitle: "Our assistant managers", items: assistantManagers },
    { badgeTitle: "Our support staffs", items: supportStaffs },
  ];

  const totalSections = memberList.length + sliderSections.length;

  const transitionToSection = (newIndex: number) => {
    if (
      isScrollingRef.current ||
      newIndex === activeIndex ||
      newIndex < 0 ||
      newIndex >= totalSections
    )
      return;
    isScrollingRef.current = true;
    setActiveIndex(newIndex);

    // We animate all section containers:
    // Sections before/at newIndex get y: "-100%" (or -100% for all sections up to newIndex - 1, and newIndex gets -100%)
    // Sections after newIndex get y: "0%"
    sectionRefs.current.forEach((ref, idx) => {
      if (!ref) return;
      if (idx === 0) return; // Section 0 is base fixed layer at top-0

      const targetY = idx <= newIndex ? "-100%" : "0%";
      gsap.to(ref, {
        y: targetY,
        duration: 1.0,
        ease: "power3.inOut",
        onComplete: () => {
          if (idx === newIndex || (newIndex === 0 && idx === 1)) {
            isScrollingRef.current = false;
          }
        },
      });
    });
  };

  useEffect(() => {
    let touchStartY = 0;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (isScrollingRef.current) return;
      if (e.deltaY > 15) transitionToSection(activeIndex + 1);
      else if (e.deltaY < -15) transitionToSection(activeIndex - 1);
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (isScrollingRef.current) return;
      const diff = touchStartY - e.changedTouches[0].clientY;
      if (diff > 50) transitionToSection(activeIndex + 1);
      else if (diff < -50) transitionToSection(activeIndex - 1);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [activeIndex, totalSections]);

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-[#FEFEFE]">
      <Navbar />

      <ScrollDots
        total={totalSections}
        active={activeIndex}
        onDotClick={transitionToSection}
      />

      <div className="relative w-full h-full">
        {memberList.map((member, i) => (
          <div
            key={`member-${i}`}
            ref={(el) => {
              sectionRefs.current[i] = el;
            }}
            className={
              i === 0
                ? "absolute inset-0 z-10 w-full h-full overflow-hidden bg-[#FEFEFE]"
                : "absolute top-full left-0 w-full h-full overflow-hidden bg-[#FEFEFE]"
            }
            style={
              i === 0
                ? undefined
                : {
                    zIndex: 10 + i * 10,
                    transform: "translate3d(0px, 0px, 0px)",
                  }
            }
          >
            <MemberSection member={member} isActive={activeIndex === i} />
          </div>
        ))}

        {sliderSections.map((section, j) => {
          const i = memberList.length + j;
          return (
            <div
              key={`slider-${j}`}
              ref={(el) => {
                sectionRefs.current[i] = el;
              }}
              className="absolute top-full left-0 w-full h-full overflow-hidden bg-[#FEFEFE]"
              style={{
                zIndex: 10 + i * 10,
                transform: "translate3d(0px, 0px, 0px)",
              }}
            >
              <SliderSection
                badgeTitle={section.badgeTitle}
                items={section.items}
                isActive={activeIndex === i}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default About;