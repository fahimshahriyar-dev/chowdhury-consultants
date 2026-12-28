import React, { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

export interface SectionHeaderProps {
  /** Optional bullet badge text shown above the title */
  bullet?: React.ReactNode;
  /** Main title string or ReactNode */
  title: string | React.ReactNode;
  /** Optional subtitle string or ReactNode */
  subtitle?: React.ReactNode;
  /** Ref for the badge container (for external GSAP animation targeting if needed) */
  badgeRef?: React.Ref<HTMLDivElement>;
  /** Ref for the title element or its wrapper */
  titleRef?: React.Ref<HTMLHeadingElement>;
  /** Ref for the subtitle element */
  subtitleRef?: React.Ref<HTMLParagraphElement>;
  /** Whether to trigger the entrance animation automatically (defaults to true) */
  animate?: boolean;
  /** Active trigger for page/section transitions (defaults to true) */
  active?: boolean;
  /** Callback when animation starts */
  onAnimationStart?: () => void;
  /** Callback when animation ends */
  onAnimationEnd?: () => void;
  /** Whether to split string title into animated word spans with class "word" (defaults to true) */
  splitWords?: boolean;
  /** Custom class for individual word span (defaults to "word") */
  wordClassName?: string;
  /** Container outer class name */
  className?: string;
  /** Extra class name for bullet badge */
  badgeClassName?: string;
  /** Extra class name for title */
  titleClassName?: string;
  /** Extra class name for subtitle */
  subtitleClassName?: string;
  /** Light theme (white text) for dark backgrounds like Hero */
  darkTheme?: boolean;
  /** Inline styles */
  style?: React.CSSProperties;
}

/**
 * Global standardized typography classes for all section headers:
 * - Bullet: text-xs sm:text-sm md:text-base font-medium
 * - Title: text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-tight max-w-5xl
 *   (on lg screens with a short viewport, e.g. MacBook Air, it drops to 2.5rem)
 * - Subtitle: text-xs sm:text-sm md:text-base font-normal leading-relaxed max-w-2xl
 */
export const SECTION_BADGE_BASE =
  "section-badge flex items-center justify-center gap-2 font-medium text-xs sm:text-sm md:text-base mb-2 md:mb-3";
export const SECTION_TITLE_BASE =
  "section-title text-3xl sm:text-4xl md:text-5xl [@media(min-width:1024px)_and_(max-height:820px)]:text-[2.5rem] font-semibold tracking-tight leading-tight text-center max-w-5xl flex flex-wrap items-center justify-center gap-x-2 sm:gap-x-3 md:gap-x-4";
export const SECTION_SUBTITLE_BASE =
  "section-subtitle mt-2.5 md:mt-3 text-xs sm:text-sm md:text-base leading-relaxed max-w-2xl text-center font-normal";

const SectionHeader = forwardRef<HTMLDivElement, SectionHeaderProps>(
  (
    {
      bullet,
      title,
      subtitle,
      badgeRef,
      titleRef,
      subtitleRef,
      animate = true,
      active = true,
      onAnimationStart,
      onAnimationEnd,
      splitWords = true,
      wordClassName = "word",
      className = "",
      badgeClassName = "",
      titleClassName = "",
      subtitleClassName = "",
      darkTheme = false,
      style,
    },
    ref,
  ) => {
    const rootContainerRef = useRef<HTMLDivElement>(null);
    const localBadgeRef = useRef<HTMLDivElement>(null);
    const localTitleRef = useRef<HTMLHeadingElement>(null);
    const localSubtitleRef = useRef<HTMLParagraphElement>(null);

    // Forward outer ref to root container
    useImperativeHandle(ref, () => rootContainerRef.current as HTMLDivElement);

    // Sync external refs if passed
    useImperativeHandle(badgeRef, () => localBadgeRef.current as HTMLDivElement);
    useImperativeHandle(titleRef, () => localTitleRef.current as HTMLHeadingElement);
    useImperativeHandle(subtitleRef, () => localSubtitleRef.current as HTMLParagraphElement);

    // Standardized GSAP animation for bulletpoint, title, and subtitle
    useLayoutEffect(() => {
      if (!animate) return;

      const badgeEl = localBadgeRef.current;
      const titleEl = localTitleRef.current;
      const subtitleEl = localSubtitleRef.current;

      const words = titleEl
        ? titleEl.querySelectorAll<HTMLElement>(`.${wordClassName}`)
        : [];

      // Initial state
      if (badgeEl) gsap.set(badgeEl, { opacity: 0, y: 0 });
      if (words.length > 0) {
        gsap.set(words, {
          y: 60,
          opacity: 0,
          scale: 1.3,
          transformOrigin: "center center",
        });
      } else if (titleEl) {
        gsap.set(titleEl, { y: 40, opacity: 0 });
      }
      if (subtitleEl) gsap.set(subtitleEl, { y: 60, opacity: 0 });

      if (!active) return;

      onAnimationStart?.();

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          onAnimationEnd?.();
        },
      });

      // 1. Bullet badge fade in
      if (badgeEl) {
        tl.to(badgeEl, { opacity: 1, duration: 0.4 });
      }

      // 2. Title word by word entrance (with scale 1.3 -> 1)
      if (words.length > 0) {
        tl.to(
          words,
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.55,
            stagger: 0.07,
            ease: "power3.out",
          },
          badgeEl ? "-=0.2" : "0",
        );
      } else if (titleEl) {
        tl.to(
          titleEl,
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power3.out",
          },
          badgeEl ? "-=0.2" : "0",
        );
      }

      // 3. Subtitle entrance
      if (subtitleEl) {
        tl.to(
          subtitleEl,
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power3.out",
          },
          "-=0.4",
        );
      }

      return () => {
        tl.kill();
      };
    }, [animate, active, title, subtitle, bullet, wordClassName]);

    const renderTitle = () => {
      if (typeof title === "string" && splitWords) {
        return title.split(" ").map((word, i) => (
          <span key={i} className="inline-block pb-1">
            <span
              className={`${wordClassName} inline-block will-change-transform`}
            >
              {word}
            </span>
          </span>
        ));
      }
      return title;
    };

    return (
      <div
        ref={rootContainerRef}
        style={style}
        className={`section-header text-center flex flex-col items-center ${className}`}
      >
        {/* 1. Bullet / Badge */}
        {bullet && (
          <div
            ref={localBadgeRef}
            className={`${SECTION_BADGE_BASE} ${
              darkTheme ? "text-white" : "text-[#3B82F6]"
            } ${badgeClassName}`}
          >
            {typeof bullet === "string" ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#3B82F6] inline-block shrink-0" />
                <span>{bullet}</span>
              </>
            ) : (
              bullet
            )}
          </div>
        )}

        {/* 2. Main Title */}
        <h1
          ref={localTitleRef}
          className={`${SECTION_TITLE_BASE} ${
            darkTheme ? "text-white" : "text-black"
          } ${titleClassName}`}
        >
          {renderTitle()}
        </h1>

        {/* 3. Subtitle */}
        {subtitle && (
          <p
            ref={localSubtitleRef}
            className={`${SECTION_SUBTITLE_BASE} ${
              darkTheme ? "text-zinc-300" : "text-zinc-500"
            } ${subtitleClassName}`}
          >
            {subtitle}
          </p>
        )}
      </div>
    );
  },
);

SectionHeader.displayName = "SectionHeader";

export default SectionHeader;