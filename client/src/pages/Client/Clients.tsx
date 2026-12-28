import React, {
  useState,
  useMemo,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { gsap } from "gsap";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SectionHeader from "../../components/SectionHeader";
import { apiRequest } from "../../utils/api";

interface ClientCategory {
  title: string;
  companies: string[];
}

const categoriesData: ClientCategory[] = [
  {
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
    title: "100% Foreign Shareholder Company",
    companies: [
      "The Delegation of European Union",
      "Fullcharm Fashions Knitwear Ltd.",
      "Vanessa Enterprise Ltd.",
      "Scomi Oiltools Limited",
      "Caigle Bangladesh Trading Ltd.",
      "Fucheng Enterprise Ltd.",
      "Xing Sheng (HK) Bangladesh Ltd.",
    ],
  },
  {
    title: "100% Foreign Liaison Office",
    companies: [
      "Triton Textile Limited",
      "VF Asia Limited",
      "Vinarco Services (Thailand) Ltd.",
      "ECOM Agro industrial Asia Pte. Ltd.",
      "Sun fortune Private Ltd.",
      "Consulting Services International Ltd.",
      "Li & Fung (Bangladesh) Ltd.",
    ],
  },
  {
    title: "Pharmaceuticals Companies",
    companies: [
      "Rephco Pharmaceuticals Ltd.",
      "Sanofi Aventis Limited",
      "Bangladesh Hospital Services Ltd.",
      "Inbiz Chemotic Limited",
      "Rockea Chemical Ind. Limited",
    ],
  },
  {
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
    ],
  },
  {
    title: "Developers Companies",
    companies: [
      "Jaas Proprieties Limited",
      "Mystical Properties Limited",
      "Nur & Naher Properties Limited",
      "SAS Building Makers Ltd.",
      "SAS Structural Limited",
    ],
  },
  {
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
    title: "Others Companies",
    companies: [
      "Cross World Limited",
      "Cross World Power Limited",
      "SBS Express International Ltd.",
      "IHT Bangladesh Limited",
      "Shaheen Cable Wire Drawings Ltd.",
      "Farzana Shakil Makeovers Salon Limited",
      "Comilla Consortium Limited",
    ],
  },
];

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// Props that GSAP clears once an element has finished animating in, so no
// leftover transform/opacity stays on the element (important for the sticky bar).
const CLEAR_PROPS = "transform,opacity";

const Clients: React.FC = () => {
  const [categories, setCategories] = useState<ClientCategory[]>(categoriesData);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  useEffect(() => {
    apiRequest("/clients")
      .then((data: any[]) => {
        if (data && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {});
  }, []);

  const pageRef = useRef<HTMLDivElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const headerTitleRef = useRef<HTMLHeadingElement>(null);
  const headerSubtitleRef = useRef<HTMLParagraphElement>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);
  const rowsContainerRef = useRef<HTMLDivElement>(null);

  const hasRevealedRef = useRef(false);

  // Entrance animation (About.tsx style): a single self-contained timeline
  // that sets the initial state and plays on mount, scoped with gsap.context
  // so React Strict Mode / unmounts revert it cleanly. No dependency on
  // callbacks from other components, so it can never get stuck half-hidden.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const titleWords =
        headerTitleRef.current?.querySelectorAll(".word") ?? [];
      const rows = rowsContainerRef.current
        ? (Array.from(rowsContainerRef.current.children) as HTMLElement[])
        : [];

      gsap.set(headerBadgeRef.current, { opacity: 0 });
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });
      gsap.set(headerSubtitleRef.current, { y: 60, opacity: 0 });
      gsap.set(filterBarRef.current, { y: 120, opacity: 0 });
      gsap.set(rows, { y: 50, opacity: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          hasRevealedRef.current = true;
        },
      });

      tl.to(headerBadgeRef.current, { opacity: 1, duration: 0.4 })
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
        .to(
          headerSubtitleRef.current,
          { y: 0, opacity: 1, duration: 0.55 },
          "-=0.4",
        )
        .to(
          filterBarRef.current,
          { y: 0, opacity: 1, duration: 0.6, clearProps: CLEAR_PROPS },
          "-=0.3",
        )
        .to(
          rows,
          {
            y: 0,
            opacity: 1,
            duration: 0.35,
            stagger: 0.125,
            clearProps: CLEAR_PROPS,
          },
          "-=0.4",
        );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // Re-animate the letter rows when a letter is selected (only after the intro)
  useEffect(() => {
    if (!hasRevealedRef.current) return;

    const rows = rowsContainerRef.current
      ? (Array.from(rowsContainerRef.current.children) as HTMLElement[])
      : [];
    if (rows.length === 0) return;

    const tween = gsap.fromTo(
      rows,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.3,
        stagger: 0.05,
        ease: "power3.out",
        clearProps: CLEAR_PROPS,
      },
    );

    return () => {
      tween.kill();
      gsap.set(rows, { clearProps: CLEAR_PROPS });
    };
  }, [selectedLetter]);

  // Group company names by their first letter, maintaining category title
  const alphabeticalGroups = useMemo(() => {
    const groups: { [key: string]: { categoryTitle: string; name: string }[] } =
      {};

    categories.forEach((cat) => {
      cat.companies.forEach((company) => {
        const firstLetter = company.charAt(0).toUpperCase();
        if (/[A-Z]/.test(firstLetter)) {
          if (!groups[firstLetter]) {
            groups[firstLetter] = [];
          }
          groups[firstLetter].push({
            categoryTitle: cat.title,
            name: company,
          });
        }
      });
    });

    return groups;
  }, [categories]);

  const sortedLetters = useMemo(() => {
    return Object.keys(alphabeticalGroups).sort();
  }, [alphabeticalGroups]);

  const displayedLetters = useMemo(() => {
    if (selectedLetter) {
      return sortedLetters.filter((l) => l === selectedLetter);
    }
    return sortedLetters;
  }, [sortedLetters, selectedLetter]);

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-[#FEFEFE] text-black flex flex-col font-sans"
    >
      <Navbar />

      <main
        className="flex-1 container mx-auto px-6 md:px-12 pb-20 max-w-7xl"
        style={{ paddingTop: "calc(var(--navbar-h) + var(--bullet-gap))" }}
      >
        {/* Page Header — built-in SectionHeader animation, then triggers below */}
        <SectionHeader
          animate={false}
          bullet="Client Index"
          title="Our Valued Clients"
          subtitle="Explore our extensive directory of multinational corporations, group companies, foreign entities, and local partners."
          splitWords={true}
          badgeRef={headerBadgeRef}
          titleRef={headerTitleRef}
          subtitleRef={headerSubtitleRef}
          className="mb-10 max-w-3xl mx-auto"
        />

        {/* Alphabet Filter Bar — sticks below the navbar on scroll */}
        <div
          ref={filterBarRef}
          className="sticky z-40 flex flex-wrap items-center justify-center gap-1.5 md:gap-2 mb-14 py-3 px-4 bg-zinc-50/70 backdrop-blur-md rounded-2xl border border-zinc-200/80 shadow-sm"
          style={{ top: "var(--navbar-h)" }}
        >
          <button
            onClick={() => setSelectedLetter(null)}
            className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer ${
              selectedLetter === null
                ? "bg-black text-white shadow-sm"
                : "text-zinc-600 hover:text-black hover:bg-zinc-200/60"
            }`}
          >
            All
          </button>
          {alphabet.map((letter) => {
            const hasItems = !!alphabeticalGroups[letter];
            const isSelected = selectedLetter === letter;

            return (
              <button
                key={letter}
                disabled={!hasItems}
                onClick={() => setSelectedLetter(isSelected ? null : letter)}
                className={`w-7 h-7 md:w-8 md:h-8 rounded-lg text-xs md:text-sm font-bold flex items-center justify-center transition-all cursor-pointer ${
                  isSelected
                    ? "bg-black text-white shadow-sm"
                    : hasItems
                      ? "text-zinc-800 hover:bg-zinc-200/70 hover:text-black"
                      : "text-zinc-300 cursor-not-allowed opacity-40"
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {/* Alphabetical Rows */}
        <div ref={rowsContainerRef} className="space-y-12">
          {displayedLetters.map((letter) => {
            const items = alphabeticalGroups[letter] || [];
            return (
              <div
                key={letter}
                className="flex flex-col md:flex-row items-start gap-6 md:gap-10 pb-10 border-b border-zinc-200/80 last:border-b-0"
              >
                {/* Large Alphabet Indicator */}
                <div className="w-12 md:w-16 text-4xl md:text-5xl font-extrabold text-black tracking-tighter flex-shrink-0 leading-none select-none">
                  {letter}
                </div>

                {/* Grid of Clients (Title on top, Company name below) */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-6">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex flex-col space-y-1">
                      <span className="text-xs md:text-sm font-bold text-[#3B82F6] uppercase tracking-wider line-clamp-1">
                        {item.categoryTitle}
                      </span>
                      <h3 className="text-lg md:text-xl font-bold text-zinc-900 leading-snug">
                        {item.name}
                      </h3>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Clients;