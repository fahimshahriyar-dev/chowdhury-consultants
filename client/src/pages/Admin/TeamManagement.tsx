import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiRequest, getStoredUser } from "../../utils/api";
import {
  Shield,
  Trash2,
  Crown,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Mail,
  Phone,
} from "lucide-react";

interface TeamMember {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "moderator";
  createdAt: string;
}

const TeamManagement: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(getStoredUser());
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const [teamData, meData] = await Promise.all([
        apiRequest("/team/team"),
        apiRequest("/auth/me"),
      ]);
      setTeam(teamData);
      setCurrentUser(meData.user);
      localStorage.setItem("cc_admin_user", JSON.stringify(meData.user));
    } catch (err: any) {
      setError("Failed to load team members.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  // Transfer Admin role to a Moderator
  const handleTransferAdmin = async (targetUser: TeamMember) => {
    if (
      !confirm(
        `Are you sure you want to transfer the primary Administrator role to ${targetUser.name}? You will automatically become a Moderator.`
      )
    ) {
      return;
    }

    try {
      setActionLoading(true);
      setMessage("");
      setError("");

      const res = await apiRequest("/team/team/transfer-admin", {
        method: "PUT",
        body: JSON.stringify({ targetUserId: targetUser._id }),
      });

      setMessage(res.message || "Admin role transferred successfully!");
      fetchTeam();
    } catch (err: any) {
      setError(err.message || "Failed to transfer admin role.");
    } finally {
      setActionLoading(false);
    }
  };

  // Remove a moderator (Admin only)
  const handleRemoveMember = async (targetUser: TeamMember) => {
    if (!confirm(`Are you sure you want to remove ${targetUser.name} from the team?`)) {
      return;
    }

    try {
      setActionLoading(true);
      setMessage("");
      setError("");

      await apiRequest(`/team/team/${targetUser._id}`, {
        method: "DELETE",
      });

      setMessage("Team member removed successfully.");
      fetchTeam();
    } catch (err: any) {
      setError(err.message || "Failed to remove member.");
    } finally {
      setActionLoading(false);
    }
  };

  const isAdmin = currentUser?.role === "admin";

  return (
    <AdminLayout
      title="Team & Role Management"
      subtitle="Manage administrators and moderators. 1st signup is Admin; admins can promote moderators and moderators cannot remove admins."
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

      {/* Role explanation cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="p-5 bg-white border border-blue-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center gap-2 text-blue-800 font-bold text-sm mb-1.5">
            <Crown className="w-4 h-4 text-blue-600" />
            <span>Administrator Privileges</span>
          </div>
          <p className="text-xs text-zinc-600 leading-relaxed">
            The 1st user who registered is the active Admin. Admin can update the system signup code, promote any moderator to admin (automatically stepping down to moderator), and remove moderators.
          </p>
        </div>

        <div className="p-5 bg-white border border-blue-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center gap-2 text-blue-800 font-bold text-sm mb-1.5">
            <Shield className="w-4 h-4 text-blue-600" />
            <span>Moderator Privileges</span>
          </div>
          <p className="text-xs text-zinc-600 leading-relaxed">
            All users registered after the 1st user are Moderators. Moderators can manage meetings, portfolio works, hero content, services, clients, and contacts, but cannot view/change the signup code or remove an Admin.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : (
        <div className="bg-white border border-zinc-200/80 rounded-3xl shadow-xs overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
            <h3 className="text-base font-bold text-zinc-900">
              Active Team Members ({team.length})
            </h3>
            <span className="text-xs text-zinc-500">
              Your Current Role:{" "}
              <strong className="uppercase text-blue-700">{currentUser?.role}</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50/70 border-b border-zinc-200/80 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  <th className="py-3.5 px-6">Staff Member</th>
                  <th className="py-3.5 px-6">Phone Number</th>
                  <th className="py-3.5 px-6">Role</th>
                  <th className="py-3.5 px-6">Joined Date</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-xs text-zinc-700">
                {team.map((member) => {
                  const isSelf = member._id === currentUser?._id || member.email === currentUser?.email;
                  const isMemberAdmin = member.role === "admin";

                  return (
                    <tr key={member._id} className="hover:bg-zinc-50/50 transition-colors">
                      {/* Name & Email */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                              isMemberAdmin
                                ? "bg-blue-100 text-blue-800 border border-blue-200"
                                : "bg-blue-50 text-blue-800 border border-blue-200"
                            }`}
                          >
                            {member.name ? member.name[0].toUpperCase() : "U"}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 font-bold text-zinc-900">
                              <span>{member.name}</span>
                              {isSelf && (
                                <span className="text-[10px] bg-zinc-200/80 text-zinc-700 px-1.5 py-0.2 rounded font-normal">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-zinc-500 mt-0.5">
                              <Mail className="w-3 h-3" />
                              <span>{member.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5 text-zinc-700">
                          <Phone className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{member.phone}</span>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            isMemberAdmin
                              ? "bg-blue-100 text-blue-800 border border-blue-200"
                              : "bg-blue-50 text-blue-800 border border-blue-200"
                          }`}
                        >
                          {isMemberAdmin && <Crown className="w-3 h-3 text-blue-700" />}
                          <span>{member.role}</span>
                        </span>
                      </td>

                      {/* Joined Date */}
                      <td className="py-4 px-6 text-zinc-500 text-[11px]">
                        {new Date(member.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* If current user is Admin, they can promote a moderator to Admin */}
                          {isAdmin && !isMemberAdmin && (
                            <button
                              onClick={() => handleTransferAdmin(member)}
                              disabled={actionLoading}
                              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                              title="Make this moderator the Administrator"
                            >
                              <Crown className="w-3.5 h-3.5" />
                              <span>Make Admin</span>
                            </button>
                          )}

                          {/* Only Admin can delete moderators (never active admin) */}
                          {isAdmin && !isMemberAdmin && (
                            <button
                              onClick={() => handleRemoveMember(member)}
                              disabled={actionLoading}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Remove moderator"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}

                          {/* Moderators cannot remove or promote */}
                          {!isAdmin && (
                            <span className="text-[11px] text-zinc-400 italic">
                              {isMemberAdmin ? "Active Admin" : "Moderator"}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default TeamManagement;
