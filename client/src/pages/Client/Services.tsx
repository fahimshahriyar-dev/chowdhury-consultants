import React, {
  useState,
  useMemo,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { gsap } from "gsap";
import {
  Building2,
  Building,
  UserCheck,
  Briefcase,
  Search,
  Sparkles,
  ShieldCheck,
  Award,
  Users,
  ArrowRight,
  FileCheck,
  ChevronDown,
  Check,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SectionHeader from "@/components/SectionHeader";
import { Link } from "react-router-dom";
import heroBg from "../../assets/images/hero_bg.png";
import { apiRequest } from "../../utils/api";

// Service Category Data
interface ServiceCategory {
  id: string;
  badge: string;
  title: string;
  shortDesc: string;
  icon: React.ElementType;
  services: string[];
  executives?: string[];
}

const CATEGORIES: ServiceCategory[] = [
  {
    id: "corporate",
    badge: "Corporate & Foreign Investment",
    title: "Local, Multinational & Joint Venture Company Services",
    shortDesc:
      "Comprehensive secretarial, corporate taxation, NBR exemptions, RJSC filings, and legal compliance.",
    icon: Building2,
    services: [
      "Secretarial Works (RJSC)",
      "Trade License",
      "Chamber of Commerce Membership",
      "IRC & ERC registration & renewal",
      "VAT registration (Local & Import)",
      "Trade Mark, Patents registration",
      "BOI registration / Enlistment",
      "Corporate Tax Service",
      "Corporate VAT service",
      "Tax exemption from NBR",
      "Company’s Accounting service",
      "Company’s Quarterly accounts service",
      "Tax Holiday permission from NBR",
      "Bonded warehouse License",
      "Labor Court permission approval / renewal",
      "BSTI Registration",
      "Legal Service of Court",
      "Provident Fund approval from NBR",
      "Gratuity Fund approval from NBR",
      "Pension Fund approval from NBR",
      "Workers PP Fund approval from NBR",
    ],
  },
  {
    id: "branch",
    badge: "Liaison & Branch Offices",
    title: "Liaison & Branch Office (Local & Foreign) Advisory",
    shortDesc:
      "End-to-end BIDA/BOI approvals, 18B BB permissions, foreign exchange compliance, and audit.",
    icon: Building,
    services: [
      "Liaison / Branch Office BOI Permission",
      "18B permission from Bangladesh Bank",
      "Annual Permission renewal",
      "Quarterly accounts service",
      "Corporate Tax Service",
      "Corporate VAT service",
      "Company’s other legal matters",
    ],
    executives: [
      "Md. Wahab Hossain Chowdhury (CA CC, ITP)",
      "Advocate Md. Shahidul Islam Chowdhury (M.A. LLB)",
      "Md. Moniruzzaman, FCA",
      "Md. Humayun Kabir, FCA",
      "Nur-E-Alam Siddique, ACA",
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
    id: "individual",
    badge: "Individual & Expatriate",
    title: "Individual (Local & Foreign National) Advisory",
    shortDesc:
      "Work permits, E-Visas, security clearances, salary tax assessments, and expatriate compliance.",
    icon: UserCheck,
    services: [
      "“E” Visa recommendation",
      "Work permit approval & renewal",
      "Multiple Visa permission / Renewal",
      "Security clearance of foreign national",
      "Salary Tax computation",
      "Employee’s Tax assessment & filing",
      "Expatriate legal & tax advisory",
    ],
  },
  {
    id: "partnership",
    badge: "Proprietorship & Partnership",
    title: "Sole Proprietorship & Partnership Firm Solutions",
    shortDesc:
      "Partnership deed registration, trade license, VAT/Tax registration, and Chamber of Commerce filings.",
    icon: Briefcase,
    services: [
      "Partnership deed drafting & registration",
      "Partnership registration with RJSC",
      "Trade License setup & renewal",
      "Chamber of Commerce Membership",
      "IRC & ERC registration",
      "VAT registration (Local & Import)",
      "Trade Mark & Patents registration",
      "BOI registration / Enlistment",
      "Tax & VAT Service",
      "Tax exemption from NBR",
      "Business legal advisory",
    ],
  },
];

const stats = [
  { value: "46+", label: "Advisory Services", icon: FileCheck },
  { value: "26+", label: "Years of Trust", icon: Award },
  { value: "70+", label: "Corporate Clients", icon: Users },
  { value: "2100+", label: "Individual Clients", icon: ShieldCheck },
];

// Props that GSAP clears once an element has finished animating in.
// Leaving a transform behind would turn the element into a stacking context
// (the mobile dropdown would then render underneath the cards).
const CLEAR_PROPS = "transform,opacity";

// Cards use CSS `transition-all`, which fights GSAP's per-frame updates.
// Turn transitions off while animating, and hand back a function to restore.
const pauseTransitions = (els: HTMLElement[]) => {
  els.forEach((el) => (el.style.transition = "none"));
  return () => els.forEach((el) => (el.style.transition = ""));
};

const Services: React.FC = () => {
  const [categoriesList, setCategoriesList] = useState<ServiceCategory[]>(CATEGORIES);
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [dataReady, setDataReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiRequest("/services")
      .then((data: any[]) => {
        if (cancelled || !Array.isArray(data) || data.length === 0) return;
        const icons = [Building2, Building, UserCheck, Briefcase];
        const mapped: ServiceCategory[] = data.map((item, idx) => ({
          id: item._id || String(idx),
          badge: item.badge || item.title,
          title: item.title,
          shortDesc: item.shortDesc || "",
          icon: icons[idx % icons.length],
          services: item.services || [],
          executives: item.executives,
        }));
        setCategoriesList(mapped);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setDataReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pageRef = useRef<HTMLDivElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const headerTitleRef = useRef<HTMLHeadingElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  const hasRevealedRef = useRef(false);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hideIntroBlocks = () => {
    const titleWords =
      headerTitleRef.current?.querySelectorAll(".word") ?? [];
    const pills = statsRef.current
      ? (Array.from(statsRef.current.children) as HTMLElement[])
      : [];
    const cards = cardsContainerRef.current
      ? Array.from(
          cardsContainerRef.current.querySelectorAll<HTMLElement>(
            ".service-category-card",
          ),
        )
      : [];
    const restoreTransitions = pauseTransitions(cards);

    gsap.set(headerBadgeRef.current, { opacity: 0 });
    gsap.set(titleWords, {
      y: 60,
      opacity: 0,
      scale: 1.3,
      transformOrigin: "center center",
    });
    gsap.set(pills, { y: 50, opacity: 0 });
    gsap.set(toolbarRef.current, { y: 50, opacity: 0 });
    gsap.set(cards, { y: 200, opacity: 0 });
    gsap.set(bannerRef.current, { y: 200, opacity: 0 });

    return { titleWords, pills, cards, restoreTransitions };
  };

  // Entrance animation (About.tsx style): the blocks are frozen in their start
  // state right away so nothing flashes while the services are being loaded,
  // then the timeline plays once the final database data is in the DOM. Both
  // passes are scoped with gsap.context so React Strict Mode / unmounts revert
  // them cleanly.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      hideIntroBlocks();
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    if (!dataReady) return;

    const ctx = gsap.context(() => {
      const { titleWords, pills, cards, restoreTransitions } =
        hideIntroBlocks();

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          hasRevealedRef.current = true;
          restoreTransitions();
        },
      });

      tl.to(headerBadgeRef.current, { opacity: 1, duration: 0.8 })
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
        .to(
          pills,
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.2,
            clearProps: CLEAR_PROPS,
          },
          "-=0.6",
        )
        .to(
          toolbarRef.current,
          { y: 0, opacity: 1, duration: 1.0, clearProps: CLEAR_PROPS },
          "-=0.4",
        )
        .to(
          cards,
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            stagger: 0.15,
            clearProps: CLEAR_PROPS,
          },
          "-=0.7",
        )
        .to(
          bannerRef.current,
          { y: 0, opacity: 1, duration: 1.0, clearProps: CLEAR_PROPS },
          "-=0.7",
        );
    }, pageRef);

    return () => ctx.revert();
  }, [dataReady]);

  // Re-animate cards when the filter/search changes (only after the intro)
  useEffect(() => {
    if (!hasRevealedRef.current) return;

    const cards = cardsContainerRef.current
      ? Array.from(
          cardsContainerRef.current.querySelectorAll<HTMLElement>(
            ".service-category-card",
          ),
        )
      : [];
    if (cards.length === 0) return;

    const restoreTransitions = pauseTransitions(cards);
    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: CLEAR_PROPS,
        onComplete: restoreTransitions,
      },
    );

    return () => {
      tween.kill();
      restoreTransitions();
      gsap.set(cards, { clearProps: CLEAR_PROPS });
    };
  }, [selectedCat, searchQuery]);

  // Filtered categories & items calculation
  const filteredCategories = useMemo(() => {
    return categoriesList.map((cat) => {
      const isCatMatch = selectedCat === "all" || selectedCat === cat.id;

      if (!isCatMatch) return null;

      if (!searchQuery.trim()) return cat;

      const q = searchQuery.toLowerCase();
      const matchedServices = cat.services.filter((s) =>
        s.toLowerCase().includes(q),
      );
      const isTitleMatch =
        cat.title.toLowerCase().includes(q) ||
        cat.badge.toLowerCase().includes(q) ||
        cat.shortDesc.toLowerCase().includes(q);

      if (isTitleMatch || matchedServices.length > 0) {
        return {
          ...cat,
          services: matchedServices.length > 0 ? matchedServices : cat.services,
        };
      }

      return null;
    }).filter(Boolean) as ServiceCategory[];
  }, [selectedCat, searchQuery]);

  const totalServicesCount = useMemo(() => {
    return categoriesList.reduce((acc, cat) => acc + cat.services.length, 0);
  }, [categoriesList]);

  // Options for the sm/md dropdown
  const dropdownOptions = useMemo(
    () => [
      { id: "all", label: "All Domains", count: totalServicesCount },
      ...categoriesList.map((c) => ({
        id: c.id,
        label: c.badge,
        count: c.services.length,
      })),
    ],
    [totalServicesCount, categoriesList],
  );

  const activeOption =
    dropdownOptions.find((o) => o.id === selectedCat) ?? dropdownOptions[0];

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-[#FEFEFE] text-black flex flex-col font-sans"
    >
      <Navbar />

      <main
        className="flex-1 container mx-auto px-4 md:px-8 lg:px-12 pb-20 max-w-7xl"
        style={{ paddingTop: "calc(var(--navbar-h) + var(--bullet-gap))" }}
      >
        {/* Header — SectionHeader handles bullet/title/subtitle animation */}
        <div className="text-center flex flex-col items-center max-w-4xl mx-auto mb-12">
          <SectionHeader
            animate={false}
            bullet="Expert Consultancy & Advisory Practice"
            title="Comprehensive Corporate, Tax & Legal Services"
            splitWords={true}
            badgeRef={headerBadgeRef}
            titleRef={headerTitleRef}
          />

          {/* Quick Stats — pill badges, revealed after the header */}
          <div
            ref={statsRef}
            className="grid grid-cols-2 gap-2 w-full md:w-auto md:flex md:flex-wrap md:items-center md:justify-center md:gap-3 mt-5"
          >
            {stats.map((st, i) => {
              const Icon = st.icon;
              return (
                <div
                  key={i}
                  className="flex items-center justify-center gap-1.5 md:gap-2 bg-[#F6F7F7] px-2.5 md:px-4 py-1.5 rounded-full border border-zinc-200/60"
                >
                  <Icon className="w-3 h-3 md:w-4 md:h-4 text-[#3B82F6] flex-shrink-0" />
                  <span className="text-xs font-bold text-black">
                    {st.value}
                  </span>
                  <span className="text-xs text-zinc-500 font-normal truncate">
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter & Live Search Toolbar */}
        <div
          ref={toolbarRef}
          className="flex flex-row items-start justify-between gap-3 md:gap-4 mb-10 pb-6 border-b border-zinc-200"
        >
          {/* Dropdown — visible on sm & md only */}
          <div ref={dropdownRef} className="relative flex-1 min-w-0 lg:hidden">
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs md:text-sm font-semibold text-black shadow-xs cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="truncate">{activeOption.label}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-200 text-zinc-700">
                  {activeOption.count}
                </span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <ul
                role="listbox"
                className="absolute z-30 left-0 right-0 mt-2 bg-white border border-zinc-200 rounded-xl shadow-lg overflow-hidden"
              >
                {dropdownOptions.map((opt) => {
                  const isActive = selectedCat === opt.id;
                  return (
                    <li key={opt.id} role="option" aria-selected={isActive}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCat(opt.id);
                          setDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-xs md:text-sm font-semibold text-left transition-colors cursor-pointer ${
                          isActive
                            ? "bg-gradient-to-br from-white via-blue-100 to-blue-300 text-black"
                            : "text-zinc-600 hover:bg-zinc-50 hover:text-black"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{opt.label}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-200 text-zinc-700">
                            {opt.count}
                          </span>
                        </span>
                        {isActive && (
                          <Check className="w-4 h-4 text-[#3B82F6]" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Category Tabs — visible from lg up */}
          <div className="hidden lg:flex flex-wrap items-center gap-2 flex-1">
            <button
              onClick={() => setSelectedCat("all")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                selectedCat === "all"
                  ? "bg-gradient-to-br from-white via-blue-100 to-blue-300 text-black shadow-md"
                  : "bg-zinc-100 text-zinc-600 hover:text-black hover:bg-zinc-200"
              }`}
            >
              All Domains ({totalServicesCount})
            </button>
            {categoriesList.map((cat) => {
              const isActive = selectedCat === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? "bg-gradient-to-br from-white via-blue-100 to-blue-300 text-black shadow-md"
                      : "bg-zinc-100 text-zinc-600 hover:text-black hover:bg-zinc-200"
                  }`}
                >
                  <span>{cat.badge}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? "bg-white/70 text-zinc-800"
                        : "bg-zinc-200 text-zinc-700"
                    }`}
                  >
                    {cat.services.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Search Bar */}
          <div className="relative flex-1 min-w-0 lg:flex-none lg:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services (e.g. VAT, BOI)..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-zinc-200 text-xs md:text-sm text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-black transition-colors bg-white shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-zinc-400 hover:text-black"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Services Showcase Cards Grid */}
        {filteredCategories.length > 0 ? (
          <div ref={cardsContainerRef} className="space-y-12">
            {filteredCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.id}
                  className="service-category-card bg-white border border-zinc-200 rounded-3xl p-6 md:p-10 shadow-[0_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.06)] transition-all duration-300"
                >
                  {/* Category Card Header */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
                    <div className="flex items-start gap-4">
                      <div className="hidden lg:flex w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 items-center justify-center text-[#3B82F6] flex-shrink-0">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-[#3B82F6] mb-1">
                          {cat.badge}
                        </div>
                        <h2 className="text-2xl md:text-3xl font-bold text-black tracking-tight">
                          {cat.title}
                        </h2>
                        <p className="text-xs md:text-sm text-zinc-500 mt-1 max-w-2xl">
                          {cat.shortDesc}
                        </p>
                        <span className="lg:hidden inline-block mt-3 px-3 py-1 bg-zinc-100 text-zinc-700 font-semibold text-xs rounded-full">
                          {cat.services.length} Services
                        </span>
                      </div>
                    </div>

                    <div className="hidden lg:flex items-center gap-2 self-auto">
                      <span className="px-3 py-1 bg-zinc-100 text-zinc-700 font-semibold text-xs rounded-full">
                        {cat.services.length} Services
                      </span>
                    </div>
                  </div>

                  {/* Services Grid */}
                  <div className="mt-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {cat.services.map((service, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-3.5 bg-zinc-50/80 border border-zinc-100 rounded-2xl"
                        >
                          <span className="text-xs md:text-sm font-semibold text-zinc-800 leading-snug">
                            <span className="text-[#3B82F6] font-bold mr-1.5">
                              {idx + 1}.
                            </span>
                            {service}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty Search State */
          <div className="text-center py-16 px-4 bg-zinc-50 rounded-3xl border border-zinc-200/80">
            <Search className="w-10 h-10 text-zinc-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-black mb-1">
              No matching services found
            </h3>
            <p className="text-xs md:text-sm text-zinc-500 mb-4 max-w-sm mx-auto">
              We couldn't find any service matching "{searchQuery}". Try
              searching for keywords like "Tax", "VAT", "BOI", "RJSC" or "Visa".
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCat("all");
              }}
              className="px-4 py-2 bg-black text-white text-xs font-semibold rounded-xl hover:bg-zinc-800 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Appointment Callout Banner at Bottom */}
        <div
          ref={bannerRef}
          className="mt-16 text-zinc-900 rounded-3xl p-12 md:p-20 min-h-[260px] md:min-h-[320px] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroBg})` }}
        >
          {/* Subtle Ambient Overlay */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#3B82F6]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-xl text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/40 backdrop-blur-xl backdrop-saturate-150 border border-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] shadow-sm text-xs mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span className="text-zinc-800 font-medium">Tailored Corporate Consultancy</span>
            </div>
            <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-zinc-900 mb-2">
              Need Assistance with Tax, VAT or RJSC Filings?
            </h2>
            <p className="text-xs md:text-sm text-zinc-700 leading-relaxed">
              Schedule a direct consultation with our managing partner and
              senior advocates to streamline your corporate compliance.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 flex-shrink-0">
            <Link
              to="/appointment"
              className="px-6 py-2.5 bg-white hover:bg-zinc-100 text-black font-semibold text-xs md:text-sm rounded-full border border-zinc-200 transition-all duration-200 shadow-lg flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
            >
              <span>Book Appointment</span>
              <ArrowRight className="w-4 h-4 text-black" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Services;