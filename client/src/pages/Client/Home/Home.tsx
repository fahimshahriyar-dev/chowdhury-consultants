import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "gsap";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";
import { apiRequest } from "@/utils/api";
import Hero from "./Hero";
import About from "./HomeAbout";
import HomeWork from "./HomeWork";
import HomeService from "./HomeService";
import HomeCompanies from "./HomeCompanies";
import Cta from "./Cta";
import { HOME_ITEM_ANIMATION_DELAY } from "./animationTiming";

interface HeroContent {
  badge: string;
  title: string;
  subtitle: string;
}

const DEFAULT_HERO: HeroContent = {
  badge: "Since 2001",
  title: "Trusted Tax, VAT & Corporate Advisory for Businesses in Bangladesh",
  subtitle:
    "Tax, VAT, RJSC and BIDA services for multinationals, foreign-owned companies and local businesses since 2001.",
};

type Section = "hero" | "about" | "work" | "service" | "companies" | "cta";

// The intro preloader should play only on a full page load (reload / fresh
// visit), not when the user routes back to the home page from another page.
// Module state survives client-side navigation but resets on reload.
let hasPlayedPreloader = false;

const Home = () => {
  const [showPreloader] = useState(() => {
    if (hasPlayedPreloader) return false;
    hasPlayedPreloader = true;
    return true;
  });
  const [activeSection, setActiveSection] = useState<Section>("hero");
  const [heroAnimationDelay, setHeroAnimationDelay] = useState(0);
  const [hero, setHero] = useState<HeroContent>(DEFAULT_HERO);
  const [loading, setLoading] = useState(true);
  const [heroEntranceActive, setHeroEntranceActive] = useState(!showPreloader);

  const handlePreloaderSlideUp = useCallback(() => {
    setHeroEntranceActive(true);
  }, []);

  const isAnimatingRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const workRef = useRef<HTMLDivElement>(null);
  const serviceRef = useRef<HTMLDivElement>(null);
  const companiesRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  const location = useLocation();

  useEffect(() => {
    let cancelled = false;
    const fetchHero = async () => {
      try {
        const data = await apiRequest("/hero");
        if (cancelled) return;
        setHero({
          badge: data?.badge || DEFAULT_HERO.badge,
          title: data?.title || DEFAULT_HERO.title,
          subtitle: data?.subtitle || DEFAULT_HERO.subtitle,
        });
      } catch {
        if (!cancelled) setHero(DEFAULT_HERO);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchHero();
    return () => {
      cancelled = true;
    };
  }, []);

  const transitionToAbout = () => {
    if (isAnimatingRef.current || activeSection === "about") return;
    isAnimatingRef.current = true;
    setActiveSection("about");
    if (aboutRef.current) {
      aboutRef.current.scrollTop = 0;
    }
    gsap.to(aboutRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });
    gsap.to(workRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(serviceRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(companiesRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(ctaRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
  };

  const transitionToWork = () => {
    if (isAnimatingRef.current || activeSection === "work") return;
    isAnimatingRef.current = true;
    setActiveSection("work");
    if (workRef.current) {
      workRef.current.scrollTop = 0;
    }
    gsap.to(aboutRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(workRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });
    gsap.to(serviceRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(companiesRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(ctaRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
  };

  const transitionToService = () => {
    if (isAnimatingRef.current || activeSection === "service") return;
    isAnimatingRef.current = true;
    setActiveSection("service");
    if (serviceRef.current) {
      serviceRef.current.scrollTop = 0;
    }
    gsap.to(aboutRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(workRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(serviceRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });
    gsap.to(companiesRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(ctaRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
  };

  const transitionToCompanies = () => {
    if (isAnimatingRef.current || activeSection === "companies") return;
    isAnimatingRef.current = true;
    setActiveSection("companies");
    if (companiesRef.current) {
      companiesRef.current.scrollTop = 0;
    }
    gsap.to(aboutRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(workRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(serviceRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(companiesRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });
    gsap.to(ctaRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
  };

  const transitionToCta = () => {
    if (isAnimatingRef.current || activeSection === "cta") return;
    isAnimatingRef.current = true;
    setActiveSection("cta");
    if (ctaRef.current) {
      ctaRef.current.scrollTop = 0;
    }
    gsap.to(aboutRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(workRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(serviceRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(companiesRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(ctaRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "power3.inOut",
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });
  };

  const transitionToHero = () => {
    if (isAnimatingRef.current || activeSection === "hero") return;
    isAnimatingRef.current = true;
    setHeroAnimationDelay(HOME_ITEM_ANIMATION_DELAY);
    setActiveSection("hero");
    gsap.to(aboutRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(workRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(serviceRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(companiesRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(ctaRef.current, {
      y: "0%",
      duration: 1.2,
      ease: "power3.inOut",
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });
  };

  useEffect(() => {
    const targetSection = (location.state as { section?: string })?.section;
    if (targetSection === "homework") {
      transitionToAbout();
      window.history.replaceState({}, document.title);
    } else if (targetSection === "work") {
      transitionToWork();
      window.history.replaceState({}, document.title);
    } else if (targetSection === "service") {
      transitionToService();
      window.history.replaceState({}, document.title);
    } else if (targetSection === "companies") {
      transitionToCompanies();
      window.history.replaceState({}, document.title);
    } else if (targetSection === "cta") {
      transitionToCta();
      window.history.replaceState({}, document.title);
    }
  }, [location.state, loading]);

  useEffect(() => {
    let touchStartY = 0;

    const isWorkAtBottom = () => {
      const el = workRef.current;
      if (!el) return true;
      return el.scrollHeight - el.scrollTop - el.clientHeight <= 5;
    };

    const getServiceBox = (): HTMLElement | null =>
      (serviceRef.current?.querySelector(
        "[data-service-box]",
      ) as HTMLElement | null) ?? null;

    const isServiceAtTop = () => {
      const box = getServiceBox();
      if (box) return box.scrollTop <= 0;
      return (serviceRef.current?.scrollTop ?? 0) <= 0;
    };

    const isCtaAtTop = () => {
      const el = ctaRef.current;
      if (!el) return true;
      return el.scrollTop <= 20;
    };

    const handleWheel = (e: WheelEvent) => {
      if (isAnimatingRef.current) {
        e.preventDefault();
        return;
      }

      if (activeSection === "service") {
        const target = e.target as HTMLElement;
        if (target.closest("[data-service-box-container]")) return;
      }

      if (e.deltaY > 15) {
        if (activeSection === "hero") {
          e.preventDefault();
          transitionToAbout();
        } else if (activeSection === "about") {
          e.preventDefault();
          transitionToWork();
        } else if (activeSection === "work") {
          if (isWorkAtBottom()) {
            e.preventDefault();
            transitionToService();
          }
        } else if (activeSection === "service") {
          e.preventDefault();
          transitionToCompanies();
        } else if (activeSection === "companies") {
          e.preventDefault();
          transitionToCta();
        }
      } else if (e.deltaY < -15) {
        if (activeSection === "about") {
          const scrollEl = aboutRef.current;
          if (!scrollEl || scrollEl.scrollTop <= 0) {
            e.preventDefault();
            transitionToHero();
          }
        } else if (activeSection === "work") {
          if (!workRef.current || workRef.current.scrollTop <= 0) {
            e.preventDefault();
            transitionToAbout();
          }
        } else if (activeSection === "service") {
          if (isServiceAtTop()) {
            e.preventDefault();
            transitionToWork();
          }
        } else if (activeSection === "companies") {
          e.preventDefault();
          transitionToService();
        } else if (activeSection === "cta") {
          if (isCtaAtTop()) {
            e.preventDefault();
            transitionToCompanies();
          }
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isAnimatingRef.current) return;
      const touchEndY = e.changedTouches[0].clientY;
      const diffY = touchStartY - touchEndY;

      if (diffY > 50) {
        if (activeSection === "hero") {
          transitionToAbout();
        } else if (activeSection === "about") {
          transitionToWork();
        } else if (activeSection === "work") {
          if (isWorkAtBottom()) {
            transitionToService();
          }
        } else if (activeSection === "service") {
          transitionToCompanies();
        } else if (activeSection === "companies") {
          transitionToCta();
        }
      } else if (diffY < -50) {
        if (activeSection === "about") {
          const scrollEl = aboutRef.current;
          if (!scrollEl || scrollEl.scrollTop <= 0) {
            transitionToHero();
          }
        } else if (activeSection === "work") {
          if (!workRef.current || workRef.current.scrollTop <= 0) {
            transitionToAbout();
          }
        } else if (activeSection === "service") {
          if (isServiceAtTop()) {
            transitionToWork();
          }
        } else if (activeSection === "companies") {
          transitionToService();
        } else if (activeSection === "cta") {
          if (isCtaAtTop()) {
            transitionToCompanies();
          }
        }
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
      container.addEventListener("touchstart", handleTouchStart, {
        passive: true,
      });
      container.addEventListener("touchend", handleTouchEnd, { passive: true });
    }

    return () => {
      if (container) {
        container.removeEventListener("wheel", handleWheel);
        container.removeEventListener("touchstart", handleTouchStart);
        container.removeEventListener("touchend", handleTouchEnd);
      }
    };
  }, [activeSection, loading]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail === "homework") transitionToAbout();
      if (detail === "work") transitionToWork();
      if (detail === "service") transitionToService();
      if (detail === "companies") transitionToCompanies();
      if (detail === "hero") transitionToHero();
      if (detail === "cta") transitionToCta();
    };
    window.addEventListener("goto-section", handler);
    return () => window.removeEventListener("goto-section", handler);
  }, [activeSection, loading]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen bg-[#FEFEFE] overflow-hidden shadow-none"
    >
      {showPreloader && (
        <Preloader
          onSlideUp={handlePreloaderSlideUp}
          onComplete={handlePreloaderSlideUp}
        />
      )}

      {!loading && <Navbar whiteLogo={activeSection === "hero"} />}

      <div id="hero-section" className="w-full h-full">
        <Hero
          active={activeSection === "hero" && heroEntranceActive}
          animationDelay={heroAnimationDelay}
          badge={hero.badge}
          title={hero.title}
          subtitle={hero.subtitle}
        />
      </div>

      <div
        ref={aboutRef}
        id="about-section"
        className="absolute top-full left-0 w-full h-full z-20 overflow-hidden bg-[#FEFEFE]"
        style={{ transform: "translate3d(0px, 0px, 0px)" }}
      >
        <About active={activeSection === "about"} />
      </div>

      <div
        ref={workRef}
        id="work-section"
        className="absolute top-full left-0 w-full h-full z-30 overflow-y-auto overflow-x-hidden bg-[#FEFEFE]"
        style={{ transform: "translate3d(0px, 0px, 0px)" }}
      >
        <HomeWork active={activeSection === "work"} />
      </div>

      <div
        ref={serviceRef}
        id="service-section"
        className="absolute top-full left-0 w-full h-full z-40 overflow-y-auto overflow-x-hidden bg-[#FEFEFE]"
        style={{ transform: "translate3d(0px, 0px, 0px)" }}
      >
        <HomeService
          active={activeSection === "service"}
          onGoToPreviousPage={transitionToWork}
          onGoToNextPage={transitionToCompanies}
        />
      </div>

      <div
        ref={companiesRef}
        id="companies-section"
        className="absolute top-full left-0 w-full h-full z-50 overflow-y-auto overflow-x-hidden bg-[#FEFEFE]"
        style={{ transform: "translate3d(0px, 0px, 0px)" }}
      >
        <HomeCompanies
          active={activeSection === "companies"}
          onGoToPreviousPage={transitionToService}
          onGoToNextPage={transitionToCta}
        />
      </div>

      <div
        ref={ctaRef}
        id="cta-section"
        className="absolute top-full left-0 w-full h-full z-[60] overflow-y-auto overflow-x-hidden bg-[#FEFEFE]"
        style={{ transform: "translate3d(0px, 0px, 0px)" }}
      >
        <Cta active={activeSection === "cta"} />
        <Footer />
      </div>
    </div>
  );
};

export default Home;
