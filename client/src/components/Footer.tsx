import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import buildingImg from "../assets/images/building.jpg";
import { apiRequest } from "../utils/api";

// lg and up: render the footer at a fixed 1920px design width and scale it
// uniformly with the viewport, so the layout stays identical on every screen.
const DESIGN_W = 1920;
const LG_QUERY = "(min-width: 1024px)";

interface ContactData {
  emails: string[];
  phones: string[];
  addresses: string[];
  buildingImage: string;
  buildingVideo: string;
}

// Fallback values shown until the database data loads
const DEFAULT_CONTACT: ContactData = {
  emails: ["chowdhury_con@yahoo.com", "shahidul.chowdhury7@gmail.com"],
  phones: ["01711-426173", "01971-426173", "01917-929066", "0191-1803111"],
  addresses: [
    "Eastern Mansion, Room # 3/7 (3rd Floor), 67/9 Pioneer Road, Kakrail, Dhaka-1000",
  ],
  buildingImage: buildingImg,
  buildingVideo: "",
};

const Footer = () => {
  const [contact, setContact] = useState<ContactData>(DEFAULT_CONTACT);

  useEffect(() => {
    apiRequest("/contact")
      .then((res) => {
        if (!res) return;
        setContact((prev) => ({
          emails: res.emails && res.emails.length > 0 ? res.emails : prev.emails,
          phones: res.phones && res.phones.length > 0 ? res.phones : prev.phones,
          addresses:
            res.addresses && res.addresses.length > 0
              ? res.addresses
              : prev.addresses,
          buildingImage: res.buildingImage || prev.buildingImage,
          buildingVideo: res.buildingVideo || "",
        }));
      })
      .catch(() => {});
  }, []);

  const footerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [isLg, setIsLg] = useState<boolean>(
    typeof window !== "undefined" && window.matchMedia(LG_QUERY).matches,
  );
  const [scale, setScale] = useState(1);
  const [stageH, setStageH] = useState(0);

  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const mq = window.matchMedia(LG_QUERY);
    const update = () => {
      setIsLg(mq.matches);
      if (!mq.matches) {
        setScale(1);
        setStageH(0);
        return;
      }
      setScale(Math.max(0.5, footer.clientWidth / DESIGN_W));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(footer);
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useLayoutEffect(() => {
    if (!isLg) return;
    const stage = stageRef.current;
    if (!stage) return;

    const measure = () => setStageH(stage.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [isLg]);

  const panel = (
    <div className="w-full bg-[#F5F5F7] rounded-3xl p-8 md:p-12 flex flex-col justify-between min-h-[320px]">
        {/* Top & Middle Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Top Left Logo */}
          <div className="md:col-span-4">
            <Link to="/" className="inline-block">
              <span className="text-xl md:text-2xl font-bold tracking-tight text-black uppercase">
                Chowdhury Consultants
              </span>
            </Link>
            <p className="mt-3 text-xs md:text-sm text-zinc-600 leading-relaxed max-w-xs">
              Trusted tax, legal & corporate advisory services. Building long-term
              trust with clients across Bangladesh and beyond for over 26 years.
            </p>
          </div>

          {/* Quick Links Sections in Middle/Right */}
          <div className="md:col-span-8 flex flex-wrap justify-end gap-10 lg:gap-16">
            {/* 1. COMPANY */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold tracking-wider text-black uppercase mb-1">
                COMPANY
              </h3>
              <Link
                to="/about"
                className="text-xs md:text-sm text-zinc-600 hover:text-black transition-colors"
              >
                About Us
              </Link>
              <Link
                to="/services"
                className="text-xs md:text-sm text-zinc-600 hover:text-black transition-colors"
              >
                Our Services
              </Link>
              <Link
                to="/clients"
                className="text-xs md:text-sm text-zinc-600 hover:text-black transition-colors"
              >
                Our Clients
              </Link>
            </div>

            {/* 2. LEGAL */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold tracking-wider text-black uppercase mb-1">
                LEGAL
              </h3>
              <Link
                to="/terms"
                className="text-xs md:text-sm text-zinc-600 hover:text-black transition-colors"
              >
                Terms and conditions
              </Link>
              <Link
                to="/privacy"
                className="text-xs md:text-sm text-zinc-600 hover:text-black transition-colors"
              >
                Privacy policy
              </Link>
            </div>

            {/* 3. CONTACT US */}
            <div className="flex flex-col gap-3 w-full sm:w-[260px] shrink-0 break-words">
              <h3 className="text-xs font-bold tracking-wider text-black uppercase mb-1">
                CONTACT US
              </h3>
              <div className="flex flex-col gap-1 text-xs md:text-sm text-zinc-600">
                {contact.emails.map((email, i) => (
                  <a
                    key={i}
                    href={`mailto:${email}`}
                    className="hover:text-black transition-colors"
                  >
                    {email}
                  </a>
                ))}
              </div>

              <div className="flex flex-col gap-1 text-xs md:text-sm text-zinc-600 mt-2">
                {contact.phones.map((phone, i) => (
                  <a
                    key={i}
                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                    className="hover:text-black transition-colors"
                  >
                    {phone}
                  </a>
                ))}
              </div>

              <p className="text-xs md:text-sm text-zinc-600 leading-relaxed">
                {contact.addresses.map((addr, i) => (
                  <span key={i} className="block">
                    {addr}
                  </span>
                ))}
              </p>
            </div>
            <div className="flex items-start justify-end">
              {contact.buildingVideo ? (
                <video
                  src={contact.buildingVideo}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-[270px] h-[320px] object-cover rounded-lg border border-zinc-200"
                />
              ) : (
                <img
                  src={contact.buildingImage || buildingImg}
                  alt="Building"
                  className="w-[270px] h-[320px] object-cover rounded-lg border border-zinc-200"
                />
              )}
            </div>
          </div>
        </div>

        {/* Bottom Left Copyright */}
        <div className="pt-12 mt-8 border-t border-zinc-200/60 flex items-center justify-between text-xs text-zinc-500">
          <p>© 2026 Chowdhury Consultants. All Rights Reserved.</p>
        </div>
      </div>
  );

  return (
    <footer
      ref={footerRef}
      className={
        isLg
          ? "relative w-full bg-[#FEFEFE] overflow-hidden"
          : "w-full bg-[#FEFEFE] px-4 md:px-12 pt-2 pb-4 md:pb-6"
      }
      style={isLg ? { height: stageH * scale } : undefined}
    >
      <div
        ref={stageRef}
        className={
          isLg
            ? "absolute top-0 left-0 origin-top-left px-12 pt-2 pb-6"
            : "w-full"
        }
        style={
          isLg ? { width: DESIGN_W, transform: `scale(${scale})` } : undefined
        }
      >
        {panel}
      </div>
    </footer>
  );
};

export default Footer;
