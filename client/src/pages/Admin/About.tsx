import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiRequest } from "../../utils/api";
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  User,
  Plus,
  Trash2,
  Edit2,
  X,
  GripVertical,
  RotateCcw,
  Video,
} from "lucide-react";

type GroupKey =
  | "members"
  | "executives"
  | "managers"
  | "assistant-managers"
  | "support-staffs";

interface TeamPersonItem {
  badge?: string;
  name: string;
  image: string;
  video?: string;
  sectionBadge?: string;
  paragraphs: string[];
  imageLeft?: boolean;
}

interface TrashPerson {
  group: GroupKey;
  index: number;
  name: string;
  badge?: string;
  sectionBadge?: string;
  image?: string;
  deletedAt: string;
}

const GROUP_LABELS: Record<GroupKey, string> = {
  members: "Members & Partners",
  executives: "Our Executives",
  managers: "Our Managers",
  "assistant-managers": "Our Assistant Managers",
  "support-staffs": "Our Support Staffs",
};

const GROUP_KEYS: GroupKey[] = [
  "members",
  "executives",
  "managers",
  "assistant-managers",
  "support-staffs",
];

const About: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"company" | "members">("company");

  // Company Section (HomeAbout.tsx info)
  const [founderName, setFounderName] = useState("");
  const [founderRole, setFounderRole] = useState("");
  const [founderBullet, setFounderBullet] = useState("");
  const [founderImageUrl, setFounderImageUrl] = useState("");
  const [founderImageFile, setFounderImageFile] = useState<File | null>(null);
  const [founderVideoUrl, setFounderVideoUrl] = useState("");
  const [founderVideoFile, setFounderVideoFile] = useState<File | null>(null);
  const [founderParagraphs, setFounderParagraphs] = useState<string[]>([]);
  const [newFounderPara, setNewFounderPara] = useState("");

  // Team & Partners groups (About.tsx members + sliders)
  const [team, setTeam] = useState<Record<GroupKey, TeamPersonItem[]>>({
    members: [],
    executives: [],
    managers: [],
    "assistant-managers": [],
    "support-staffs": [],
  });
  const [personModalOpen, setPersonModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<{
    group: GroupKey;
    index: number;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    group: GroupKey;
    index: number;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [mName, setMName] = useState("");
  const [mBadge, setMBadge] = useState("");
  const [mSectionBadge, setMSectionBadge] = useState("");
  const [mImageUrl, setMImageUrl] = useState("");
  const [mImageFile, setMImageFile] = useState<File | null>(null);
  const [mVideoUrl, setMVideoUrl] = useState("");
  const [mVideoFile, setMVideoFile] = useState<File | null>(null);
  const [mParagraphs, setMParagraphs] = useState<string[]>([]);
  const [newMPara, setNewMPara] = useState("");
  const [mImageLeft, setMImageLeft] = useState(false);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Team trash state
  const [trashOpen, setTrashOpen] = useState(false);
  const [trashItems, setTrashItems] = useState<TrashPerson[]>([]);
  const [trashLoading, setTrashLoading] = useState(false);
  const [restoringKey, setRestoringKey] = useState<string | null>(null);

  // Team person drag & drop reorder state
  const [personDragArmed, setPersonDragArmed] = useState(false);
  const [personDrag, setPersonDrag] = useState<{
    group: GroupKey;
    index: number;
  } | null>(null);
  const [personDragOver, setPersonDragOver] = useState<{
    group: GroupKey;
    index: number;
  } | null>(null);
  const [reorderingPeople, setReorderingPeople] = useState(false);

  useEffect(() => {
    if (!personDragArmed) return;
    const resetArmed = () => setPersonDragArmed(false);
    window.addEventListener("mouseup", resetArmed);
    return () => window.removeEventListener("mouseup", resetArmed);
  }, [personDragArmed]);

  const fetchAbout = async () => {
    try {
      setLoading(true);
      const res = await apiRequest("/about");
      if (res.companyFounder) {
        setFounderName(res.companyFounder.name || "");
        setFounderRole(res.companyFounder.role || "");
        setFounderBullet(res.companyFounder.bullet || "");
        setFounderImageUrl(res.companyFounder.image || "");
        setFounderVideoUrl(res.companyFounder.video || "");
        setFounderParagraphs(res.companyFounder.paragraphs || []);
      }
      setTeam({
        members: res.members || [],
        executives: res.executives || [],
        managers: res.managers || [],
        "assistant-managers": res.assistantManagers || [],
        "support-staffs": res.supportStaffs || [],
      });
    } catch (err: any) {
      setError("Failed to fetch About content.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAbout();
  }, []);

  // Save Company Section (Updates HomeAbout.tsx)
  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("name", founderName);
      formData.append("role", founderRole);
      formData.append("bullet", founderBullet);
      formData.append("paragraphs", JSON.stringify(founderParagraphs));
      formData.append("imageUrl", founderImageUrl);
      formData.append("videoUrl", founderVideoUrl);

      if (founderImageFile) {
        formData.append("image", founderImageFile);
      }
      if (founderVideoFile) {
        formData.append("video", founderVideoFile);
      }

      await apiRequest("/about/company", {
        method: "PUT",
        body: formData,
      });

      setMessage("Company / HomeAbout.tsx information updated successfully!");
      setFounderImageFile(null);
      setFounderVideoFile(null);
      fetchAbout();
    } catch (err: any) {
      setError(err.message || "Failed to update company info.");
    } finally {
      setSaving(false);
    }
  };

  // Open Modal to Add/Edit a person in any group
  const openPersonModal = (group: GroupKey, index?: number) => {
    const list = team[group];
    if (index !== undefined && index >= 0) {
      const item = list[index];
      setEditingTarget({ group, index });
      setMName(item.name);
      setMBadge(item.badge || "");
      setMSectionBadge(item.sectionBadge || "");
      setMImageUrl(item.image || "");
      setMImageFile(null);
      setMVideoUrl(item.video || "");
      setMVideoFile(null);
      setMParagraphs(item.paragraphs || []);
      setMImageLeft(Boolean(item.imageLeft));
    } else {
      setEditingTarget({ group, index: -1 });
      setMName("");
      setMBadge(group === "members" ? "Partner" : "");
      setMSectionBadge("");
      setMImageUrl("");
      setMImageFile(null);
      setMVideoUrl("");
      setMVideoFile(null);
      setMParagraphs([]);
      setMImageLeft(false);
    }
    setNewMPara("");
    setPersonModalOpen(true);
  };

  // Save person (add or edit)
  const handleSavePerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTarget) return;
    if (!mName.trim()) {
      setError("Name is required.");
      return;
    }

    const { group, index } = editingTarget;
    const label = GROUP_LABELS[group];

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("name", mName);
      formData.append("sectionBadge", mSectionBadge);
      formData.append("paragraphs", JSON.stringify(mParagraphs));
      formData.append("imageUrl", mImageUrl);
      formData.append("videoUrl", mVideoUrl);

      if (group === "members") {
        formData.append("badge", mBadge);
        formData.append("imageLeft", String(mImageLeft));
      }

      if (mImageFile) {
        formData.append("image", mImageFile);
      }
      if (mVideoFile) {
        formData.append("video", mVideoFile);
      }

      if (index >= 0) {
        const endpoint =
          group === "members"
            ? `/about/members/${index}`
            : `/about/team/${group}/${index}`;
        await apiRequest(endpoint, { method: "PUT", body: formData });
        setMessage(`${label}: updated successfully!`);
      } else {
        const endpoint =
          group === "members" ? "/about/members/add" : `/about/team/${group}`;
        await apiRequest(endpoint, { method: "POST", body: formData });
        setMessage(`${label}: new person added to About page!`);
      }

      setPersonModalOpen(false);
      fetchAbout();
    } catch (err: any) {
      setError(err.message || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  // Confirm delete person from a group
  const confirmDeletePerson = async () => {
    if (!deleteTarget) return;
    const { group, index } = deleteTarget;
    try {
      setDeleting(true);
      const endpoint =
        group === "members"
          ? `/about/members/${index}`
          : `/about/team/${group}/${index}`;
      await apiRequest(endpoint, { method: "DELETE" });
      setMessage(
        `${GROUP_LABELS[group]}: person moved to trash. You can restore them within 30 days.`
      );
      setDeleteTarget(null);
      fetchAbout();
    } catch (err) {
      setError("Failed to delete.");
    } finally {
      setDeleting(false);
    }
  };

  const openTrash = async () => {
    setTrashOpen(true);
    setTrashLoading(true);
    try {
      const data = await apiRequest("/about/trash");
      setTrashItems(data);
    } catch (err) {
      setError("Failed to load trash.");
    } finally {
      setTrashLoading(false);
    }
  };

  const handleRestorePerson = async (item: TrashPerson) => {
    const key = `${item.group}:${item.index}`;
    try {
      setRestoringKey(key);
      await apiRequest(`/about/trash/${item.group}/${item.index}/restore`, {
        method: "POST",
      });
      setMessage(`"${item.name}" restored successfully.`);
      const data = await apiRequest("/about/trash");
      setTrashItems(data);
      fetchAbout();
    } catch (err) {
      setError("Failed to restore person.");
    } finally {
      setRestoringKey(null);
    }
  };

  const handlePersonDragStart = (
    e: React.DragEvent,
    group: GroupKey,
    index: number
  ) => {
    setPersonDrag({ group, index });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", `${group}:${index}`);
  };

  const handlePersonDragOver = (
    e: React.DragEvent,
    group: GroupKey,
    index: number
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (personDragOver?.group !== group || personDragOver?.index !== index) {
      setPersonDragOver({ group, index });
    }
  };

  const handlePersonDragEnd = () => {
    setPersonDragArmed(false);
    setPersonDrag(null);
    setPersonDragOver(null);
  };

  const handlePersonDrop = async (
    e: React.DragEvent,
    group: GroupKey,
    targetIndex: number
  ) => {
    e.preventDefault();
    if (
      !personDrag ||
      personDrag.group !== group ||
      personDrag.index === targetIndex
    ) {
      handlePersonDragEnd();
      return;
    }

    const previous = team;
    const reorderedItems = [...team[group]];
    const [moved] = reorderedItems.splice(personDrag.index, 1);
    reorderedItems.splice(targetIndex, 0, moved);

    const order = Array.from({ length: previous[group].length }, (_, i) => i);
    const [movedIdx] = order.splice(personDrag.index, 1);
    order.splice(targetIndex, 0, movedIdx);

    setTeam({ ...team, [group]: reorderedItems });
    handlePersonDragEnd();

    try {
      setReorderingPeople(true);
      const endpoint =
        group === "members"
          ? "/about/members/reorder"
          : `/about/team/${group}/reorder`;
      await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify({ order }),
      });
      setMessage(
        `"${moved.name}" moved to position #${targetIndex + 1} in ${GROUP_LABELS[group]}.`
      );
    } catch (err) {
      setError("Failed to save the new order.");
      setTeam(previous);
    } finally {
      setReorderingPeople(false);
    }
  };

  const renderGroup = (group: GroupKey) => {
    const items = team[group];
    const isMembers = group === "members";

    return (
      <div key={group} className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-zinc-900">
              {GROUP_LABELS[group]}
            </h3>
            <p className="text-[11px] text-zinc-500">
              {items.length} {items.length === 1 ? "person" : "people"}
            </p>
          </div>
          <button
            onClick={() => openPersonModal(group)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="p-6 bg-white border border-dashed border-zinc-300 rounded-3xl text-center text-xs text-zinc-400">
            Nobody added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, idx) => (
              <div
                key={idx}
                draggable={
                  personDragArmed ||
                  (personDrag?.group === group && personDrag?.index === idx)
                }
                onDragStart={(e) => handlePersonDragStart(e, group, idx)}
                onDragOver={(e) => handlePersonDragOver(e, group, idx)}
                onDrop={(e) => handlePersonDrop(e, group, idx)}
                onDragEnd={handlePersonDragEnd}
                className={`bg-white border rounded-3xl p-5 shadow-xs flex flex-col justify-between ${
                  personDrag?.group === group && personDrag?.index === idx
                    ? "opacity-40 border-zinc-200/80"
                    : personDragOver?.group === group &&
                      personDragOver?.index === idx
                    ? "border-blue-500 ring-2 ring-blue-500/40"
                    : "border-zinc-200/80"
                }`}
              >
                <div>
                  <div className="flex items-center gap-3">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-2xl object-cover border border-zinc-200"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-zinc-100 flex items-center justify-center text-zinc-400">
                        <User className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      {isMembers && item.badge && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                          {item.badge}
                        </span>
                      )}
                      <h4 className="text-sm font-bold text-zinc-900 leading-snug">
                        {item.name}
                      </h4>
                      {item.sectionBadge && (
                        <p className="text-[11px] text-zinc-500">
                          {item.sectionBadge}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    {item.paragraphs && item.paragraphs.length > 0 && (
                      <p className="text-xs text-zinc-600 line-clamp-3 leading-relaxed">
                        {item.paragraphs[0]}
                      </p>
                    )}
                    <span className="text-[10px] text-zinc-400">
                      {item.paragraphs?.length || 0} paragraphs total
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <div
                    onMouseDown={() => setPersonDragArmed(true)}
                    onMouseUp={() => setPersonDragArmed(false)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg select-none transition-colors ${
                      reorderingPeople
                        ? "text-zinc-300"
                        : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 cursor-grab active:cursor-grabbing"
                    }`}
                    title="Drag to reorder"
                  >
                    <GripVertical className="w-4 h-4" />
                    <span className="text-[11px] font-bold">#{idx + 1}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openPersonModal(group, idx)}
                      className="p-1.5 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget({ group, index: idx })}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <AdminLayout
      title="About Us Management"
      subtitle="Update Company Section, Members, Partners and Team content. Drag the grip handles in Team & Partners to reorder people within a group"
      action={
        activeTab === "members" ? (
          <button
            onClick={openTrash}
            className="px-4 py-2 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-semibold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            title="Trash — deleted people are kept for 30 days"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
            <span>Trash</span>
          </button>
        ) : undefined
      }
    >
      {/* Tabs */}
      <div className="flex items-center gap-3 mb-6 border-b border-zinc-200">
        <button
          onClick={() => setActiveTab("company")}
          className={`pb-3 px-2 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === "company"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-zinc-500 hover:text-zinc-800"
          }`}
        >
          1. Company Section
        </button>
        <button
          onClick={() => setActiveTab("members")}
          className={`pb-3 px-2 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === "members"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-zinc-500 hover:text-zinc-800"
          }`}
        >
          2. Team & Partners
        </button>
      </div>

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
      ) : activeTab === "company" ? (
        /* 1. Company Section */
        <div className="bg-white border border-zinc-200/80 rounded-3xl p-6 sm:p-8 shadow-xs">
          <h3 className="text-base font-bold text-zinc-900 mb-1">
            Company Founder & HomeAbout Content
          </h3>
          <p className="text-xs text-zinc-500 mb-6">
            Updating these fields directly reflects on the homepage's HomeAbout.tsx component.
          </p>

          <form onSubmit={handleSaveCompany} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                Badge / Bullet Title
              </label>
              <input
                type="text"
                value={founderBullet}
                onChange={(e) => setFounderBullet(e.target.value)}
                placeholder="Our founder"
                className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                Founder Name
              </label>
              <input
                type="text"
                required
                value={founderName}
                onChange={(e) => setFounderName(e.target.value)}
                placeholder="Md. Wahab Hossain Chowdhury"
                className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                Role / Subtitle
              </label>
              <input
                type="text"
                required
                value={founderRole}
                onChange={(e) => setFounderRole(e.target.value)}
                placeholder="Founder & Managing Partner"
                className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Image upload */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                Founder Image (Cloudinary High Quality Compression)
              </label>
              <div className="flex items-center gap-4">
                {founderImageUrl && (
                  <img
                    src={founderImageUrl}
                    alt=""
                    className="w-16 h-16 rounded-xl object-cover border border-zinc-200"
                  />
                )}
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setFounderImageFile(e.target.files[0]);
                      }
                    }}
                    className="text-xs text-zinc-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <p className="text-[10px] text-zinc-400 mt-1">
                    Select a photo to replace the current founder image.
                  </p>
                </div>
              </div>
            </div>

            {/* Video upload */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5 flex items-center gap-2">
                <Video className="w-3.5 h-3.5 text-blue-600" />
                <span>Founder Video (Cloudinary High Quality Compression)</span>
              </label>
              <div className="flex items-center gap-4">
                {founderVideoUrl && (
                  <video
                    src={founderVideoUrl}
                    controls
                    muted
                    className="w-28 h-16 rounded-xl object-cover border border-zinc-200 bg-black"
                  />
                )}
                <div className="flex-1">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setFounderVideoFile(e.target.files[0]);
                      }
                    }}
                    className="text-xs text-zinc-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <p className="text-[10px] text-zinc-400 mt-1">
                    MP4, WEBM, MOV. Uploaded and compressed to Cloudinary in high resolution.
                  </p>
                  {founderVideoFile && (
                    <div className="mt-2 flex items-center gap-2 text-[10px] text-blue-800 bg-blue-50 border border-blue-200 rounded-lg px-2 py-1">
                      <span className="truncate max-w-[180px]">{founderVideoFile.name}</span>
                      <button
                        type="button"
                        onClick={() => setFounderVideoFile(null)}
                        className="text-blue-700 hover:text-red-600 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  )}
                  {founderVideoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setFounderVideoUrl("");
                        setFounderVideoFile(null);
                      }}
                      className="mt-2 text-[10px] font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                    >
                      Remove video
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Paragraphs */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                About Paragraphs
              </label>
              <div className="space-y-2 mb-3">
                {founderParagraphs.map((para, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-zinc-50 border border-zinc-200 rounded-xl flex items-start justify-between gap-3 text-xs text-zinc-800"
                  >
                    <p className="flex-1 leading-relaxed">{para}</p>
                    <button
                      type="button"
                      onClick={() =>
                        setFounderParagraphs((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-red-500 hover:text-red-700 font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <textarea
                  rows={2}
                  value={newFounderPara}
                  onChange={(e) => setNewFounderPara(e.target.value)}
                  placeholder="Type a new paragraph to add..."
                  className="flex-1 p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 resize-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newFounderPara.trim()) {
                      setFounderParagraphs((prev) => [...prev, newFounderPara.trim()]);
                      setNewFounderPara("");
                    }
                  }}
                  className="px-4 py-2 bg-zinc-800 text-white rounded-xl text-xs font-semibold hover:bg-black self-end"
                >
                  Add
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-sm shadow-blue-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Save HomeAbout Changes</span>
            </button>
          </form>
        </div>
      ) : (
        /* 2. Team & Partners (members + slider groups) */
        <div className="space-y-10">
          {GROUP_KEYS.map((group) => renderGroup(group))}

          {/* Modal for person Add / Edit */}
          {personModalOpen && editingTarget && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
                  <h3 className="text-base font-bold text-zinc-900">
                    {editingTarget.index >= 0 ? "Edit" : "Add"}{" "}
                    {GROUP_LABELS[editingTarget.group]}
                  </h3>
                  <button
                    onClick={() => setPersonModalOpen(false)}
                    className="text-zinc-400 hover:text-zinc-600 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSavePerson} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={mName}
                      onChange={(e) => setMName(e.target.value)}
                      placeholder="e.g. Md. Shahidul Islam Chowdhury"
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  {editingTarget.group === "members" ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                          Header Badge
                        </label>
                        <input
                          type="text"
                          value={mBadge}
                          onChange={(e) => setMBadge(e.target.value)}
                          placeholder="Our partner"
                          className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                          Section Badge / Degree
                        </label>
                        <input
                          type="text"
                          value={mSectionBadge}
                          onChange={(e) => setMSectionBadge(e.target.value)}
                          placeholder="M.A. LLB Advocate"
                          className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                        Section Badge / Degree
                      </label>
                      <input
                        type="text"
                        value={mSectionBadge}
                        onChange={(e) => setMSectionBadge(e.target.value)}
                        placeholder="FCA"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                      Photo (Cloudinary Compression)
                    </label>
                    {mImageUrl && (
                      <img
                        src={mImageUrl}
                        alt=""
                        className="w-14 h-14 rounded-xl object-cover border border-zinc-200 mb-2"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setMImageFile(e.target.files[0]);
                        }
                      }}
                      className="text-xs text-zinc-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1 flex items-center gap-2">
                      <Video className="w-3.5 h-3.5 text-blue-600" />
                      <span>Video (Cloudinary High Quality Compression)</span>
                    </label>
                    {mVideoUrl && (
                      <video
                        src={mVideoUrl}
                        controls
                        muted
                        className="w-28 h-16 rounded-xl object-cover border border-zinc-200 bg-black mb-2"
                      />
                    )}
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setMVideoFile(e.target.files[0]);
                        }
                      }}
                      className="text-xs text-zinc-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                    />
                    {mVideoFile && (
                      <div className="mt-2 flex items-center gap-2 text-[10px] text-blue-800 bg-blue-50 border border-blue-200 rounded-lg px-2 py-1">
                        <span className="truncate max-w-[180px]">{mVideoFile.name}</span>
                        <button
                          type="button"
                          onClick={() => setMVideoFile(null)}
                          className="text-blue-700 hover:text-red-600 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    )}
                    {mVideoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setMVideoUrl("");
                          setMVideoFile(null);
                        }}
                        className="mt-2 text-[10px] font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        Remove video
                      </button>
                    )}
                  </div>

                  {/* Paragraphs list */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                      Bio Paragraphs
                    </label>
                    <div className="space-y-1.5 mb-2 max-h-36 overflow-y-auto">
                      {mParagraphs.map((p, idx) => (
                        <div
                          key={idx}
                          className="p-2 bg-zinc-50 border border-zinc-200 rounded-lg flex items-start justify-between gap-2 text-xs text-zinc-700"
                        >
                          <span className="line-clamp-2">{p}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setMParagraphs((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-red-500 font-bold cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <textarea
                        rows={2}
                        value={newMPara}
                        onChange={(e) => setNewMPara(e.target.value)}
                        placeholder="Add paragraph..."
                        className="flex-1 p-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 resize-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newMPara.trim()) {
                            setMParagraphs((prev) => [...prev, newMPara.trim()]);
                            setNewMPara("");
                          }
                        }}
                        className="px-3 py-1 bg-zinc-800 text-white rounded-xl text-xs font-semibold hover:bg-black self-end"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-end gap-3 border-t border-zinc-100">
                    <button
                      type="button"
                      onClick={() => setPersonModalOpen(false)}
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
                      <span>Save</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Delete confirmation popup */}
          {deleteTarget && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-zinc-200">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-zinc-900">
                      Delete Person
                    </h3>
                    <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                      Do you want to delete "
                      {team[deleteTarget.group][deleteTarget.index]?.name ||
                        "this person"}
                      " from {GROUP_LABELS[deleteTarget.group]}? It will be moved
                      to trash and can be restored within 30 days.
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
                    onClick={confirmDeletePerson}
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
                  Deleted team members are kept here for 30 days. Restore them
                  anytime before that — after 30 days they are permanently
                  deleted.
                </p>

                {trashLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                  </div>
                ) : trashItems.length === 0 ? (
                  <div className="text-center py-12">
                    <Trash2 className="w-10 h-10 text-zinc-200 mx-auto mb-2" />
                    <p className="text-xs text-zinc-400 font-medium">
                      Trash is empty
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {trashItems.map((item) => {
                      const key = `${item.group}:${item.index}`;
                      const msLeft =
                        30 * 24 * 60 * 60 * 1000 -
                        (Date.now() -
                          new Date(item.deletedAt || Date.now()).getTime());
                      const daysLeft = Math.max(
                        1,
                        Math.ceil(msLeft / (24 * 60 * 60 * 1000))
                      );
                      return (
                        <div
                          key={key}
                          className="flex items-center gap-3 p-3 bg-zinc-50 border border-zinc-200 rounded-2xl"
                        >
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-100 shrink-0">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-300">
                                <User className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-zinc-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-zinc-500 truncate">
                              {GROUP_LABELS[item.group]}
                              {item.sectionBadge
                                ? ` · ${item.sectionBadge}`
                                : ""}
                            </p>
                            <p className="text-[10px] text-amber-600 font-semibold mt-0.5">
                              {daysLeft} day{daysLeft === 1 ? "" : "s"} left
                              before permanent deletion
                            </p>
                          </div>
                          <button
                            onClick={() => handleRestorePerson(item)}
                            disabled={restoringKey === key}
                            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
                          >
                            {restoringKey === key ? (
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
        </div>
      )}
    </AdminLayout>
  );
};

export default About;
