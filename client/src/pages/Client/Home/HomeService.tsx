import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import SectionHeader from "../../../components/SectionHeader";
import { apiRequest } from "../../../utils/api";
import { HOME_ITEM_ANIMATION_DELAY } from "./animationTiming";

interface HomeServiceProps {
  active?: boolean;
  onGoToPreviousPage?: () => void;
  onGoToNextPage?: () => void;
  onAnimationStart?: () => void;
  onAnimationEnd?: () => void;
}

interface ServiceSection {
  id: number;
  optionLabel: string;
  badgeTitle: string;
  services: string[];
  executives?: string[];
}

const servicesData: ServiceSection[] = [
  {
    id: 1,
    optionLabel: "Local, Multinational & Joint Venture Company Services",
    badgeTitle: "Local, Multinational & Joint Venture Company Services",
    services: [
      "Secretarial Works (RJSC)",
      "Trade License",
      "Chamber of Commerce Membership",
      "IRC & ERC registration & renewal",
      "VAT registration (Local & Import)",
      "Trade Mark, Patents registration",
      "BOI registration/Enlistment",
      "Corporate Tax Service",
      "Corporate VAT service",
      "Tax exemption from NBR",
      "Company’s Accounting service",
      "Company’s Quarterly accounts service",
      "Tax Holyday permission from NBR",
      "Bonded warehouse License",
      "Labor Court permission approval/renewal",
      "BSTI Registration",
      "Legal Service of Court",
      "Provident Fund approval from NBR",
      "Gratuity Fund approval from NBR",
      "Pension Fund approval from NBR",
      "Workers PP Fund approval from NBR",
    ],
  },
  {
    id: 2,
    optionLabel: "Liaison & Branch Office (Local & Foreign) Services",
    badgeTitle: "Liaison & Branch Office (Local & Foreign) Services",
    services: [
      "Liaison/Branch Office BOI Permission",
      "18B permission from Bangladesh Bank",
      "Annual Permission renewal",
      "Quarterly accounts service",
      "Corporate Tax Service",
      "Corporate VAT service",
      "Company’s other legal matters",
    ],
    executives: [
      "Mr. Wahab Hossain Chowdhury",
      "Advocate Md. Shahidul Islam Chowdhury",
      "Md. Moniruzzaman, FCA.",
      "Md. Humayun Kabir FCA.",
      "Nur-E-Alam Siddique ACA.",
      "Sk. Al Mamun Hossain",
      "Md. Shamim Hossain",
      "Md. Juwel Akram Ripon",
      "Sumon Sarker",
      "Md. Bayazid",
      "Md. Zulfikar Hossain",
      "Md. Imran Hossain",
    ],
  },
  {
    id: 3,
    optionLabel: "Individual (Local & Foreign National) Services",
    badgeTitle: "Individual (Local & Foreign National) Services",
    services: [
      "“E” Visa recommendation",
      "Work permit",
      "Multiple Visa permission/Renewal",
      "Security clearance of foreign nation",
      "Salary Tax computation",
      "Employee’s Tax assessment",
      "Other legal matters",
    ],
  },
  {
    id: 4,
    optionLabel: "Sole Proprietorship & Partnership Services",
    badgeTitle: "Sole Proprietorship & Partnership Services",
    services: [
      "Partnership deed",
      "Partnership registration",
      "Trade License",
      "Chamber of Commerce Membership",
      "IRC & ERC registration",
      "VAT registration (Local & Import)",
      "Trade Mark, Patents registration",
      "BOI registration/Enlistment",
      "Tax & VAT Service",
      "Tax exemption from NBR",
      "Other legal matters",
    ],
  },
];

// Parts inside a box that animate in
const INNER = ".box-word, [data-services-heading], .service-card";

const HomeService = ({
  active = false,
  onAnimationStart,
  onAnimationEnd,
}: HomeServiceProps) => {
  const section1Ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const stepperContainerRef = useRef<HTMLDivElement>(null);
  const stepperItemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const boxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hasBeenActiveRef = useRef(false);

  const [selectedSectionId, setSelectedSectionId] = useState<number>(1);
  const [sections, setSections] = useState<ServiceSection[]>(servicesData);
  const selectedSectionIdRef = useRef<number>(1);
  const sectionsRef = useRef<ServiceSection[]>(servicesData);

  useEffect(() => {
    sectionsRef.current = sections;
  }, [sections]);

  useEffect(() => {
    apiRequest("/services")
      .then((data: any[]) => {
        if (data && data.length > 0) {
          const mapped: ServiceSection[] = data.map((item, idx) => ({
            id: idx + 1,
            optionLabel: item.title,
            badgeTitle: item.badge || item.title,
            services: item.services || [],
            executives: item.executives,
          }));
          setSections(mapped);
          sectionsRef.current = mapped;
          setSelectedSectionId((prevId) => {
            const exists = mapped.some((s) => s.id === prevId);
            const validId = exists ? prevId : (mapped[0]?.id ?? 1);
            selectedSectionIdRef.current = validId;
            return validId;
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    selectedSectionIdRef.current = selectedSectionId;
  }, [selectedSectionId]);

  const isAnimatingRef = useRef<boolean>(false);
  // Safety-net timer: releases the animation lock if a timeline never finishes
  const unlockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearUnlockTimeout = () => {
    if (unlockTimeoutRef.current) {
      clearTimeout(unlockTimeoutRef.current);
      unlockTimeoutRef.current = null;
    }
  };

  const releaseAnimationLock = () => {
    isAnimatingRef.current = false;
    clearUnlockTimeout();
  };

  // Switch section: the whole box slides out and the new one slides in
  const handleSectionSelect = (newId: number) => {
    const currentId = selectedSectionIdRef.current;
    if (newId === currentId || isAnimatingRef.current) return;

    const currentSections = sectionsRef.current;
    const currentIdx = currentSections.findIndex((s) => s.id === currentId);
    const newIdx = currentSections.findIndex((s) => s.id === newId);
    const isNext = newId > currentId;

    setSelectedSectionId(newId);
    isAnimatingRef.current = true;

    const currentBox = boxRefs.current[currentIdx];
    const newBox = boxRefs.current[newIdx];

    if (!currentBox || !newBox) {
      releaseAnimationLock();
      return;
    }

    gsap.killTweensOf([
      currentBox,
      newBox,
      ...currentBox.querySelectorAll(INNER),
      ...newBox.querySelectorAll(INNER),
    ]);

    newBox.scrollTop = 0;
    gsap.set(newBox, {
      y: isNext ? 120 : -120,
      opacity: 0,
      zIndex: 10,
      display: "block",
    });
    gsap.set(currentBox, { zIndex: 5 });

    const words = newBox.querySelectorAll(".box-word");
    const count = newBox.querySelector("[data-services-heading]");
    const rows = newBox.querySelectorAll(".service-card");

    gsap.set(words, { y: 20, opacity: 0 });
    gsap.set(count, { y: 30, opacity: 0 });
    gsap.set(rows, { y: 30, opacity: 0 });

    const finish = () => {
      gsap.set(currentBox, { display: "none" });
      releaseAnimationLock();
    };

    const tl = gsap.timeline({ onComplete: finish, onInterrupt: finish });

    tl.to(
      currentBox,
      {
        y: isNext ? -120 : 120,
        opacity: 0,
        duration: 0.175,
        ease: "power2.inOut",
        overwrite: "auto",
      },
      0,
    )
      .to(
        newBox,
        {
          y: 0,
          opacity: 1,
          duration: 0.225,
          ease: "power3.out",
          overwrite: "auto",
        },
        0.025,
      )
      .to(
        words,
        { y: 0, opacity: 1, duration: 0.15, stagger: 0.02 },
        "-=0.125",
      )
      .to(count, { y: 0, opacity: 1, duration: 0.15 }, "-=0.075")
      .to(
        rows,
        { y: 0, opacity: 1, duration: 0.2, stagger: 0.025 },
        "-=0.075",
      );

    clearUnlockTimeout();
    unlockTimeoutRef.current = setTimeout(
      () => {
        if (isAnimatingRef.current) finish();
      },
      tl.duration() * 1000 + 400,
    );
  };

  useEffect(() => {
    return () => clearUnlockTimeout();
  }, []);

  // Entrance animation
  useLayoutEffect(() => {
    if (active) hasBeenActiveRef.current = true;
    if (!active && hasBeenActiveRef.current) return;

    const found = sectionsRef.current.findIndex(
      (s) => s.id === selectedSectionIdRef.current,
    );
    const activeIdx = found >= 0 ? found : 0;

    const ctx = gsap.context(() => {
      const titleWords = titleRef.current?.querySelectorAll("h1 .word") ?? [];
      const buttons = stepperItemsRef.current.filter(Boolean);
      const activeBox = boxRefs.current[activeIdx];
      const words = activeBox?.querySelectorAll(".box-word") ?? [];
      const count =
        activeBox?.querySelector("[data-services-heading]") ?? null;
      const rows = activeBox?.querySelectorAll(".service-card") ?? [];

      gsap.set(headerBadgeRef.current, { opacity: 0 });
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });
      gsap.set(buttons, { opacity: 0, y: 30 });

      boxRefs.current.forEach((box, idx) => {
        if (!box) return;
        if (idx === activeIdx) {
          gsap.set(box, { y: 120, opacity: 0, display: "block", zIndex: 10 });
          gsap.set(words, { y: 20, opacity: 0 });
          gsap.set(count, { y: 30, opacity: 0 });
          gsap.set(rows, { y: 30, opacity: 0 });
        } else {
          gsap.set(box, { opacity: 0, display: "none", zIndex: 1 });
        }
      });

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
        .to(
          buttons,
          { y: 0, opacity: 1, duration: 0.3, stagger: 0.06 },
          "-=0.3",
        )
        .to(activeBox, { y: 0, opacity: 1, duration: 0.3 }, "-=0.2")
        .to(
          words,
          { y: 0, opacity: 1, duration: 0.175, stagger: 0.025 },
          "-=0.2",
        )
        .to(count, { y: 0, opacity: 1, duration: 0.175 }, "-=0.1")
        .to(
          rows,
          { y: 0, opacity: 1, duration: 0.225, stagger: 0.025 },
          "-=0.1",
        );
    }, section1Ref);

    return () => ctx.revert();
  }, [active, sections]);

  return (
    <div
      id="service-scroll"
      className="svc-root relative w-full h-dvh overflow-hidden bg-[#FEFEFE] pb-4 sm:pb-6 lg:pb-8 flex flex-col"
      style={{ paddingTop: "calc(var(--navbar-h) + var(--bullet-gap))" }}
    >
      <style>{`
        @media (min-width: 1024px) and (max-height: 820px) {
          .svc-root { padding-bottom: 16px !important; }
          .svc-header { padding-bottom: 20px !important; }
          .svc-badge { margin-bottom: 4px !important; font-size: 14px !important; }
          .svc-title { font-size: 38px !important; }
          .svc-opt-text { font-size: 17px !important; }
          .svc-box { padding: 22px 28px !important; }
          .svc-box-title { font-size: 22px !important; }
          .svc-card { padding-top: 7px !important; padding-bottom: 7px !important; font-size: 13.5px !important; }
        }
        @media (min-width: 1024px) and (max-height: 700px) {
          .svc-header { padding-bottom: 12px !important; }
          .svc-title { font-size: 30px !important; }
          .svc-opt-text { font-size: 15px !important; }
          .svc-box { padding: 16px 20px !important; }
          .svc-box-title { font-size: 18px !important; }
          .svc-card { padding-top: 5px !important; padding-bottom: 5px !important; font-size: 12.5px !important; }
        }
      `}</style>

      <section ref={section1Ref} className="container flex flex-col h-full">
        <SectionHeader
          animate={false}
          bullet="Service Overview"
          title="Services We Provide"
          badgeRef={headerBadgeRef}
          titleRef={titleRef}
          className="svc-header pb-4 sm:pb-6 md:pb-8 lg:pb-12 shrink-0"
        />

        <div className="flex flex-col lg:flex-row gap-4 md:gap-6 lg:gap-10 w-full flex-1 min-h-0">
          {/* < lg : 2 x 2 grid. lg+ : large ruled list */}
          <div
            ref={stepperContainerRef}
            className="w-full lg:w-[36%] xl:w-[32%] shrink-0 grid grid-cols-2 gap-x-3 gap-y-2 lg:flex lg:flex-col lg:gap-0 lg:overflow-y-auto scrollbar-none"
          >
            {sections.map((item, index) => {
              const isSelected = item.id === selectedSectionId;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  ref={(el) => {
                    stepperItemsRef.current[index] = el;
                  }}
                  onClick={() => handleSectionSelect(item.id)}
                  className={`flex min-w-0 items-center justify-between gap-4 text-left py-2 lg:py-4 shrink-0 border-b cursor-pointer transition-colors duration-300 ${
                    isSelected
                      ? "border-[#3B82F6] text-[#0B1F3A]"
                      : "border-zinc-200 text-zinc-400 hover:text-[#0B1F3A]"
                  }`}
                >
                  <span className="svc-opt-text w-full max-w-[450px] text-xs sm:text-base lg:text-xl font-semibold leading-tight tracking-tight break-words">
                    {item.optionLabel.replace(/\//g, "/\u200b")}
                  </span>
                  <span
                    className={`hidden lg:block h-[3px] shrink-0 bg-[#3B82F6] transition-all duration-300 ${
                      isSelected ? "w-12" : "w-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div
            data-service-box-container
            className="relative w-full flex-1 min-w-0 min-h-0 cursor-default"
          >
            {sections.map((section, idx) => (
              <div
                key={section.id}
                ref={(el) => {
                  boxRefs.current[idx] = el;
                }}
                data-service-box
                className="svc-box absolute inset-0 h-full overflow-y-auto rounded-3xl bg-[#F6F7F7] p-4 sm:p-6 md:p-8 xl:p-10 text-[#0B1F3A]"
              >
                <div className="flex items-end justify-between gap-6 pb-4">
                  <h2 className="svc-box-title flex flex-wrap gap-x-2 text-lg sm:text-xl md:text-3xl font-light leading-tight">
                    {section.badgeTitle.split(" ").map((word, i) => (
                      <span key={i} className="inline-block">
                        <span className="box-word inline-block will-change-transform">
                          {word}
                        </span>
                      </span>
                    ))}
                  </h2>
                  <p
                    data-services-heading
                    className="shrink-0 text-4xl md:text-6xl font-light leading-none tabular-nums text-[#3B82F6]"
                    aria-label={`${section.services.length} services`}
                  >
                    {section.services.length}
                  </p>
                </div>

                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                  {section.services.map((service, index) => (
                    <li
                      key={index}
                      className="service-card svc-card border-b border-zinc-200 py-2.5 lg:py-3 text-sm md:text-base font-medium"
                    >
                      {service}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomeService;