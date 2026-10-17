import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiRequest } from "../../utils/api";
import {
  Layers,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  RotateCcw,
  X,
  GripVertical,
} from "lucide-react";

interface ServiceCategory {
  _id: string;
  badge: string;
  title: string;
  shortDesc: string;
  services: string[];
  deletedAt?: string | null;
}

const Services: React.FC = () => {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Section Modal
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionBadge, setSectionBadge] = useState("");
  const [sectionDesc, setSectionDesc] = useState("");

  // Add Service Modal / Inline
  const [newServiceInputs, setNewServiceInputs] = useState<Record<string, string>>({});

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<ServiceCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Trash state
  const [trashOpen, setTrashOpen] = useState(false);
  const [trashItems, setTrashItems] = useState<ServiceCategory[]>([]);
  const [trashLoading, setTrashLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  // Section drag & drop reorder state
  const [sectionDragArmed, setSectionDragArmed] = useState(false);
  const [sectionDragIndex, setSectionDragIndex] = useState<number | null>(null);
  const [sectionDragOverIndex, setSectionDragOverIndex] = useState<number | null>(
    null
  );
  const [reorderingSections, setReorderingSections] = useState(false);

  // Service option drag & drop reorder state
  const [serviceDragArmed, setServiceDragArmed] = useState(false);
  const [serviceDrag, setServiceDrag] = useState<{
    catId: string;
    index: number;
  } | null>(null);
  const [serviceDragOver, setServiceDragOver] = useState<{
    catId: string;
    index: number;
  } | null>(null);
  const [reorderingServices, setReorderingServices] = useState(false);

  useEffect(() => {
    if (!sectionDragArmed) return;
    const resetArmed = () => setSectionDragArmed(false);
    window.addEventListener("mouseup", resetArmed);
    return () => window.removeEventListener("mouseup", resetArmed);
  }, [sectionDragArmed]);

  useEffect(() => {
    if (!serviceDragArmed) return;
    const resetArmed = () => setServiceDragArmed(false);
    window.addEventListener("mouseup", resetArmed);
    return () => window.removeEventListener("mouseup", resetArmed);
  }, [serviceDragArmed]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/services");
      setCategories(data);
    } catch (err: any) {
      setError("Failed to load services data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const openAddSection = () => {
    setEditingSectionId(null);
    setSectionTitle("");
    setSectionBadge("");
    setSectionDesc("");
    setSectionModalOpen(true);
  };

  const openEditSection = (cat: ServiceCategory) => {
    setEditingSectionId(cat._id);
    setSectionTitle(cat.title);
    setSectionBadge(cat.badge);
    setSectionDesc(cat.shortDesc);
    setSectionModalOpen(true);
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionTitle.trim()) {
      setError("Section title is required.");
      return;
    }

    try {
      setSaving(true);
      if (editingSectionId) {
        await apiRequest(`/services/section/${editingSectionId}`, {
          method: "PUT",
          body: JSON.stringify({
            title: sectionTitle,
            badge: sectionBadge,
            shortDesc: sectionDesc,
          }),
        });
        setMessage("Section updated successfully!");
      } else {
        await apiRequest("/services/section", {
          method: "POST",
          body: JSON.stringify({
            title: sectionTitle,
            badge: sectionBadge,
            shortDesc: sectionDesc,
            services: [],
          }),
        });
        setMessage("New service section added!");
      }
      setSectionModalOpen(false);
      fetchServices();
    } catch (err: any) {
      setError(err.message || "Failed to save service section.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteSection = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await apiRequest(`/services/section/${deleteTarget._id}`, {
        method: "DELETE",
      });
      setMessage(
        `"${deleteTarget.title}" moved to trash. You can restore it within 30 days.`
      );
      setDeleteTarget(null);
      fetchServices();
    } catch (err) {
      setError("Failed to delete section.");
    } finally {
      setDeleting(false);
    }
  };

  const openTrash = async () => {
    setTrashOpen(true);
    setTrashLoading(true);
    try {
      const data = await apiRequest("/services/trash");
      setTrashItems(data);
    } catch (err) {
      setError("Failed to load trash.");
    } finally {
      setTrashLoading(false);
    }
  };

  const handleRestore = async (id: string) => {
    try {
      setRestoringId(id);
      await apiRequest(`/services/section/${id}/restore`, { method: "POST" });
      setTrashItems((prev) => prev.filter((s) => s._id !== id));
      setMessage("Service section restored successfully.");
      fetchServices();
    } catch (err) {
      setError("Failed to restore section.");
    } finally {
      setRestoringId(null);
    }
  };

  const handleSectionDragStart = (e: React.DragEvent, index: number) => {
    setSectionDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", categories[index]._id);
  };

  const handleSectionDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (sectionDragOverIndex !== index) setSectionDragOverIndex(index);
  };

  const handleSectionDragEnd = () => {
    setSectionDragArmed(false);
    setSectionDragIndex(null);
    setSectionDragOverIndex(null);
  };

  const handleSectionDrop = async (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (sectionDragIndex === null || sectionDragIndex === targetIndex) {
      handleSectionDragEnd();
      return;
    }

    const previous = categories;
    const reordered = [...categories];
    const [moved] = reordered.splice(sectionDragIndex, 1);
    reordered.splice(targetIndex, 0, moved);

    setCategories(reordered);
    handleSectionDragEnd();

    try {
      setReorderingSections(true);
      await apiRequest("/services/reorder", {
        method: "PUT",
        body: JSON.stringify({ ids: reordered.map((c) => c._id) }),
      });
      setMessage(`"${moved.title}" moved to position #${targetIndex + 1}.`);
    } catch (err) {
      setError("Failed to save the new section order.");
      setCategories(previous);
    } finally {
      setReorderingSections(false);
    }
  };

  const handleServiceDragStart = (
    e: React.DragEvent,
    catId: string,
    index: number
  ) => {
    e.stopPropagation();
    setServiceDrag({ catId, index });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", `${catId}:${index}`);
  };

  const handleServiceDragOver = (
    e: React.DragEvent,
    catId: string,
    index: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
    if (serviceDragOver?.catId !== catId || serviceDragOver?.index !== index) {
      setServiceDragOver({ catId, index });
    }
  };

  const handleServiceDragEnd = () => {
    setServiceDragArmed(false);
    setServiceDrag(null);
    setServiceDragOver(null);
  };

  const handleServiceDrop = async (
    e: React.DragEvent,
    catId: string,
    targetIndex: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (
      !serviceDrag ||
      serviceDrag.catId !== catId ||
      serviceDrag.index === targetIndex
    ) {
      handleServiceDragEnd();
      return;
    }

    const catIndex = categories.findIndex((c) => c._id === catId);
    if (catIndex === -1) {
      handleServiceDragEnd();
      return;
    }

    const previous = categories;
    const reorderedServices = [...(categories[catIndex].services || [])];
    const [movedName] = reorderedServices.splice(serviceDrag.index, 1);
    reorderedServices.splice(targetIndex, 0, movedName);

    setCategories(
      categories.map((c, i) =>
        i === catIndex ? { ...c, services: reorderedServices } : c
      )
    );
    handleServiceDragEnd();

    try {
      setReorderingServices(true);
      await apiRequest(`/services/section/${catId}/services/reorder`, {
        method: "PUT",
        body: JSON.stringify({ services: reorderedServices }),
      });
      setMessage(
        `"${movedName}" moved to position #${targetIndex + 1} in "${categories[catIndex].title}".`
      );
    } catch (err) {
      setError("Failed to save the new service order.");
      setCategories(previous);
    } finally {
      setReorderingServices(false);
    }
  };

  const handleAddService = async (categoryId: string) => {
    const serviceName = newServiceInputs[categoryId];
    if (!serviceName || !serviceName.trim()) return;

    try {
      await apiRequest(`/services/section/${categoryId}/service`, {
        method: "POST",
        body: JSON.stringify({ service: serviceName.trim() }),
      });
      setNewServiceInputs((prev) => ({ ...prev, [categoryId]: "" }));
      setMessage("Service added.");
      fetchServices();
    } catch (err: any) {
      setError(err.message || "Failed to add service.");
    }
  };

  const handleDeleteService = async (categoryId: string, index: number) => {
    try {
      await apiRequest(`/services/section/${categoryId}/service/${index}`, {
        method: "DELETE",
      });
      setMessage("Service removed.");
      fetchServices();
    } catch (err) {
      setError("Failed to delete service.");
    }
  };

  return (
    <AdminLayout
      title="Services Management"
      subtitle="Add and organize advisory sections and their sub-services. Drag the grip handles to reorder sections or services inside a section. Synchronizes both HomeService.tsx and Services.tsx"
      action={
        <div className="flex items-center gap-2">
          <button
            onClick={openTrash}
            className="px-4 py-2 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-semibold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            title="Trash — deleted sections are kept for 30 days"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
            <span>Trash</span>
          </button>
          <button
            onClick={openAddSection}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Section</span>
          </button>
        </div>
      }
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
      ) : categories.length === 0 ? (
        <div className="text-center py-16 bg-white border border-zinc-200 rounded-3xl">
          <Layers className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-zinc-700">No service sections found</h4>
          <p className="text-xs text-zinc-400 mt-1">
            Click "Add New Section" to begin structuring your offerings.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {categories.map((cat, idx) => (
            <div
              key={cat._id}
              draggable={sectionDragArmed || sectionDragIndex === idx}
              onDragStart={(e) => handleSectionDragStart(e, idx)}
              onDragOver={(e) => handleSectionDragOver(e, idx)}
              onDrop={(e) => handleSectionDrop(e, idx)}
              onDragEnd={handleSectionDragEnd}
              className={`bg-white border border-zinc-200/80 rounded-3xl p-6 sm:p-7 shadow-xs ${
                sectionDragIndex === idx ? "opacity-40" : ""
              } ${
                sectionDragOverIndex === idx && sectionDragIndex !== idx
                  ? "ring-2 ring-blue-500"
                  : ""
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-zinc-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                    {cat.badge || "Advisory Category"}
                  </span>
                  <h3 className="text-base font-bold text-zinc-900 mt-0.5">
                    {cat.title}
                  </h3>
                  {cat.shortDesc && (
                    <p className="text-xs text-zinc-500 mt-1 max-w-2xl leading-relaxed">
                      {cat.shortDesc}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div
                    onMouseDown={() => setSectionDragArmed(true)}
                    onMouseUp={() => setSectionDragArmed(false)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl select-none transition-colors ${
                      reorderingSections
                        ? "text-zinc-300"
                        : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 cursor-grab active:cursor-grabbing"
                    }`}
                    title="Drag to reorder section"
                  >
                    <GripVertical className="w-4 h-4" />
                    <span className="text-[11px] font-bold">#{idx + 1}</span>
                  </div>
                  <button
                    onClick={() => openEditSection(cat)}
                    className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl transition-colors cursor-pointer"
                    title="Edit section"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(cat)}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                    title="Delete section"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sub-services list */}
              <div className="mt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
                  Services Under this Section ({cat.services?.length || 0})
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                  {cat.services?.map((svc, sIdx) => (
                    <div
                      key={`${svc}-${sIdx}`}
                      draggable={
                        serviceDragArmed ||
                        (serviceDrag?.catId === cat._id &&
                          serviceDrag?.index === sIdx)
                      }
                      onDragStart={(e) =>
                        handleServiceDragStart(e, cat._id, sIdx)
                      }
                      onDragOver={(e) => handleServiceDragOver(e, cat._id, sIdx)}
                      onDrop={(e) => handleServiceDrop(e, cat._id, sIdx)}
                      onDragEnd={handleServiceDragEnd}
                      className={`px-2.5 py-2 bg-zinc-50/70 border rounded-xl flex items-center gap-1.5 text-xs text-zinc-800 ${
                        serviceDrag?.catId === cat._id &&
                        serviceDrag?.index === sIdx
                          ? "opacity-40 border-zinc-200/80"
                          : serviceDragOver?.catId === cat._id &&
                            serviceDragOver?.index === sIdx
                          ? "border-blue-500 ring-2 ring-blue-500/40"
                          : "border-zinc-200/80"
                      }`}
                    >
                      <div
                        onMouseDown={() => setServiceDragArmed(true)}
                        onMouseUp={() => setServiceDragArmed(false)}
                        className={`shrink-0 select-none transition-colors ${
                          reorderingServices
                            ? "text-zinc-300"
                            : "text-zinc-400 hover:text-zinc-700 cursor-grab active:cursor-grabbing"
                        }`}
                        title="Drag to reorder"
                      >
                        <GripVertical className="w-3.5 h-3.5" />
                      </div>
                      <span className="truncate flex-1">{svc}</span>
                      <button
                        onClick={() => handleDeleteService(cat._id, sIdx)}
                        className="text-zinc-400 hover:text-red-600 font-bold px-1 transition-colors cursor-pointer"
                        title="Remove service"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {/* Inline Add Service */}
                <div className="flex gap-2 max-w-md mt-2">
                  <input
                    type="text"
                    value={newServiceInputs[cat._id] || ""}
                    onChange={(e) =>
                      setNewServiceInputs((prev) => ({
                        ...prev,
                        [cat._id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddService(cat._id);
                      }
                    }}
                    placeholder="Enter new service name..."
                    className="flex-1 px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddService(cat._id)}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                  >
                    Add Service
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Section */}
      {sectionModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-zinc-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
              <h3 className="text-base font-bold text-zinc-900">
                {editingSectionId ? "Edit Service Section" : "Add New Service Section"}
              </h3>
              <button
                onClick={() => setSectionModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  required
                  value={sectionTitle}
                  onChange={(e) => setSectionTitle(e.target.value)}
                  placeholder="e.g. Corporate & RJSC Secretarial Services"
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                  Badge / Tag
                </label>
                <input
                  type="text"
                  value={sectionBadge}
                  onChange={(e) => setSectionBadge(e.target.value)}
                  placeholder="e.g. Corporate & Foreign Investment"
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                  Short Description
                </label>
                <textarea
                  rows={3}
                  value={sectionDesc}
                  onChange={(e) => setSectionDesc(e.target.value)}
                  placeholder="Summary of services covered under this category..."
                  className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 resize-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setSectionModalOpen(false)}
                  className="px-4 py-2 border border-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingSectionId ? "Save Section" : "Create Section"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 sm:p-7 shadow-2xl border border-zinc-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-base font-bold text-zinc-900">
                Delete Service Section?
              </h3>
              <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-zinc-700">
                  "{deleteTarget.title}"
                </span>{" "}
                and all {deleteTarget.services?.length || 0} service
                {(deleteTarget.services?.length || 0) === 1 ? "" : "s"} under it? It
                will be moved to trash and can be restored within 30 days.
              </p>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 px-4 py-2.5 border border-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteSection}
                disabled={deleting}
                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>{deleting ? "Deleting..." : "Delete"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trash Modal */}
      {trashOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-red-500" />
                Trash
              </h3>
              <button
                onClick={() => setTrashOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[11px] text-zinc-500 mt-3 leading-relaxed">
              Deleted sections are kept here for 30 days. Restore them anytime
              before that — after 30 days they are permanently deleted.
            </p>

            {trashLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              </div>
            ) : trashItems.length === 0 ? (
              <div className="text-center py-12">
                <Trash2 className="w-10 h-10 text-zinc-200 mx-auto mb-2" />
                <p className="text-xs text-zinc-400 font-medium">Trash is empty</p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {trashItems.map((item) => {
                  const msLeft =
                    30 * 24 * 60 * 60 * 1000 -
                    (Date.now() - new Date(item.deletedAt || Date.now()).getTime());
                  const daysLeft = Math.max(
                    1,
                    Math.ceil(msLeft / (24 * 60 * 60 * 1000))
                  );
                  return (
                    <div
                      key={item._id}
                      className="flex items-center gap-3 p-3 bg-zinc-50 border border-zinc-200 rounded-2xl"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-zinc-200 shrink-0 flex items-center justify-center">
                        <Layers className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-zinc-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-zinc-500 truncate">
                          {item.badge || "Advisory Category"} ·{" "}
                          {item.services?.length || 0} service
                          {(item.services?.length || 0) === 1 ? "" : "s"}
                        </p>
                        <p className="text-[10px] text-amber-600 font-semibold mt-0.5">
                          {daysLeft} day{daysLeft === 1 ? "" : "s"} left before
                          permanent deletion
                        </p>
                      </div>
                      <button
                        onClick={() => handleRestore(item._id)}
                        disabled={restoringId === item._id}
                        className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
                      >
                        {restoringId === item._id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="w-3.5 h-3.5" />
                        )}
                        <span>Restore</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default Services;
