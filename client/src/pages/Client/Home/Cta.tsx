import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { gsap } from "gsap";
import {
  Calendar,
  Clock,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import PhoneInput, { type Value } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import SectionHeader from "../../../components/SectionHeader";
import { apiRequest } from "../../../utils/api";
import { HOME_ITEM_ANIMATION_DELAY } from "./animationTiming";

interface CtaProps {
  active?: boolean;
  onAnimationStart?: () => void;
  onAnimationEnd?: () => void;
}

const inputClass =
  "cta-input w-full px-4 py-3 rounded-xl border border-zinc-200 text-base sm:text-sm md:text-lg lg:text-sm text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-zinc-400 transition-colors";

const labelClass =
  "text-xs sm:text-[13px] md:text-base lg:text-xs font-semibold text-zinc-800 tracking-wide";

const formatTime12h = (value: string) => {
  if (!value) return value;
  const [h, m] = value.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return value;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
};

const Cta = ({
  active = false,
  onAnimationStart,
  onAnimationEnd,
}: CtaProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const headerBadgeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const formCardRef = useRef<HTMLDivElement>(null);
  const hasBeenActiveRef = useRef(false);

  const [contactType, setContactType] = useState<"phone" | "email">("email");
  const [phone, setPhone] = useState<Value | undefined>();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [service, setService] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const contactValue = contactType === "email" ? email.trim() : phone || "";
    if (!name.trim() || !contactValue || !selectedDate || !selectedTime) {
      setFeedback({
        type: "error",
        message: "Please fill in your name, contact, date and time.",
      });
      return;
    }

    try {
      setSubmitting(true);
      await apiRequest("/appointments/public/book", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          contactType,
          contactValue,
          service: service.trim(),
          date: selectedDate,
          time: formatTime12h(selectedTime),
        }),
      });
      setFeedback({
        type: "success",
        message:
          "Your appointment request has been submitted. We will contact you soon.",
      });
      setName("");
      setEmail("");
      setPhone(undefined);
      setService("");
      setSelectedDate("");
      setSelectedTime("");
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err?.message || "Failed to submit. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  useLayoutEffect(() => {
    if (active) hasBeenActiveRef.current = true;
    if (!active && hasBeenActiveRef.current) return;

    const ctx = gsap.context(() => {
      const titleWords = titleRef.current?.querySelectorAll(".word") ?? [];

      /// Initial GSAP setup like HomeAbout
      gsap.set(headerBadgeRef.current, { opacity: 0 });
      gsap.set(titleWords, {
        y: 60,
        opacity: 0,
        scale: 1.3,
        transformOrigin: "center center",
      });
      gsap.set(subtitleRef.current, { y: 60, opacity: 0 });
      gsap.set(formCardRef.current, { y: 100, opacity: 0 });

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

      /// 1. blue badge opacity 0 -> 1
      tl.to(headerBadgeRef.current, { opacity: 1, duration: 0.4 })
        /// 2. Word reveal (y: 60 -> 0, opacity: 0 -> 1, scale: 1.3 -> 1) word-by-word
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
        /// 3. Subtitle animation
        .to(subtitleRef.current, { y: 0, opacity: 1, duration: 0.55 }, "-=0.4")
        /// 4. Form card slides up softly
        .to(formCardRef.current, { y: 0, opacity: 1, duration: 0.6 }, "-=0.4");
    }, containerRef);

    return () => ctx.revert();
  }, [active]);

  return (
    <div
      ref={containerRef}
      className="cta-root relative w-full bg-[#FEFEFE]"
    >
      {/* Laptop screens with a short viewport (e.g. MacBook Air): tighten the
          spacing so the whole form fits without scrolling. */}
      <style>{`
        @media (min-width: 1024px) and (max-height: 820px) {
          .cta-root { padding-bottom: 14px !important; }
          .cta-header { margin-bottom: 14px !important; }
          .cta-badge { margin-bottom: 4px !important; }
          .cta-title { font-size: 38px !important; }
          .cta-subtitle { margin-top: 6px !important; }
          .cta-card { padding: 20px 24px !important; }
          .cta-form { gap: 12px !important; }
          .cta-input { padding-top: 9px !important; padding-bottom: 9px !important; }
          .cta-submit { margin-top: 0 !important; padding-top: 11px !important; padding-bottom: 11px !important; }
        }
        @media (min-width: 1024px) and (max-height: 700px) {
          .cta-title { font-size: 30px !important; }
          .cta-header { margin-bottom: 10px !important; }
          .cta-card { padding: 14px 20px !important; }
          .cta-form { gap: 8px !important; }
          .cta-input { padding-top: 7px !important; padding-bottom: 7px !important; }
          .cta-submit { padding-top: 9px !important; padding-bottom: 9px !important; }
        }
      `}</style>

      {/* CTA content */}
      <div
        className="w-full flex flex-col justify-start items-center px-4 sm:px-6 md:px-10 pb-12 md:pb-16"
        style={{ paddingTop: "calc(var(--navbar-h) + var(--bullet-gap) + 1.5rem)" }}
      >
        {/* Header Container */}
        <SectionHeader
          animate={false}
          bullet="Expert Consultancy"
          title="Your Trusted Partner for Professional Solutions"
          subtitle="Providing reliable legal, tax and consultancy services tailored to your needs"
          badgeRef={headerBadgeRef}
          titleRef={titleRef}
          subtitleRef={subtitleRef}
          className="cta-header w-full max-w-3xl mb-5 sm:mb-6 md:mb-8"
        />

        {/* Form Card */}
        <div
          ref={formCardRef}
          className="cta-card w-full max-w-3xl shrink-0 bg-white border border-zinc-200/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.04)]"
        >
          <form
            onSubmit={handleSubmit}
            className="cta-form flex flex-col gap-4 md:gap-5"
          >
            {/* 1. Name */}
            <div className="flex flex-col gap-1.5 md:gap-2">
              <label className={labelClass}>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className={inputClass}
              />
            </div>

            {/* 2. Contact Method (Email // Number Toggle) */}
            <div className="flex flex-col gap-1.5 md:gap-2">
              <div className="flex items-center justify-between gap-3">
                <label className={labelClass}>
                  {contactType === "email" ? "Email Address" : "Phone Number"}
                </label>
                <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl text-xs md:text-sm shrink-0">
                  <button
                    type="button"
                    onClick={() => setContactType("email")}
                    className={`px-3 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                      contactType === "email"
                        ? "bg-white text-black shadow-sm"
                        : "text-zinc-500 hover:text-black"
                    }`}
                  >
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactType("phone")}
                    className={`px-3 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                      contactType === "phone"
                        ? "bg-white text-black shadow-sm"
                        : "text-zinc-500 hover:text-black"
                    }`}
                  >
                    Number
                  </button>
                </div>
              </div>

              {contactType === "phone" ? (
                <PhoneInput
                  international
                  defaultCountry="BD"
                  value={phone}
                  onChange={setPhone}
                  placeholder="Enter your phone number"
                  className="cta-input phone-input w-full px-4 py-3 rounded-xl border border-zinc-200 text-base sm:text-sm md:text-lg lg:text-sm focus-within:border-zinc-400 transition-colors"
                />
              ) : (
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className={inputClass}
                />
              )}
            </div>

            {/* 3. What service you want to take? (Textarea) */}
            <div className="flex flex-col gap-1.5 md:gap-2">
              <label className={labelClass}>
                What service you want to take?
              </label>
              <textarea
                rows={2}
                value={service}
                onChange={(e) => setService(e.target.value)}
                placeholder="Enter the service you need"
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* 4. Date & Time Pickers (stacked on phones, side by side from sm) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Date Picker */}
              <div className="flex flex-col gap-1.5 md:gap-2 min-w-0">
                <label className={`${labelClass} flex items-center gap-1.5`}>
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Date</span>
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className={`${inputClass} min-w-0 bg-white cursor-pointer`}
                />
              </div>

              {/* Time Picker */}
              <div className="flex flex-col gap-1.5 md:gap-2 min-w-0">
                <label className={`${labelClass} flex items-center gap-1.5`}>
                  <Clock className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Time</span>
                </label>
                <input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className={`${inputClass} min-w-0 bg-white cursor-pointer`}
                />
              </div>
            </div>

            {/* Feedback */}
            {feedback && (
              <div
                className={`flex items-start gap-2 p-3 rounded-xl text-xs md:text-sm border ${
                  feedback.type === "success"
                    ? "bg-blue-50 border-blue-200 text-blue-800"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                {feedback.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="cta-submit w-full mt-1 md:mt-2 py-3.5 bg-gradient-to-br from-white via-blue-100 to-blue-300 text-black border border-blue-200/60 font-medium text-sm md:text-lg lg:text-sm rounded-xl hover:via-blue-200 hover:to-blue-400 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{submitting ? "Submitting..." : "Submit"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Cta;
