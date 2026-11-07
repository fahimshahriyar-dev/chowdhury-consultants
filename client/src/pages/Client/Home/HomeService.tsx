import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Building2, Building, UserCheck, Briefcase } from "lucide-react";
import SectionHeader from "../../../components/SectionHeader";
import { apiRequest } from "../../../utils/api";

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
  icon: React.ReactNode;
  services: string[];
  executives?: string[];
}

const servicesData: ServiceSection[] = [
  {
    id: 1,
    optionLabel: "Local, Multinational & Joint Venture Company Services",
    badgeTitle: "Local, Multinational & Joint Venture Company Services",
    icon: <Building2 className="w-6 h-6 text-[#3B82F6]" />,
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
    icon: <Building className="w-6 h-6 text-[#3B82F6]" />,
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
    icon: <UserCheck className="w-6 h-6 text-[#3B82F6]" />,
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
    icon: <Briefcase className="w-6 h-6 text-[#3B82F6]" />,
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

const HomeService = ({
  active = false,
  onGoToPreviousPage,
  onGoToNextPage,
  onAnimationStart,
  onAnimationEnd,
}: HomeServiceProps) => {
  const section1Ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const stepperContainerRef = useRef<HTMLDivElement>(null);
  const stepperItemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const boxRefs = useRef<(HTMLDivElement | null)[]>([]);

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
          const icons = [
            <Building2 className="w-6 h-6 text-[#3B82F6]" />,
            <Building className="w-6 h-6 text-[#3B82F6]" />,
            <UserCheck className="w-6 h-6 text-[#3B82F6]" />,
            <Briefcase className="w-6 h-6 text-[#3B82F6]" />,
          ];
          const mapped: ServiceSection[] = data.map((item, idx) => ({
            id: idx + 1,
            optionLabel: item.title,
            badgeTitle: item.badge || item.title,
            icon: icons[idx % icons.length],
            services: item.services || [],
            executives: item.executives,
          }));
          setSections(mapped);
          sectionsRef.current = mapped;
          setSelectedSectionId((prevId) => {
            const exists = mapped.some((s) => s.id === prevId);
            const validId = exists ? prevId : mapped[0]?.id ?? 1;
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
  // Safety-net timer: force-releases the animation lock if a timeline
  // somehow never fires onComplete/onInterrupt, so the UI can never get stuck.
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

  // Custom Cursor State when hovering service box
  const [isHoveringBox, setIsHoveringBox] = useState<boolean>(false);
  const [cursorDir, setCursorDir] = useState<"up" | "down">("down");
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  // The custom arrow cursor only makes sense with a real mouse. On touch
  // screens (phones // tablets) a tap would leave the arrow stuck on screen.
  const canHover = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Switch section with full box sliding (background + content together)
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

    // Kill any leftover tweens on these boxes/children from a previous,
    // possibly-interrupted transition so nothing conflicts or gets stuck
    // mid-animation.
    gsap.killTweensOf([
      currentBox,
      newBox,
      ...currentBox.querySelectorAll(
        ".box-word, [data-services-heading], .service-card",
      ),
      ...newBox.querySelectorAll(
        ".box-word, [data-services-heading], .service-card",
      ),
    ]);

    // Directional offsets for FULL BOX:
    // Going NEXT (1 -> 2): Current box slides UP and fades out. New box comes from BOTTOM and slides UP.
    // Going PREV (2 -> 1): Current box slides DOWN and fades out. New box comes from TOP and slides DOWN.
    const exitY = isNext ? -120 : 120;
    const enterY = isNext ? 120 : -120;

    // Reset incoming box state before sliding in
    newBox.scrollTop = 0;
    gsap.set(newBox, { y: enterY, opacity: 0, zIndex: 10, display: "block" });
    gsap.set(currentBox, { zIndex: 5 });

    const newTitleWords = newBox.querySelectorAll(".box-word");
    const newOfferedHeading = newBox.querySelector("[data-services-heading]");
    const newServiceCards = newBox.querySelectorAll(".service-card");
    const newRows = Math.ceil((currentSections[newIdx]?.services.length ?? 1) / 2);

    if (newTitleWords.length > 0)
      gsap.set(newTitleWords, { y: 20, opacity: 0 });
    if (newOfferedHeading) gsap.set(newOfferedHeading, { y: 30, opacity: 0 });
    if (newServiceCards.length > 0)
      gsap.set(newServiceCards, { y: 30, opacity: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(currentBox, { display: "none" });
        releaseAnimationLock();
      },
      // If the timeline is killed/overwritten before it finishes, still
      // release the lock so the UI never becomes unresponsive.
      onInterrupt: () => {
        gsap.set(currentBox, { display: "none" });
        releaseAnimationLock();
      },
    });

    // 1. Current full box slides out & fades out
    tl.to(
      currentBox,
      {
        y: exitY,
        opacity: 0,
        duration: 0.35,
        ease: "power2.inOut",
        overwrite: "auto",
      },
      0,
    )
      // 2. New full box slides in & fades in
      .to(
        newBox,
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto",
        },
        0.05,
      )
      // 3. Reveal inner title words word-by-word
      .to(
        newTitleWords,
        {
          y: 0,
          opacity: 1,
          duration: 0.3,
          stagger: 0.04,
          ease: "power3.out",
        },
        "-=0.25",
      )
      // 4. "Services Offered" heading rises first
      .to(
        newOfferedHeading,
        {
          y: 0,
          opacity: 1,
          duration: 0.3,
          ease: "power3.out",
        },
        "-=0.15",
      )
      // 5. Service cards rise row by row
      .to(
        newServiceCards,
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          ease: "power3.out",
          stagger: { each: 0.05, grid: [newRows, 2], axis: "y", from: "start" },
        },
        "-=0.15",
      );

    // Belt-and-suspenders: if for any reason the timeline's own callbacks
    // never fire, force-unlock shortly after it should have finished.
    clearUnlockTimeout();
    unlockTimeoutRef.current = setTimeout(
      () => {
        if (isAnimatingRef.current) {
          gsap.set(currentBox, { display: "none" });
          releaseAnimationLock();
        }
      },
      tl.duration() * 1000 + 400,
    );
  };

  // Release any pending safety timer on unmount
  useEffect(() => {
    return () => clearUnlockTimeout();
  }, []);

  // Wheel navigation on the service box: scroll between options at boundaries,
  // and hand off to the previous/next page at the very first/last option.
  useEffect(() => {
    const rightContainer = document.querySelector(
      "[data-service-box-container]",
    ) as HTMLElement | null;
    if (!rightContainer) return;

    const handleBoxWheel = (e: WheelEvent) => {
      if (isAnimatingRef.current) return;

      const currentSections = sectionsRef.current;
      const currentId = selectedSectionIdRef.current;
      const currentIdx = currentSections.findIndex((s) => s.id === currentId);
      const activeBox = boxRefs.current[currentIdx];
      if (!activeBox) return;

      const isFirst = currentIdx <= 0;
      const isLast = currentIdx >= currentSections.length - 1;
      const atTop = activeBox.scrollTop <= 1;
      const atBottom =
        activeBox.scrollHeight - activeBox.scrollTop - activeBox.clientHeight <=
        1;

      const scrollingDown = e.deltaY > 15;
      const scrollingUp = e.deltaY < -15;

      if (scrollingDown && atBottom) {
        e.preventDefault();
        if (isLast) {
          // Last option, scrolled to its bottom → go to the next page
          onGoToNextPage?.();
        } else {
          // Go to next option
          handleSectionSelect(currentSections[currentIdx + 1].id);
        }
      } else if (scrollingUp && atTop) {
        e.preventDefault();
        if (isFirst) {
          // First option at top → go to previous page
          onGoToPreviousPage?.();
        } else {
          // Go to previous option
          handleSectionSelect(currentSections[currentIdx - 1].id);
        }
      }
    };

    rightContainer.addEventListener("wheel", handleBoxWheel, {
      passive: false,
    });
    return () => rightContainer.removeEventListener("wheel", handleBoxWheel);
  }, [onGoToPreviousPage, onGoToNextPage, sections]);

  // Mouse move handler for custom cursor direction on the box container
  const handleBoxMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHover()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relativeY = e.clientY - rect.top;
    const halfHeight = rect.height // 2;
    setCursorDir(relativeY < halfHeight ? "up" : "down");
    setCursorPos({ x: e.clientX, y: e.clientY });
  };

  useLayoutEffect(() => {
    // Determine the currently selected box index (persists across re-entries)
    const currentSections = sectionsRef.current;
    const currentIdx = currentSections.findIndex(
      (s) => s.id === selectedSectionIdRef.current,
    );
    const activeIdx = currentIdx >= 0 ? currentIdx : 0;

    const ctx = gsap.context(() => {
      const titleWords = titleRef.current?.querySelectorAll("h1 .word") ?? [];
      const stepperButtons = stepperItemsRef.current.filter(Boolean);
      const activeBox = boxRefs.current[activeIdx];

      // Always hide pre-animation designs until section becomes active
      gsap.set(headerBadgeRef.current, { opacity: 0 });
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });

      // Stepper options: start hidden and offset below, ready to animate up one by one
      if (stepperButtons.length > 0) {
        gsap.set(stepperButtons, { opacity: 0, y: 30 });
      }

      // Set box states: show the currently selected box, hide all others
      boxRefs.current.forEach((box, idx) => {
        if (box) {
          if (idx === activeIdx) {
            gsap.set(box, { y: 120, opacity: 0, display: "block", zIndex: 10 });
            const boxTitleWords = box.querySelectorAll(".box-word");
            const offeredHeading = box.querySelector("[data-services-heading]");
            const serviceCards = box.querySelectorAll(".service-card");
            if (boxTitleWords.length > 0)
              gsap.set(boxTitleWords, { y: 20, opacity: 0 });
            if (offeredHeading) gsap.set(offeredHeading, { y: 30, opacity: 0 });
            if (serviceCards.length > 0)
              gsap.set(serviceCards, { y: 30, opacity: 0 });
          } else {
            gsap.set(box, { opacity: 0, display: "none", zIndex: 1 });
          }
        }
      });

      if (!active) return;

      onAnimationStart?.();

      const activeBoxTitleWords =
        activeBox?.querySelectorAll(".box-word") ?? [];
      const activeOfferedHeading =
        activeBox?.querySelector("[data-services-heading]") ?? null;
      const activeServiceCards =
        activeBox?.querySelectorAll(".service-card") ?? [];
      const activeRows = Math.ceil(
        (currentSections[activeIdx]?.services.length ?? 1) // 2,
      );

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          onAnimationEnd?.();
        },
      });

      // 1. blue badge fade in
      tl.to(headerBadgeRef.current, { opacity: 1, duration: 0.8 })
        // 2. Title word by word entrance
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
        // 2.5 Stepper items slide up into place one by one, smoothly
        .to(
          stepperButtons,
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.12,
            ease: "power3.out",
          },
          "-=0.6",
        )
        // 3. Selected service box comes from bottom to top
        .to(
          activeBox,
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: "power3.out",
          },
          "-=0.4",
        )
        // 4. Reveal box title words
        .to(
          activeBoxTitleWords,
          {
            y: 0,
            opacity: 1,
            duration: 0.35,
            stagger: 0.05,
          },
          "-=0.4",
        )
        // 5. "Services Offered" heading rises first
        .to(
          activeOfferedHeading,
          {
            y: 0,
            opacity: 1,
            duration: 0.35,
            ease: "power3.out",
          },
          "-=0.2",
        )
        // 6. Service cards rise row by row
        .to(
          activeServiceCards,
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            ease: "power3.out",
            stagger: {
              each: 0.05,
              grid: [activeRows, 2],
              axis: "y",
              from: "start",
            },
          },
          "-=0.2",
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
      {/* lg screens with a short viewport (e.g. MacBook Air): shrink the
          header, options and box text a bit so more of the content fits. */}
      <style>{`
        @media (min-width: 1024px) and (max-height: 820px) {
          .svc-root { padding-bottom: 16px !important; }
          .svc-header { padding-bottom: 20px !important; }
          .svc-badge { margin-bottom: 4px !important; font-size: 14px !important; }
          .svc-title { font-size: 38px !important; }
          .svc-opt { padding-top: 10px !important; padding-bottom: 10px !important; }
          .svc-opt-text { font-size: 14px !important; }
          .svc-box { padding: 20px 24px !important; }
          .svc-box-title { font-size: 20px !important; }
          .svc-heading { font-size: 12px !important; margin-bottom: 10px !important; }
          .svc-grid { gap: 8px !important; }
          .svc-card { padding: 8px 12px !important; }
          .svc-card-text { font-size: 13px !important; }
        }
        @media (min-width: 1024px) and (max-height: 700px) {
          .svc-header { padding-bottom: 12px !important; }
          .svc-title { font-size: 30px !important; }
          .svc-opt { padding-top: 8px !important; padding-bottom: 8px !important; }
          .svc-opt-text { font-size: 13px !important; }
          .svc-box { padding: 16px 20px !important; }
          .svc-box-title { font-size: 18px !important; }
          .svc-card { padding: 6px 10px !important; }
          .svc-card-text { font-size: 12px !important; }
        }
      `}</style>
      <section
        ref={section1Ref}
        className="container flex flex-col h-full"
      >
        {/* Header - Matching About & Work design */}
        <SectionHeader
          animate={false}
          bullet="Service Overview"
          title="Services We Provide"
          badgeRef={headerBadgeRef}
          titleRef={titleRef}
          className="svc-header pb-4 sm:pb-6 md:pb-8 lg:pb-12 shrink-0"
        />

        {/* Content layout: Options on top (sm/md) or left (lg), Data Box below // right */}
        <div className="flex flex-col lg:flex-row items-start gap-4 md:gap-6 lg:gap-8 xl:gap-10 w-full flex-1 min-h-0">
          {/* Options.
              < lg : 2 x 2 grid, every option fully visible (text wraps)
              lg+  : vertical list on the left */}
          <div
            ref={stepperContainerRef}
            className="w-full lg:w-[32%] xl:w-[28%] 2xl:w-[26%] grid grid-cols-2 gap-2 sm:gap-3 lg:flex lg:flex-col py-1 lg:py-2 lg:overflow-y-auto flex-shrink-0 scrollbar-none"
          >
            {sections.map((item, index) => {
              const isSelected = item.id === selectedSectionId;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    stepperItemsRef.current[index] = el;
                  }}
                  onClick={() => handleSectionSelect(item.id)}
                  className={`svc-opt flex items-center min-w-0 text-left px-2.5 sm:px-4 lg:px-5 py-2 sm:py-3 lg:py-4 rounded-xl lg:rounded-2xl border transition-colors duration-300 cursor-pointer will-change-transform ${
                    isSelected
                      ? "bg-gradient-to-br from-white via-blue-100 to-blue-300 border-blue-200/60 text-black shadow-sm"
                      : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:text-black"
                  }`}
                >
                  <span className="svc-opt-text text-[11px] leading-tight break-words sm:text-sm sm:leading-snug md:text-base lg:text-[15px] xl:text-base font-medium">
                    {item.optionLabel.replace(new RegExp("/g"), "\u200b")}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Data Display Container holding individual service boxes.
              < lg : takes all the remaining height under the options
              lg+  : full height next to the options and expands to right container edge */}
          <div
            data-service-box-container
            className="relative w-full flex-1 min-w-0 min-h-0 h-full"
            style={{ cursor: isHoveringBox ? "none" : "default" }}
            onMouseEnter={() => {
              if (canHover()) setIsHoveringBox(true);
            }}
            onMouseLeave={() => setIsHoveringBox(false)}
            onMouseMove={handleBoxMouseMove}
          >
            {sections.map((section, idx) => (
              <div
                key={section.id}
                ref={(el) => {
                  boxRefs.current[idx] = el;
                }}
                data-service-box
                className="svc-box absolute inset-0 bg-[#F6F7F7] rounded-2xl md:rounded-3xl p-3.5 sm:p-6 md:p-8 overflow-y-auto h-full shadow-none"
                style={{ cursor: isHoveringBox ? "none" : "default" }}
              >
                {/* Header section with Icon & Title */}
                <div className="flex items-center gap-3 md:gap-3.5 pb-2 md:pb-4">
                  <div className="flex items-center justify-center shrink-0">
                    {section.icon}
                  </div>
                  <h2 className="svc-box-title text-base sm:text-xl md:text-2xl font-bold text-black tracking-tight flex flex-wrap gap-x-2">
                    {section.badgeTitle.split(" ").map((word, i) => (
                      <span key={i} className="inline-block">
                        <span className="box-word inline-block will-change-transform">
                          {word}
                        </span>
                      </span>
                    ))}
                  </h2>
                </div>

                {/* Services List */}
                <div className="pt-2 md:pt-4">
                  <h3
                    data-services-heading
                    className="svc-heading text-[11px] sm:text-sm font-semibold text-zinc-500 uppercase tracking-wider mb-3 md:mb-4 inline-block will-change-transform"
                  >
                    Services Offered ({section.services.length})
                  </h3>

                  <div className="svc-grid grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3">
                    {section.services.map((service, index) => (
                      <div
                        key={index}
                        className="service-card svc-card flex items-start gap-3 bg-white rounded-xl p-2.5 sm:p-3 md:p-3.5 transition-colors will-change-transform"
                      >
                        <span className="svc-card-text text-[13px] sm:text-sm font-medium text-zinc-800 leading-snug">
                          <span className="text-[#3B82F6] mr-1.5 font-normal">
                            {index + 1}.
                          </span>
                          {service}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {/* Custom cursor overlay — small, simple arrow that flips with scroll direction */}
            {isHoveringBox && (
              <div
                className="pointer-events-none fixed z-[9999]"
                style={{
                  left: cursorPos.x,
                  top: cursorPos.y,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http:/www.w3.org/2000/svg"
                  style={{
                    transition: "transform 0.15s ease",
                    transform:
                      cursorDir === "up" ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                >
                  <path
                    d="M8 3V13M8 13L3.5 8.5M8 13L12.5 8.5"
                    stroke="black"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomeService;