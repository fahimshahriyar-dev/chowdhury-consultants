import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiRequest } from "../../utils/api";
import {
  Briefcase,
  Plus,
  Trash2,
  Edit2,
  Image,
  Upload,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  RotateCcw,
  X,
  Video,
  GripVertical,
} from "lucide-react";

interface WorkItem {
  _id: string;
  company: string;
  service: string;
  images: string[];
  video?: string;
  order: number;
  deletedAt?: string | null;
}

const Work: React.FC = () => {
  const [works, setWorks] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [company, setCompany] = useState("");
  const [service, setService] = useState("");
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [newImageUrlInput, setNewImageUrlInput] = useState("");
  const [existingVideo, setExistingVideo] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<WorkItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Trash state
  const [trashOpen, setTrashOpen] = useState(false);
  const [trashItems, setTrashItems] = useState<WorkItem[]>([]);
  const [trashLoading, setTrashLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  // Drag & drop reorder state
  const [dragArmed, setDragArmed] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [reordering, setReordering] = useState(false);

  useEffect(() => {
    if (!dragArmed) return;
    const resetArmed = () => setDragArmed(false);
    window.addEventListener("mouseup", resetArmed);
    return () => window.removeEventListener("mouseup", resetArmed);
  }, [dragArmed]);

  const fetchWorks = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/works");
      setWorks(data);
    } catch (err: any) {
      setError("Failed to load work items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorks();
  }, []);

  const openCreateModal = () => {
    setIsEditing(false);
    setEditId(null);
    setCompany("");
    setService("");
    setExistingImages([]);
    setNewImageFiles([]);
    setNewImageUrlInput("");
    setExistingVideo("");
    setVideoFile(null);
    setModalOpen(true);
  };

  const openEditModal = (item: WorkItem) => {
    setIsEditing(true);
    setEditId(item._id);
    setCompany(item.company);
    setService(item.service);
    setExistingImages(item.images || []);
    setNewImageFiles([]);
    setNewImageUrlInput("");
    setExistingVideo(item.video || "");
    setVideoFile(null);
    setModalOpen(true);
  };

  const handleAddImageUrl = () => {
    if (!newImageUrlInput.trim()) return;
    setExistingImages((prev) => [...prev, newImageUrlInput.trim()]);
    setNewImageUrlInput("");
  };

  const handleRemoveExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveNewFile = (index: number) => {
    setNewImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setNewImageFiles((prev) => [...prev, ...filesArray]);
    }
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!company.trim() || !service.trim()) {
      setError("Company name and work title are required.");
      return;
    }

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("company", company);
      formData.append("service", service);
      formData.append("existingImages", JSON.stringify(existingImages));
      formData.append("existingVideo", existingVideo);

      newImageFiles.forEach((file) => {
        formData.append("images", file);
      });

      if (videoFile) {
        formData.append("video", videoFile);
      }

      if (isEditing && editId) {
        await apiRequest(`/works/${editId}`, {
          method: "PUT",
          body: formData,
        });
        setMessage("Work portfolio item updated successfully!");
      } else {
        await apiRequest("/works", {
          method: "POST",
          body: formData,
        });
        setMessage("New work portfolio item added successfully!");
      }

      setModalOpen(false);
      fetchWorks();
    } catch (err: any) {
      setError(err.message || "Failed to save work item.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await apiRequest(`/works/${deleteTarget._id}`, { method: "DELETE" });
      setMessage(
        `"${deleteTarget.company}" moved to trash. You can restore it within 30 days.`
      );
      setDeleteTarget(null);
      fetchWorks();
    } catch (err) {
      setError("Failed to delete work item.");
    } finally {
      setDeleting(false);
    }
  };

  const openTrash = async () => {
    setTrashOpen(true);
    setTrashLoading(true);
    try {
      const data = await apiRequest("/works/trash");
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
      await apiRequest(`/works/${id}/restore`, { method: "POST" });
      setTrashItems((prev) => prev.filter((w) => w._id !== id));
      setMessage("Work item restored successfully.");
      fetchWorks();
    } catch (err) {
      setError("Failed to restore work item.");
    } finally {
      setRestoringId(null);
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", works[index]._id);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverIndex !== index) setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    setDragArmed(false);
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDrop = async (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === targetIndex) {
      handleDragEnd();
      return;
    }

    const previous = works;
    const reordered = [...works];
    const [moved] = reordered.splice(dragIndex, 1);
    reordered.splice(targetIndex, 0, moved);

    setWorks(reordered);
    handleDragEnd();

    try {
      setReordering(true);
      await apiRequest("/works/reorder", {
        method: "PUT",
        body: JSON.stringify({ ids: reordered.map((w) => w._id) }),
      });
      setMessage(`"${moved.company}" moved to position #${targetIndex + 1}.`);
    } catch (err) {
      setError("Failed to save the new order.");
      setWorks(previous);
    } finally {
      setReordering(false);
    }
  };

  return (
    <AdminLayout
      title="Works & Portfolio"
      subtitle="Manage projects and case studies. Drag the grip handle to reorder — the top 8 items will be shown in HomeWork.tsx and all in Work.tsx"
      action={
        <div className="flex items-center gap-2">
          <button
            onClick={openTrash}
            className="px-4 py-2 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-semibold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            title="Trash — deleted works are kept for 30 days"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
            <span>Trash</span>
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Work</span>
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

      {/* Grid of Works */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : works.length === 0 ? (
        <div className="text-center py-16 bg-white border border-zinc-200 rounded-3xl">
          <Briefcase className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-zinc-700">No work items yet</h4>
          <p className="text-xs text-zinc-400 mt-1">
            Click "Add New Work" to upload and create your first case study.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {works.map((item, idx) => (
            <div
              key={item._id}
              draggable={dragArmed || dragIndex === idx}
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
              className={`bg-white border border-zinc-200/80 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between ${
                dragIndex === idx ? "opacity-40" : ""
              } ${
                dragOverIndex === idx && dragIndex !== idx
                  ? "ring-2 ring-blue-500 ring-offset-2"
                  : ""
              }`}
            >
              <div>
                {/* Image carousel / thumbnail */}
                <div className="relative h-48 bg-zinc-100 overflow-hidden group">
                  {item.images && item.images.length > 0 ? (
                    <img
                      src={item.images[0]}
                      alt={item.company}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-400">
                      <Image className="w-8 h-8" />
                    </div>
                  )}
                  {/* Badge */}
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-[10px] font-bold text-zinc-800">
                    {idx < 8 ? (
                      <span className="text-blue-700">Featured in Home (#{idx + 1})</span>
                    ) : (
                      <span className="text-zinc-500">Work Page Only</span>
                    )}
                  </div>
                  {/* Video badge */}
                  {item.video && (
                    <div className="absolute top-3 right-3 bg-blue-600 text-white px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1">
                      <Video className="w-3 h-3" />
                      <span>Video</span>
                    </div>
                  )}
                  {/* Photo count */}
                  {item.images && item.images.length > 1 && (
                    <div className="absolute bottom-3 right-3 bg-black/70 text-white px-2 py-0.5 rounded-md text-[10px] font-medium">
                      +{item.images.length - 1} more photos
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-5">
                  <h3 className="text-base font-bold text-zinc-900 truncate">
                    {item.company}
                  </h3>
                  <p className="text-xs text-blue-700 font-semibold mt-1">
                    {item.service}
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="p-4 border-t border-zinc-100 flex items-center justify-between gap-2 bg-zinc-50/50">
                <div
                  onMouseDown={() => setDragArmed(true)}
                  onMouseUp={() => setDragArmed(false)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl select-none transition-colors ${
                    reordering
                      ? "text-zinc-300"
                      : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 cursor-grab active:cursor-grabbing"
                  }`}
                  title="Drag to reorder"
                >
                  <GripVertical className="w-4 h-4" />
                  <span className="text-[11px] font-bold">#{idx + 1}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-xl transition-colors cursor-pointer"
                    title="Edit work"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(item)}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                    title="Delete work"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Add / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
              <h3 className="text-base font-bold text-zinc-900">
                {isEditing ? "Edit Work Item" : "Add New Work Item"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Company Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                  Company Name
                </label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Apex Holdings Ltd."
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              {/* Work Title / Service */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                  Work Title / Service Performed
                </label>
                <input
                  type="text"
                  required
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  placeholder="e.g. Income Tax Advisory & Filing"
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              {/* Images list & Upload to Cloudinary */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                  Upload Images (High Quality Cloudinary Auto Compression)
                </label>
                <div className="border-2 border-dashed border-zinc-200 rounded-2xl p-4 text-center hover:border-blue-500 transition-colors bg-zinc-50/50">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="work-image-input"
                  />
                  <label
                    htmlFor="work-image-input"
                    className="cursor-pointer flex flex-col items-center justify-center gap-1.5"
                  >
                    <Upload className="w-6 h-6 text-blue-600" />
                    <span className="text-xs font-semibold text-zinc-700">
                      Click to choose image files
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      Supports JPG, PNG, WEBP (Uploaded & compressed to Cloudinary)
                    </span>
                  </label>
                </div>

                {/* Staged new files */}
                {newImageFiles.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <p className="text-[11px] font-semibold text-zinc-600">
                      Files ready to upload ({newImageFiles.length}):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {newImageFiles.map((file, i) => (
                        <div
                          key={i}
                          className="px-2 py-1 bg-blue-50 border border-blue-200 text-blue-800 text-[10px] rounded-lg flex items-center gap-1"
                        >
                          <span className="truncate max-w-[120px]">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveNewFile(i)}
                            className="text-blue-700 hover:text-red-600 cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Or add image URL */}
                <div className="mt-3">
                  <p className="text-[11px] font-medium text-zinc-500 mb-1">
                    Or add image direct URL:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={newImageUrlInput}
                      onChange={(e) => setNewImageUrlInput(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-3 py-1.5 bg-zinc-800 text-white rounded-xl text-xs font-semibold hover:bg-black cursor-pointer"
                    >
                      Add URL
                    </button>
                  </div>
                </div>

                {/* Existing Images Thumbnails */}
                {existingImages.length > 0 && (
                  <div className="mt-3">
                    <p className="text-[11px] font-semibold text-zinc-600 mb-1.5">
                      Current Images ({existingImages.length}):
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {existingImages.map((img, i) => (
                        <div
                          key={i}
                          className="relative h-16 rounded-lg overflow-hidden border border-zinc-200 group"
                        >
                          <img
                            src={img}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveExistingImage(i)}
                            className="absolute inset-0 bg-red-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Video Upload (optional, shown first in the client popup) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                  Upload Video (Cloudinary Auto Compression)
                </label>
                <div className="border-2 border-dashed border-zinc-200 rounded-2xl p-4 text-center hover:border-blue-500 transition-colors bg-zinc-50/50">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoChange}
                    className="hidden"
                    id="work-video-input"
                  />
                  <label
                    htmlFor="work-video-input"
                    className="cursor-pointer flex flex-col items-center justify-center gap-1.5"
                  >
                    <Video className="w-6 h-6 text-blue-600" />
                    <span className="text-xs font-semibold text-zinc-700">
                      Click to choose a video file
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      MP4, WEBM, MOV (Uploaded & compressed to Cloudinary)
                    </span>
                  </label>
                </div>

                {/* Staged new video */}
                {videoFile && (
                  <div className="mt-2 flex items-center justify-between px-3 py-2 bg-blue-50 border border-blue-200 text-blue-800 text-[11px] rounded-lg">
                    <span className="truncate max-w-[220px] font-medium">
                      {videoFile.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-blue-600 text-[10px]">
                        {(videoFile.size / (1024 * 1024)).toFixed(1)} MB
                      </span>
                      <button
                        type="button"
                        onClick={() => setVideoFile(null)}
                        className="text-blue-700 hover:text-red-600 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                )}

                {/* Existing video preview */}
                {existingVideo && (
                  <div className="mt-3">
                    <p className="text-[11px] font-semibold text-zinc-600 mb-1.5">
                      Current Video:
                    </p>
                    <div className="relative rounded-xl overflow-hidden border border-zinc-200 group">
                      <video
                        src={existingVideo}
                        controls
                        className="w-full h-32 object-contain bg-black"
                      />
                      <button
                        type="button"
                        onClick={() => setExistingVideo("")}
                        className="absolute top-2 right-2 px-2 py-1 bg-red-600/90 text-white rounded-lg text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-1">
                      Uploading a new video will replace this one.
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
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
                  <span>{isEditing ? "Save Changes" : "Create Work Item"}</span>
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
                <h3 className="text-base font-bold text-zinc-900">Delete Work</h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Do you want to delete "{deleteTarget.company}"? It will be moved to
                  trash and can be restored within 30 days.
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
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
              Deleted works are kept here for 30 days. Restore them anytime before
              that — after 30 days they are permanently deleted.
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
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-100 shrink-0">
                        {item.images && item.images.length > 0 ? (
                          <img
                            src={item.images[0]}
                            alt={item.company}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-300">
                            <Image className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-zinc-900 truncate">
                          {item.company}
                        </p>
                        <p className="text-[11px] text-zinc-500 truncate">
                          {item.service}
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

export default Work;
