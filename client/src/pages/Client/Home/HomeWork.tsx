import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { ArrowRight } from "lucide-react";
import WorkModal, {
  type WorkItem,
  getVideoThumbnail,
} from "../../../components/WorkModal";
import SectionHeader from "../../../components/SectionHeader";
import { apiRequest } from "../../../utils/api";
import { HOME_ITEM_ANIMATION_DELAY } from "./animationTiming";

interface WorkProps {
  active?: boolean;
  bullet?: string;
  title?: string;
  subtitle?: string;
  limit?: number;
  showSeeMore?: boolean;
  onAnimationStart?: () => void;
  onAnimationEnd?: () => void;
}

type CardMediaItem = { type: "video" | "image"; src: string };

const CardMedia = ({
  item,
  alt,
}: {
  item: CardMediaItem | undefined;
  alt: string;
}) => {
  if (!item) return <div className="bg-zinc-50 w-full h-full" />;

  if (item.type === "video") {
    const thumb = getVideoThumbnail(item.src);
    return (
      <>
        {thumb ? (
          <img
            src={thumb}
            alt="Video thumbnail"
            className="w-full h-full object-cover"
          />
        ) : (
          <video
            src={item.src}
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
          />
        )}
        <span className="absolute inset-0 bg-black/25 flex items-center justify-center">
          <span className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow-md">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-5 h-5 text-black ml-0.5"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </span>
      </>
    );
  }

  return (
    <img src={item.src} alt={alt} className="w-full h-full object-cover" />
  );
};

export const workData: WorkItem[] = [
  {
    id: 1,
    company: "Apex Holdings Ltd.",
    service: "Income Tax Advisory & Filing",
    images: [
      "https:/picsum.photos/seed/work1_1/600/400",
      "https:/picsum.photos/seed/work1_2/600/400",
      "https:/picsum.photos/seed/work1_3/600/400",
      "https:/picsum.photos/seed/work1_4/600/400",
      "https:/picsum.photos/seed/work1_5/600/400",
    ],
  },
  {
    id: 2,
    company: "Grameen Telecom",
    service: "Corporate Audit & VAT Compliance",
    images: [
      "https:/picsum.photos/seed/work2_1/600/400",
      "https:/picsum.photos/seed/work2_2/600/400",
      "https:/picsum.photos/seed/work2_3/600/400",
      "https:/picsum.photos/seed/work2_4/600/400",
    ],
  },
  {
    id: 3,
    company: "Beximco Pharma",
    service: "Financial Restructuring & Advisory",
    images: [
      "https:/picsum.photos/seed/work3_1/600/400",
      "https:/picsum.photos/seed/work3_2/600/400",
      "https:/picsum.photos/seed/work3_3/600/400",
    ],
  },
  {
    id: 4,
    company: "Square Group",
    service: "Tax Assessment & Appellate Representation",
    images: [
      "https:/picsum.photos/seed/work4_1/600/400",
      "https:/picsum.photos/seed/work4_2/600/400",
      "https:/picsum.photos/seed/work4_3/600/400",
      "https:/picsum.photos/seed/work4_4/600/400",
      "https:/picsum.photos/seed/work4_5/600/400",
      "https:/picsum.photos/seed/work4_6/600/400",
    ],
  },
  {
    id: 5,
    company: "Brac Bank",
    service: "Regulatory Compliance & Risk Assessment",
    images: [
      "https:/picsum.photos/seed/work5_1/600/400",
      "https:/picsum.photos/seed/work5_2/600/400",
      "https:/picsum.photos/seed/work5_3/600/400",
      "https:/picsum.photos/seed/work5_4/600/400",
    ],
  },
  {
    id: 6,
    company: "Walton Hi-Tech",
    service: "Transfer Pricing & Legal Consultancy",
    images: [
      "https:/picsum.photos/seed/work6_1/600/400",
      "https:/picsum.photos/seed/work6_2/600/400",
      "https:/picsum.photos/seed/work6_3/600/400",
      "https:/picsum.photos/seed/work6_4/600/400",
      "https:/picsum.photos/seed/work6_5/600/400",
    ],
  },
  {
    id: 7,
    company: "City Group",
    service: "Corporate Tax Return & Advisory",
    images: [
      "https:/picsum.photos/seed/work7_1/600/400",
      "https:/picsum.photos/seed/work7_2/600/400",
      "https:/picsum.photos/seed/work7_3/600/400",
    ],
  },
  {
    id: 8,
    company: "United Group",
    service: "Asset Valuation & Tax Planning",
    images: [
      "https:/picsum.photos/seed/work8_1/600/400",
      "https:/picsum.photos/seed/work8_2/600/400",
      "https:/picsum.photos/seed/work8_3/600/400",
      "https:/picsum.photos/seed/work8_4/600/400",
      "https:/picsum.photos/seed/work8_5/600/400",
    ],
  },
  {
    id: 9,
    company: "PRAN-RFL Group",
    service: "VAT Audit & Compliance",
    images: [
      "https:/picsum.photos/seed/work9_1/600/400",
      "https:/picsum.photos/seed/work9_2/600/400",
      "https:/picsum.photos/seed/work9_3/600/400",
      "https:/picsum.photos/seed/work9_4/600/400",
    ],
  },
  {
    id: 10,
    company: "Meghna Group of Industries",
    service: "Corporate Tax & Strategic Planning",
    images: [
      "https:/picsum.photos/seed/work10_1/600/400",
      "https:/picsum.photos/seed/work10_2/600/400",
      "https:/picsum.photos/seed/work10_3/600/400",
      "https:/picsum.photos/seed/work10_4/600/400",
      "https:/picsum.photos/seed/work10_5/600/400",
    ],
  },
  {
    id: 11,
    company: "BRAC",
    service: "Financial Due Diligence & Advisory",
    images: [
      "https:/picsum.photos/seed/work11_1/600/400",
      "https:/picsum.photos/seed/work11_2/600/400",
      "https:/picsum.photos/seed/work11_3/600/400",
    ],
  },
  {
    id: 12,
    company: "Bashundhara Group",
    service: "Income Tax & Regulatory Compliance",
    images: [
      "https:/picsum.photos/seed/work12_1/600/400",
      "https:/picsum.photos/seed/work12_2/600/400",
      "https:/picsum.photos/seed/work12_3/600/400",
      "https:/picsum.photos/seed/work12_4/600/400",
    ],
  },
  {
    id: 13,
    company: "Akij Group",
    service: "Transfer Pricing Documentation & Advisory",
    images: [
      "https:/picsum.photos/seed/work13_1/600/400",
      "https:/picsum.photos/seed/work13_2/600/400",
      "https:/picsum.photos/seed/work13_3/600/400",
      "https:/picsum.photos/seed/work13_4/600/400",
      "https:/picsum.photos/seed/work13_5/600/400",
    ],
  },
];

const HomeWork = ({
  active = false,
  bullet = "Excellence in practice",
  title = "Our Work Showcase",
  subtitle = "Top 8 highlights",
  limit = 8,
  showSeeMore = true,
  onAnimationStart,
  onAnimationEnd,
}: WorkProps) => {
  const navigate = useNavigate();
  const section1Ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const hasBeenActiveRef = useRef(false);

  // Modal State
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const [items, setItems] = useState<WorkItem[]>(workData);
  const [fetchDone, setFetchDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiRequest("/works")
      .then((data: any[]) => {
        if (cancelled) return;
        if (data && data.length > 0) {
          const mapped: WorkItem[] = data.map((item, index) => ({
            id: item._id || index + 1,
            company: item.company,
            service: item.service,
            images:
              item.images && item.images.length > 0
                ? item.images
                : ["https:/picsum.photos/seed/default/600/400"],
            video: item.video || "",
          }));
          setItems(mapped);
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

  useLayoutEffect(() => {
    if (active) hasBeenActiveRef.current = true;
    if (!active && hasBeenActiveRef.current) return;

    const ctx = gsap.context(() => {
      const titleWords = titleRef.current?.querySelectorAll("h1 .word") ?? [];

      // Initial state matching About header animations
      gsap.set(headerBadgeRef.current, { opacity: 0 });
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });
      gsap.set(subtitleRef.current, { y: 60, opacity: 0 });

      // Cards staggered reveal initial state
      const cardElements = gridRef.current
        ? Array.from(gridRef.current.children)
        : [];
      gsap.set(cardElements, { y: 60, opacity: 0 });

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

      // 1. blue badge fade in
      tl.to(headerBadgeRef.current, { opacity: 1, duration: 0.4 })
        // 2. Title word by word entrance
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
        // 3. Subtitle entrance
        .to(subtitleRef.current, { y: 0, opacity: 1, duration: 0.55 }, "-=0.4")
        // 4. Cards staggered entrance from bottom to top starting at the same time as subtitle
        .to(
          cardElements,
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: "power3.out",
          },
          "-=0.4",
        );
    }, section1Ref);

    return () => ctx.revert();
  }, [active, fetchDone, items]);

  const closeModal = () => {
    setSelectedWork(null);
  };

  return (
    <div
      id="work-scroll"
      className="relative w-full min-h-screen bg-[#FEFEFE] pb-20"
      style={{ paddingTop: "calc(var(--navbar-h) + var(--bullet-gap))" }}
    >
      <section ref={section1Ref} className="container">
        {/* Header - Matching About.tsx design & structure */}
        <SectionHeader
          animate={false}
          bullet={bullet}
          title={title}
          subtitle={subtitle}
          badgeRef={headerBadgeRef}
          titleRef={titleRef}
          subtitleRef={subtitleRef}
          className="pb-12 md:pb-16"
        />

        {/* Cards grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {items.slice(0, limit).map((work) => {
            const media: CardMediaItem[] = [
              ...(work.video ? [{ type: "video" as const, src: work.video }] : []),
              ...work.images.map((src) => ({ type: "image" as const, src })),
            ];
            const extraCount = media.length - 3;
            return (
              <div
                key={work.id}
                onClick={() => setSelectedWork(work)}
                className="bg-[#F8F9FA] border border-zinc-200/80 rounded-3xl p-6 flex flex-col justify-between cursor-pointer"
              >
                {/* Header: Company & Service */}
                <div className="text-center mb-6">
                  <h3 className="text-xl md:text-2xl font-bold text-black tracking-tight mb-2">
                    {work.company}
                  </h3>
                  <p className="text-zinc-500 text-xs md:text-sm leading-snug px-2">
                    {work.service}
                  </p>
                </div>

                {/* Divider Line */}
                <div className="w-full border-t border-zinc-200 mb-6"></div>

                {/* White Box for Media (2x2 Grid with divider lines) */}
                <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden grid grid-cols-2 grid-rows-2 divide-x divide-y divide-zinc-200 aspect-square">
                  {/* Media 1-3: video thumbnail first (if any), then images */}
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="relative overflow-hidden">
                      <CardMedia
                        item={media[i]}
                        alt={`${work.company} ${i + 1}`}
                      />
                    </div>
                  ))}

                  {/* Media 4 // More Media Button */}
                  <div className="relative overflow-hidden bg-zinc-50 flex items-center justify-center">
                    {extraCount > 0 ? (
                      <div className="w-full h-full bg-zinc-900/5 flex flex-col items-center justify-center p-2 text-center">
                        <span className="text-base font-bold text-black">
                          {extraCount}+ see all
                        </span>
                      </div>
                    ) : (
                      <CardMedia
                        item={media[3]}
                        alt={`${work.company} 4`}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* See All Button */}
        {showSeeMore && (
          <button
            onClick={() => navigate("/work")}
            className="group mt-16 mx-auto flex items-center gap-2 text-black cursor-pointer"
          >
            <span className="text-base md:text-lg font-semibold">See All</span>
            <ArrowRight className="w-5 h-5 text-zinc-500 transition-all duration-300 group-hover:translate-x-1.5 group-hover:text-black" />
          </button>
        )}
      </section>

      {/* Work Popup Modal */}
      <WorkModal work={selectedWork} initialIndex={0} onClose={closeModal} />
    </div>
  );
};

export default HomeWork;
