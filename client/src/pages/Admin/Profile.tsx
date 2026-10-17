import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiRequest } from "../../utils/api";
import {
  User,
  Mail,
  Phone,
  Lock,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from "lucide-react";

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<any>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Signup code (for Admin role only)
  const [signupCode, setSignupCode] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);
  const [codeMessage, setCodeMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await apiRequest("/auth/me");
      setProfile(res.user);
      setName(res.user.name || "");
      setPhone(res.user.phone || "");
      if (res.signupCode) {
        setSignupCode(res.signupCode);
      }
    } catch (err: any) {
      setError("Failed to load profile details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (newPassword && newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    try {
      setSaveLoading(true);
      const body: any = { name, phone };
      if (newPassword) {
        body.currentPassword = currentPassword;
        body.newPassword = newPassword;
      }

      const res = await apiRequest("/team/profile", {
        method: "PUT",
        body: JSON.stringify(body),
      });

      setMessage(res.message || "Profile updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      fetchProfile();
    } catch (err: any) {
      setError(err.message || "Error updating profile.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleUpdateSignupCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeMessage("");
    setError("");

    try {
      setCodeLoading(true);
      const res = await apiRequest("/team/signup-code", {
        method: "PUT",
        body: JSON.stringify({ signupCode }),
      });
      setCodeMessage(res.message || "Signup code updated successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to update signup code.");
    } finally {
      setCodeLoading(false);
    }
  };

  return (
    <AdminLayout
      title="Profile & Security"
      subtitle="Manage your personal credentials, contact info, and security codes"
    >
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {message && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center gap-3 text-blue-700 text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-700 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* User Details & Password Form */}
          <div className="bg-white border border-zinc-200/80 rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 pb-6 border-b border-zinc-100">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
                {name ? name[0].toUpperCase() : "U"}
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900">
                  General Information
                </h3>
                <p className="text-xs text-zinc-500">
                  Role:{" "}
                  <span className="font-semibold uppercase text-blue-700">
                    {profile?.role}
                  </span>
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdateProfile} className="mt-6 space-y-5">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-50/60 border border-zinc-200 rounded-xl text-sm text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Email (fixed) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2">
                  Email Address (Unchangeable)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="email"
                    disabled
                    value={profile?.email || ""}
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-100 border border-zinc-200 rounded-xl text-sm text-zinc-500 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-50/60 border border-zinc-200 rounded-xl text-sm text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Change Password Section */}
              <div className="pt-6 border-t border-zinc-100">
                <h4 className="text-sm font-bold text-zinc-900 mb-1">
                  Change Password
                </h4>
                <p className="text-xs text-zinc-500 mb-4">
                  Leave blank if you do not wish to change your password.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Current Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Required only if setting new password"
                        className="w-full pl-10 pr-4 py-2.5 bg-zinc-50/60 border border-zinc-200 rounded-xl text-sm text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-2.5 bg-zinc-50/60 border border-zinc-200 rounded-xl text-sm text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-2.5 bg-zinc-50/60 border border-zinc-200 rounded-xl text-sm text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saveLoading}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-sm shadow-blue-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {saveLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Profile Changes</span>
              </button>
            </form>
          </div>

          {/* Admin Exclusive: Signup Code Configuration */}
          {profile?.role === "admin" && (
            <div className="bg-white border border-blue-200/80 rounded-3xl p-6 sm:p-8 shadow-xs">
              <div className="flex items-center gap-3 pb-5 border-b border-zinc-100">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">
                    Registration Signup Code
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Only active Administrators can view or update the system signup code.
                  </p>
                </div>
              </div>

              {codeMessage && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{codeMessage}</span>
                </div>
              )}

              <form onSubmit={handleUpdateSignupCode} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2">
                    Current Signup Secret Code
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600" />
                    <input
                      type="text"
                      required
                      value={signupCode}
                      onChange={(e) => setSignupCode(e.target.value)}
                      placeholder="#CC-2002"
                      className="w-full pl-10 pr-4 py-2.5 bg-blue-50/30 border border-blue-200 rounded-xl text-sm font-mono tracking-wider text-blue-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1.5">
                    Anyone attempting to register at <code>/admin/signup</code> must enter this exact code.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={codeLoading}
                  className="px-5 py-2.5 bg-zinc-900 hover:bg-black text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {codeLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Update Signup Code</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
};

export default Profile;
