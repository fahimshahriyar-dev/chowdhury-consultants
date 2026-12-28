import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiRequest } from "../../utils/api";
import {
  PhoneCall,
  Mail,
  Phone,
  MapPin,
  Share2,
  Building,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Navigation,
  Video,
} from "lucide-react";

interface ContactData {
  emails: string[];
  phones: string[];
  addresses: string[];
  facebookUrl: string;
  whatsappUrl: string;
  buildingImage: string;
  buildingVideo?: string;
  findUsAddress: string;
}

const Contact: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [emails, setEmails] = useState<string[]>([]);
  const [newEmail, setNewEmail] = useState("");

  const [phones, setPhones] = useState<string[]>([]);
  const [newPhone, setNewPhone] = useState("");

  const [addresses, setAddresses] = useState<string[]>([]);
  const [newAddress, setNewAddress] = useState("");

  const [facebookUrl, setFacebookUrl] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const [buildingImage, setBuildingImage] = useState("");
  const [buildingImageFile, setBuildingImageFile] = useState<File | null>(null);
  const [buildingVideo, setBuildingVideo] = useState("");
  const [buildingVideoFile, setBuildingVideoFile] = useState<File | null>(null);

  // Dedicated single address for Find Us (Hero.tsx findus link)
  const [findUsAddress, setFindUsAddress] = useState("");
  const [savingFindUs, setSavingFindUs] = useState(false);
  const [findUsMessage, setFindUsMessage] = useState("");

  const fetchContact = async () => {
    try {
      setLoading(true);
      const data: ContactData = await apiRequest("/contact");
      setEmails(data.emails || []);
      setPhones(data.phones || []);
      setAddresses(data.addresses || []);
      setFacebookUrl(data.facebookUrl || "");
      setWhatsappUrl(data.whatsappUrl || "");
      setBuildingImage(data.buildingImage || "");
      setBuildingVideo(data.buildingVideo || "");
      setFindUsAddress(data.findUsAddress || "");
    } catch (err: any) {
      setError("Failed to load contact information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContact();
  }, []);

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("emails", JSON.stringify(emails));
      formData.append("phones", JSON.stringify(phones));
      formData.append("addresses", JSON.stringify(addresses));
      formData.append("facebookUrl", facebookUrl);
      formData.append("whatsappUrl", whatsappUrl);
      formData.append("imageUrl", buildingImage);
      formData.append("videoUrl", buildingVideo);

      if (buildingImageFile) {
        formData.append("buildingImage", buildingImageFile);
      }
      if (buildingVideoFile) {
        formData.append("buildingVideo", buildingVideoFile);
      }

      const res = await apiRequest("/contact", {
        method: "PUT",
        body: formData,
      });

      setMessage("Contact details, social links, and building media updated successfully!");
      setBuildingImage(res.buildingImage || "");
      setBuildingVideo(res.buildingVideo || "");
      setBuildingImageFile(null);
      setBuildingVideoFile(null);
    } catch (err: any) {
      setError(err.message || "Failed to update contact information.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFindUs = async (e: React.FormEvent) => {
    e.preventDefault();
    setFindUsMessage("");
    setError("");

    try {
      setSavingFindUs(true);
      const res = await apiRequest("/contact/findus", {
        method: "PUT",
        body: JSON.stringify({ findUsAddress }),
      });
      setFindUsMessage(res.message || "Find Us address updated!");
    } catch (err: any) {
      setError(err.message || "Failed to update Find Us address.");
    } finally {
      setSavingFindUs(false);
    }
  };

  return (
    <AdminLayout
      title="Contact & Location"
      subtitle="Manage footer emails, phone numbers, addresses, social channels, building image, and the Hero 'Find Us' location."
    >
      {message && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between text-blue-800 text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage("")} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between text-red-800 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError("")} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Section 1: General Contact & Footer Info */}
          <div className="bg-white border border-zinc-200/80 rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="pb-5 border-b border-zinc-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900">
                  Footer Contact Information
                </h3>
                <p className="text-xs text-zinc-500">
                  Updates emails, phone numbers, addresses, Facebook & WhatsApp links, and building photo
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveGeneral} className="mt-6 space-y-6">
              {/* Emails */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-zinc-400" />
                  <span>Email Addresses ({emails.length})</span>
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {emails.map((email, i) => (
                    <div
                      key={i}
                      className="px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 flex items-center gap-2"
                    >
                      <span>{email}</span>
                      <button
                        type="button"
                        onClick={() => setEmails((prev) => prev.filter((_, idx) => idx !== i))}
                        className="text-zinc-400 hover:text-red-600 font-bold cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 max-w-md">
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="add-email@chowdhury.com"
                    className="flex-1 px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newEmail.trim() && !emails.includes(newEmail.trim())) {
                        setEmails((prev) => [...prev, newEmail.trim()]);
                        setNewEmail("");
                      }
                    }}
                    className="px-4 py-2 bg-zinc-800 text-white rounded-xl text-xs font-semibold hover:bg-black cursor-pointer"
                  >
                    Add Email
                  </button>
                </div>
              </div>

              {/* Phone Numbers */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-zinc-400" />
                  <span>Phone Numbers ({phones.length})</span>
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {phones.map((phone, i) => (
                    <div
                      key={i}
                      className="px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 flex items-center gap-2"
                    >
                      <span>{phone}</span>
                      <button
                        type="button"
                        onClick={() => setPhones((prev) => prev.filter((_, idx) => idx !== i))}
                        className="text-zinc-400 hover:text-red-600 font-bold cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 max-w-md">
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="01711-426173"
                    className="flex-1 px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newPhone.trim() && !phones.includes(newPhone.trim())) {
                        setPhones((prev) => [...prev, newPhone.trim()]);
                        setNewPhone("");
                      }
                    }}
                    className="px-4 py-2 bg-zinc-800 text-white rounded-xl text-xs font-semibold hover:bg-black cursor-pointer"
                  >
                    Add Phone
                  </button>
                </div>
              </div>

              {/* Physical Addresses */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-zinc-400" />
                  <span>Physical Office Addresses ({addresses.length})</span>
                </label>
                <div className="space-y-2 mb-2">
                  {addresses.map((addr, i) => (
                    <div
                      key={i}
                      className="p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 flex items-start justify-between gap-3"
                    >
                      <span className="leading-relaxed">{addr}</span>
                      <button
                        type="button"
                        onClick={() => setAddresses((prev) => prev.filter((_, idx) => idx !== i))}
                        className="text-zinc-400 hover:text-red-600 font-bold text-sm cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <textarea
                    rows={2}
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    placeholder="Eastern Mansion, Room # 3/7 (3rd Floor), 67/9 Pioneer Road, Kakrail, Dhaka-1000"
                    className="flex-1 p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 resize-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newAddress.trim()) {
                        setAddresses((prev) => [...prev, newAddress.trim()]);
                        setNewAddress("");
                      }
                    }}
                    className="px-4 py-2 bg-zinc-800 text-white rounded-xl text-xs font-semibold hover:bg-black self-end cursor-pointer"
                  >
                    Add Address
                  </button>
                </div>
              </div>

              {/* Social Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-zinc-100">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5 flex items-center gap-2">
                    <Share2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>Facebook Page URL</span>
                  </label>
                  <input
                    type="url"
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                    placeholder="https://facebook.com/..."
                    className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5 flex items-center gap-2">
                    <Share2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>WhatsApp Chat URL / Phone Link</span>
                  </label>
                  <input
                    type="url"
                    value={whatsappUrl}
                    onChange={(e) => setWhatsappUrl(e.target.value)}
                    placeholder="https://api.whatsapp.com/..."
                    className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Building Image */}
              <div className="pt-3 border-t border-zinc-100">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5 flex items-center gap-2">
                  <Building className="w-4 h-4 text-zinc-400" />
                  <span>Company Building Image (High Quality Cloudinary Auto-Compression)</span>
                </label>
                <div className="flex items-center gap-4">
                  {buildingImage && (
                    <img
                      src={buildingImage}
                      alt="Building"
                      className="w-20 h-24 rounded-xl object-cover border border-zinc-200"
                    />
                  )}
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setBuildingImageFile(e.target.files[0]);
                        }
                      }}
                      className="text-xs text-zinc-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                    />
                    <p className="text-[10px] text-zinc-400 mt-1">
                      Updates the company building photograph rendered on the footer.
                    </p>
                  </div>
                </div>
              </div>

              {/* Building Video */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5 flex items-center gap-2">
                  <Video className="w-4 h-4 text-zinc-400" />
                  <span>Company Building Video (High Quality Cloudinary Auto-Compression)</span>
                </label>
                <div className="flex items-center gap-4">
                  {buildingVideo && (
                    <video
                      src={buildingVideo}
                      controls
                      muted
                      className="w-20 h-24 rounded-xl object-cover border border-zinc-200 bg-black"
                    />
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setBuildingVideoFile(e.target.files[0]);
                        }
                      }}
                      className="text-xs text-zinc-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                    />
                    <p className="text-[10px] text-zinc-400 mt-1">
                      MP4, WEBM, MOV. Shown on the footer instead of the photo when uploaded.
                    </p>
                    {buildingVideoFile && (
                      <div className="mt-2 flex items-center gap-2 text-[10px] text-blue-800 bg-blue-50 border border-blue-200 rounded-lg px-2 py-1">
                        <span className="truncate max-w-[180px]">{buildingVideoFile.name}</span>
                        <button
                          type="button"
                          onClick={() => setBuildingVideoFile(null)}
                          className="text-blue-700 hover:text-red-600 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    )}
                    {buildingVideo && (
                      <button
                        type="button"
                        onClick={() => {
                          setBuildingVideo("");
                          setBuildingVideoFile(null);
                        }}
                        className="mt-2 text-[10px] font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        Remove video
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-sm shadow-blue-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Footer & Contact Changes</span>
              </button>
            </form>
          </div>

          {/* Section 2: Find Us Address (Updates Hero.tsx Find Us button) */}
          <div className="bg-white border border-blue-200/80 rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="pb-5 border-b border-zinc-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <Navigation className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900">
                  Hero Section "Find Us" Address
                </h3>
                <p className="text-xs text-zinc-500">
                  Only 1 official address can be configured here. When users click "Find Us" in the Hero section, this address is opened in Google Maps.
                </p>
              </div>
            </div>

            {findUsMessage && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{findUsMessage}</span>
              </div>
            )}

            <form onSubmit={handleSaveFindUs} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2">
                  Official Google Maps Pin Address
                </label>
                <textarea
                  rows={2}
                  required
                  value={findUsAddress}
                  onChange={(e) => setFindUsAddress(e.target.value)}
                  placeholder="Eastern Mansion, Room # 3/7 (3rd Floor), 67/9 Pioneer Road, Kakrail, Dhaka-1000"
                  className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingFindUs}
                className="px-5 py-2.5 bg-zinc-900 hover:bg-black text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {savingFindUs && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Update Hero Find Us Link</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default Contact;
