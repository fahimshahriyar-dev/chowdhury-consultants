import React, { Fragment, useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiRequest } from "../../utils/api";
import {
  Calendar,
  Clock,
  Mail,
  Phone,
  CheckCircle2,
  Trash2,
  Edit2,
  Plus,
  RotateCcw,
  AlertCircle,
  AlertTriangle,
  ChevronDown,
  Filter,
  Check,
  X,
  Loader2,
  ArchiveRestore,
} from "lucide-react";

interface AppointmentItem {
  _id: string;
  contactType?: "email" | "phone";
  contactValue?: string;
  name?: string;
  service?: string;
  date: string;
  time: string;
  completed: boolean;
  isDeleted: boolean;
  deletedAt?: string;
  createdAt: string;
}

const formatDateTime = (value?: string | null) => {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const DetailItem = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div>
    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
      {label}
    </p>
    <div className="text-xs font-medium text-zinc-800">{value}</div>
  </div>
);

const Meetings: React.FC = () => {
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTrashView, setIsTrashView] = useState(false);

  // Delete confirmation popup
  const [deleteTarget, setDeleteTarget] = useState<AppointmentItem | null>(null);
  const [deletePermanent, setDeletePermanent] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Expanded details row
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filters
  const [filterCompleted, setFilterCompleted] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<string>("newest");

  // Modal State for Add / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [formName, setFormName] = useState("");
  const [formService, setFormService] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("");
  const [formCompleted, setFormCompleted] = useState(false);

  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState("");
  const [error, setError] = useState("");

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      let query = `?trash=${isTrashView ? "true" : "false"}`;
      if (filterCompleted !== "") query += `&completed=${filterCompleted}`;
      if (sortOrder) query += `&sort=${sortOrder}`;

      const data = await apiRequest(`/appointments${query}`);
      setAppointments(data);
    } catch (err: any) {
      setError("Failed to fetch appointment schedules.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [isTrashView, filterCompleted, sortOrder]);

  const handleToggleComplete = async (item: AppointmentItem) => {
    try {
      const updated = !item.completed;
      await apiRequest(`/appointments/${item._id}`, {
        method: "PUT",
        body: JSON.stringify({ completed: updated }),
      });
      setAppointments((prev) => {
        const list = prev.map((a) =>
          a._id === item._id ? { ...a, completed: updated } : a
        );
        // Keep pending first, completed last (stable: date order untouched)
        return [...list].sort((a, b) =>
          a.completed === b.completed ? 0 : a.completed ? 1 : -1
        );
      });
    } catch (err) {
      setError("Failed to update completed status.");
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setEditId(null);
    setFormName("");
    setFormService("");
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormTime("11:00 AM");
    setFormCompleted(false);
    setModalOpen(true);
  };

  const openEditModal = (item: AppointmentItem) => {
    setIsEditing(true);
    setEditId(item._id);
    setFormName(item.name || "");
    setFormService(item.service || "");
    setFormDate(item.date || "");
    setFormTime(item.time || "");
    setFormCompleted(item.completed);
    setModalOpen(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!isEditing && !formName) || !formDate || !formTime) {
      setError("Client name, date, and time are required.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: formName,
        service: formService,
        date: formDate,
        time: formTime,
        completed: formCompleted,
      };
      if (isEditing && editId) {
        await apiRequest(`/appointments/${editId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setNotification("Appointment schedule updated.");
      } else {
        await apiRequest("/appointments", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotification("New appointment schedule added.");
      }

      setModalOpen(false);
      fetchAppointments();
    } catch (err: any) {
      setError(err.message || "Failed to save appointment.");
    } finally {
      setSaving(false);
    }
  };

  // Delete confirmation popup (soft delete -> trash, or permanent delete from trash)
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      if (deletePermanent) {
        await apiRequest(`/appointments/${deleteTarget._id}/permanent`, {
          method: "DELETE",
        });
        setNotification("Appointment permanently deleted.");
      } else {
        await apiRequest(`/appointments/${deleteTarget._id}`, { method: "DELETE" });
        setNotification(
          "Appointment moved to trash. You can restore it within 30 days."
        );
      }
      setDeleteTarget(null);
      setDeletePermanent(false);
      fetchAppointments();
    } catch (err) {
      setError(
        deletePermanent
          ? "Failed to permanently delete appointment."
          : "Failed to delete appointment."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Recover from trash
  const handleRecover = async (id: string) => {
    try {
      await apiRequest(`/appointments/${id}/recover`, { method: "POST" });
      setNotification("Appointment successfully recovered from trash.");
      fetchAppointments();
    } catch (err) {
      setError("Failed to recover appointment.");
    }
  };

  return (
    <AdminLayout
      title={isTrashView ? "Trash Bin — Appointments" : "Appointments & Meetings"}
      subtitle={
        isTrashView
          ? "Items here will be permanently deleted after 30 days. You can recover them anytime."
          : "View and manage incoming appointment requests and scheduled client consultations"
      }
      action={
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsTrashView(!isTrashView);
              setFilterCompleted("");
              setSortOrder("newest");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              isTrashView
                ? "bg-zinc-800 text-white"
                : "bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            {isTrashView ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Back to Active Meetings</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5 text-zinc-500" />
                <span>Trash</span>
              </>
            )}
          </button>

          {!isTrashView && (
            <button
              onClick={openCreateModal}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Schedule</span>
            </button>
          )}
        </div>
      }
    >
      {/* Notifications */}
      {notification && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between text-blue-800 text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification("")} className="cursor-pointer">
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

      {/* Filter Bar */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 mb-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
          <Filter className="w-4 h-4 text-blue-600" />
          <span>Filters</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter */}
          {!isTrashView && (
            <select
              value={filterCompleted}
              onChange={(e) => setFilterCompleted(e.target.value)}
              className="px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-700 focus:outline-none focus:border-blue-600"
            >
              <option value="">All Status (Completed & Pending)</option>
              <option value="true">Completed</option>
              <option value="false">Pending</option>
            </select>
          )}

          {/* Date Sort Dropdown */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-700 focus:outline-none focus:border-blue-600"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Table / List */}
      <div className="bg-white border border-zinc-200/80 rounded-3xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Calendar className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-zinc-700">No appointments found</h4>
            <p className="text-xs text-zinc-400 mt-1">
              {isTrashView
                ? "Trash is currently empty."
                : "No matching appointment schedules found."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50/70 border-b border-zinc-200/80 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Client Name</th>
                  <th className="py-3.5 px-5">Service</th>
                  <th className="py-3.5 px-5">Client Email / Phone</th>
                  <th className="py-3.5 px-5">Schedule Date</th>
                  <th className="py-3.5 px-5">Time Slot</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-xs text-zinc-700">
                {appointments.map((item) => (
                  <Fragment key={item._id}>
                  <tr className="hover:bg-zinc-50/50 transition-colors">
                    {/* Status / Checkbox */}
                    <td className="py-4 px-5">
                      {isTrashView ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-700">
                          In Trash
                        </span>
                      ) : (
                        <button
                          onClick={() => handleToggleComplete(item)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                            item.completed
                              ? "bg-blue-100 text-blue-800 border border-blue-200"
                              : "bg-amber-100 text-amber-800 border border-amber-200 hover:bg-amber-200"
                          }`}
                        >
                          {item.completed ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Completed</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3.5 h-3.5" />
                              <span>Pending</span>
                            </>
                          )}
                        </button>
                      )}
                    </td>

                    {/* Client Name */}
                    <td className="py-4 px-5">
                      <div className="font-semibold text-zinc-900">
                        {item.name || "—"}
                      </div>
                    </td>

                    {/* Service */}
                    <td className="py-4 px-5">
                      <span
                        className="inline-block max-w-[100px] truncate align-bottom text-zinc-800"
                        title={item.service || undefined}
                      >
                        {item.service || "—"}
                      </span>
                    </td>

                    {/* Contact details */}
                    <td className="py-4 px-5">
                      {item.contactValue ? (
                        <div className="flex items-center gap-2 font-medium text-zinc-900">
                          {item.contactType === "phone" ? (
                            <Phone className="w-3.5 h-3.5 text-zinc-400" />
                          ) : (
                            <Mail className="w-3.5 h-3.5 text-zinc-400" />
                          )}
                          <span>{item.contactValue}</span>
                        </div>
                      ) : (
                        <span className="text-zinc-400">—</span>
                      )}
                    </td>

                    {/* Date */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-1.5 text-zinc-800">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" />
                        <span>{item.date}</span>
                      </div>
                    </td>

                    {/* Time */}
                    <td className="py-4 px-5">
                      <span className="inline-block px-2.5 py-1 bg-zinc-100 text-zinc-800 rounded-lg font-mono text-[11px]">
                        {item.time}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-end gap-2">
                        {isTrashView ? (
                          <>
                            <button
                              onClick={() => handleRecover(item._id)}
                              className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                              title="Recover this schedule"
                            >
                              <ArchiveRestore className="w-3.5 h-3.5" />
                              <span>Recover</span>
                            </button>
                            <button
                              onClick={() => {
                                setDeletePermanent(true);
                                setDeleteTarget(item);
                              }}
                              className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                              title="Permanent Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => openEditModal(item)}
                              className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
                              title="Edit schedule"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setDeletePermanent(false);
                                setDeleteTarget(item);
                              }}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Move to trash"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() =>
                            setExpandedId(
                              expandedId === item._id ? null : item._id
                            )
                          }
                          className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
                          title="View details"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-300 ${
                              expandedId === item._id ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td colSpan={7} className="p-0">
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          expandedId === item._id
                            ? "max-h-[600px] opacity-100"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        <div className="mx-5 mb-5 p-4 sm:p-5 bg-zinc-50 border border-zinc-200/80 rounded-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                          <DetailItem
                            label="Status"
                            value={
                              item.isDeleted ? (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-700">
                                  In Trash
                                </span>
                              ) : item.completed ? (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-800">
                                  Completed
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                                  Pending
                                </span>
                              )
                            }
                          />
                          <DetailItem label="Client Name" value={item.name || "—"} />
                          <DetailItem label="Service" value={item.service || "—"} />
                          <DetailItem
                            label={item.contactType === "phone" ? "Phone" : "Email"}
                            value={item.contactValue || "—"}
                          />
                          <DetailItem label="Schedule Date" value={item.date} />
                          <DetailItem label="Time Slot" value={item.time} />
                          <DetailItem
                            label="Requested On"
                            value={formatDateTime(item.createdAt)}
                          />
                          {item.isDeleted && item.deletedAt && (
                            <DetailItem
                              label="Moved to Trash On"
                              value={formatDateTime(item.deletedAt)}
                            />
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Appointment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-zinc-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
              <h3 className="text-base font-bold text-zinc-900">
                {isEditing ? "Edit Appointment Schedule" : "Add Appointment Schedule"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="mt-5 space-y-4">
              {/* Client Name (only when creating — the client provided it) */}
              {!isEditing && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                    Client Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Rahim Ahmed"
                    className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
              )}

              {/* Service */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                  Service
                </label>
                <input
                  type="text"
                  value={formService}
                  onChange={(e) => setFormService(e.target.value)}
                  placeholder="e.g. Income Tax Advisory"
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Appointment Date
                </label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              {/* Time */}
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Appointment Time Slot
                </label>
                <input
                  type="text"
                  required
                  value={formTime}
                  onChange={(e) => setFormTime(e.target.value)}
                  placeholder="e.g. 10:30 AM or 03:00 PM"
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              {/* Completed Status */}
              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formCompleted}
                    onChange={(e) => setFormCompleted(e.target.checked)}
                    className="accent-blue-600 w-4 h-4 rounded"
                  />
                  <span className="text-xs font-semibold text-zinc-800">
                    Mark meeting as Completed
                  </span>
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isEditing ? "Save Changes" : "Create Schedule"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-zinc-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900">
                  {deletePermanent
                    ? "Permanently Delete Appointment"
                    : "Delete Appointment"}
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  {deletePermanent
                    ? `Do you want to permanently delete "${
                        deleteTarget.name || "this appointment"
                      }"? This action cannot be undone.`
                    : `Do you want to delete "${
                        deleteTarget.name || "this appointment"
                      }"? It will be moved to trash and can be restored within 30 days.`}
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setDeletePermanent(false);
                }}
                className="px-4 py-2 border border-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default Meetings;
