import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiRequest } from "../../utils/api";
import {
  Plus,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Lock,
  GripVertical,
} from "lucide-react";

interface ClientCategory {
  _id: string;
  title: string;
  companies: string[];
  order: number;
}

const Clients: React.FC = () => {
  const [categories, setCategories] = useState<ClientCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal for Adding / Editing Client under a category
  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [targetCategory, setTargetCategory] = useState<ClientCategory | null>(null);
  const [clientIndex, setClientIndex] = useState<number | null>(null);
  const [clientName, setClientName] = useState("");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Client drag & drop reorder state (within a category)
  const [clientDragArmed, setClientDragArmed] = useState(false);
  const [clientDrag, setClientDrag] = useState<{
    catId: string;
    index: number;
  } | null>(null);
  const [clientDragOver, setClientDragOver] = useState<{
    catId: string;
    index: number;
  } | null>(null);
  const [reorderingClients, setReorderingClients] = useState(false);

  useEffect(() => {
    if (!clientDragArmed) return;
    const resetArmed = () => setClientDragArmed(false);
    window.addEventListener("mouseup", resetArmed);
    return () => window.removeEventListener("mouseup", resetArmed);
  }, [clientDragArmed]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/clients");
      setCategories(data);
    } catch (err: any) {
      setError("Failed to load client categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const openAddClient = (cat: ClientCategory) => {
    setTargetCategory(cat);
    setClientIndex(null);
    setClientName("");
    setClientModalOpen(true);
  };

  const openEditClient = (cat: ClientCategory, idx: number, name: string) => {
    setTargetCategory(cat);
    setClientIndex(idx);
    setClientName(name);
    setClientModalOpen(true);
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCategory || !clientName.trim()) {
      setError("Client name is required.");
      return;
    }

    try {
      setSaving(true);
      if (clientIndex !== null) {
        await apiRequest(`/clients/${targetCategory._id}/client/${clientIndex}`, {
          method: "PUT",
          body: JSON.stringify({ clientName: clientName.trim() }),
        });
        setMessage("Client updated successfully!");
      } else {
        await apiRequest(`/clients/${targetCategory._id}/client`, {
          method: "POST",
          body: JSON.stringify({ clientName: clientName.trim() }),
        });
        setMessage("Client added successfully!");
      }
      setClientModalOpen(false);
      fetchClients();
    } catch (err: any) {
      setError(err.message || "Failed to save client.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClient = async (categoryId: string, idx: number) => {
    if (!confirm("Are you sure you want to remove this client?")) return;
    try {
      await apiRequest(`/clients/${categoryId}/client/${idx}`, {
        method: "DELETE",
      });
      setMessage("Client removed.");
      fetchClients();
    } catch (err) {
      setError("Failed to delete client.");
    }
  };

  const handleClientDragStart = (
    e: React.DragEvent,
    catId: string,
    index: number
  ) => {
    setClientDrag({ catId, index });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", `${catId}:${index}`);
  };

  const handleClientDragOver = (
    e: React.DragEvent,
    catId: string,
    index: number
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (clientDragOver?.catId !== catId || clientDragOver?.index !== index) {
      setClientDragOver({ catId, index });
    }
  };

  const handleClientDragEnd = () => {
    setClientDragArmed(false);
    setClientDrag(null);
    setClientDragOver(null);
  };

  const handleClientDrop = async (
    e: React.DragEvent,
    catId: string,
    targetIndex: number
  ) => {
    e.preventDefault();
    if (
      !clientDrag ||
      clientDrag.catId !== catId ||
      clientDrag.index === targetIndex
    ) {
      handleClientDragEnd();
      return;
    }

    const catIndex = categories.findIndex((c) => c._id === catId);
    if (catIndex === -1) {
      handleClientDragEnd();
      return;
    }

    const previous = categories;
    const reorderedCompanies = [...(categories[catIndex].companies || [])];
    const [movedName] = reorderedCompanies.splice(clientDrag.index, 1);
    reorderedCompanies.splice(targetIndex, 0, movedName);

    const order = Array.from(
      { length: previous[catIndex].companies.length },
      (_, i) => i
    );
    const [movedIdx] = order.splice(clientDrag.index, 1);
    order.splice(targetIndex, 0, movedIdx);

    setCategories(
      categories.map((c, i) =>
        i === catIndex ? { ...c, companies: reorderedCompanies } : c
      )
    );
    handleClientDragEnd();

    try {
      setReorderingClients(true);
      await apiRequest(`/clients/${catId}/clients/reorder`, {
        method: "PUT",
        body: JSON.stringify({ order }),
      });
      setMessage(
        `"${movedName}" moved to position #${targetIndex + 1} in "${categories[catIndex].title}".`
      );
    } catch (err) {
      setError("Failed to save the new client order.");
      setCategories(previous);
    } finally {
      setReorderingClients(false);
    }
  };

  return (
    <AdminLayout
      title="Client Directory"
      subtitle="Manage corporate clients under the 9 predefined industry categories. Drag the grip handles to reorder clients within a category. Category types cannot be altered."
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

      {/* Note about 9 Fixed Categories */}
      <div className="mb-6 p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-start gap-3 text-amber-800 text-xs">
        <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
        <p>
          <strong>System Rule:</strong> There are 9 designated client categories. You can add, edit, or delete clients within any of these 9 categories, but new category types cannot be added.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, idx) => (
            <div
              key={cat._id}
              className="bg-white border border-zinc-200/80 rounded-3xl p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-zinc-900 leading-snug">
                      {cat.title}
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-zinc-400">
                    {cat.companies?.length || 0} clients
                  </span>
                </div>

                {/* Companies list */}
                <div className="mt-4 space-y-1.5 max-h-56 overflow-y-auto pr-1 no-scrollbar">
                  {cat.companies && cat.companies.length > 0 ? (
                    cat.companies.map((company, cIdx) => (
                      <div
                        key={cIdx}
                        draggable={
                          clientDragArmed ||
                          (clientDrag?.catId === cat._id &&
                            clientDrag?.index === cIdx)
                        }
                        onDragStart={(e) =>
                          handleClientDragStart(e, cat._id, cIdx)
                        }
                        onDragOver={(e) =>
                          handleClientDragOver(e, cat._id, cIdx)
                        }
                        onDrop={(e) => handleClientDrop(e, cat._id, cIdx)}
                        onDragEnd={handleClientDragEnd}
                        className={`px-2 py-2 rounded-xl flex items-center gap-1.5 text-xs text-zinc-800 transition-colors group ${
                          clientDrag?.catId === cat._id &&
                          clientDrag?.index === cIdx
                            ? "opacity-40 bg-zinc-50/70"
                            : clientDragOver?.catId === cat._id &&
                              clientDragOver?.index === cIdx
                            ? "bg-blue-50 ring-2 ring-blue-500/40"
                            : "bg-zinc-50/70 hover:bg-zinc-100/70"
                        }`}
                      >
                        <div
                          onMouseDown={() => setClientDragArmed(true)}
                          onMouseUp={() => setClientDragArmed(false)}
                          className={`shrink-0 select-none transition-colors ${
                            reorderingClients
                              ? "text-zinc-300"
                              : "text-zinc-400 hover:text-zinc-700 cursor-grab active:cursor-grabbing"
                          }`}
                          title="Drag to reorder"
                        >
                          <GripVertical className="w-3.5 h-3.5" />
                        </div>
                        <span className="truncate flex-1">{company}</span>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEditClient(cat, cIdx, company)}
                            className="p-1 text-zinc-500 hover:text-zinc-900"
                            title="Edit"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteClient(cat._id, cIdx)}
                            className="p-1 text-red-500 hover:text-red-700 font-bold cursor-pointer"
                            title="Delete"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-zinc-400 py-3 text-center italic">
                      No clients in this category yet.
                    </p>
                  )}
                </div>
              </div>

              {/* Add Client Button */}
              <div className="mt-4 pt-3 border-t border-zinc-100">
                <button
                  onClick={() => openAddClient(cat)}
                  className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Client to Category</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {clientModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-zinc-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
              <div>
                <h3 className="text-base font-bold text-zinc-900">
                  {clientIndex !== null ? "Edit Client" : "Add New Client"}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Category: {targetCategory?.title}
                </p>
              </div>
              <button
                onClick={() => setClientModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1">
                  Company / Client Name
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Grameen Telecom"
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setClientModalOpen(false)}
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
                  <span>{clientIndex !== null ? "Save Changes" : "Add Client"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default Clients;
