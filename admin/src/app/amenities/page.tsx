"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useAdminStore } from "@/components/AdminStoreProvider";
import { CloseIcon } from "@/components/Icons";
import { SingleImageUploadField } from "@/components/ImageUploadField";
import { RefreshingIndicator, SectionLoader } from "@/components/LoadingState";
import { adminApi } from "@/lib/api-client";
import type { AmenityItem, MediaRef } from "@/lib/types";

interface AmenityEditorState {
  mode: "create" | "edit";
  amenityId?: string;
}

export default function AmenitiesPage() {
  const { refreshVersion } = useAdminStore();

  const [items, setItems] = useState<AmenityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [editor, setEditor] = useState<AmenityEditorState | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState<MediaRef | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [showOnHome, setShowOnHome] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState<AmenityItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const pendingPublicIdsRef = useRef<Set<string>>(new Set());

  const loadAmenities = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await adminApi.listAmenities();
      setItems(res.items);
      setHasLoaded(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load amenities."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAmenities();
  }, [loadAmenities, refreshVersion]);

  const cleanupPendingUploads = useCallback(async (keepPublicIds?: Set<string>) => {
    const ids = Array.from(pendingPublicIdsRef.current).filter(
      (id) => !keepPublicIds?.has(id)
    );
    pendingPublicIdsRef.current.clear();
    if (ids.length > 0) {
      await adminApi.cleanupUnattachedMedia(ids).catch(() => { });
    }
  }, []);

  const closeEditor = useCallback(async () => {
    setEditor(null);
    await cleanupPendingUploads();
  }, [cleanupPendingUploads]);

  useEffect(() => {
    if (!editor) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) void closeEditor();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [editor, submitting, closeEditor]);

  useEffect(() => {
    const pendingIds = pendingPublicIdsRef.current;
    return () => {
      const ids = Array.from(pendingIds);
      if (ids.length > 0) {
        void adminApi.cleanupUnattachedMedia(ids).catch(() => { });
      }
    };
  }, []);

  const openCreate = () => {
    pendingPublicIdsRef.current.clear();
    setEditor({ mode: "create" });
    setName("");
    setDescription("");
    setIcon(null);
    setIsVisible(true);
    setShowOnHome(false);
    setModalError(null);
  };

  const openEdit = (item: AmenityItem) => {
    pendingPublicIdsRef.current.clear();
    setEditor({ mode: "edit", amenityId: item.id });
    setName(item.name);
    setDescription(item.description);
    setIcon(item.icon);
    setIsVisible(item.isVisible);
    setShowOnHome(item.showOnHome);
    setModalError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setModalError(null);

    if (!name.trim()) {
      setModalError("Amenity name is required.");
      return;
    }
    if (!icon?.url) {
      setModalError("Please upload an amenity icon image.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        icon: {
          ...icon,
          alt: icon.alt || name.trim(),
        },
        showOnHome,
        isVisible,
      };

      if (editor?.mode === "create") {
        const res = await adminApi.createAmenity(payload);
        setFeedback(`Added amenity "${res.amenity.name}".`);
      } else if (editor?.mode === "edit" && editor.amenityId) {
        const res = await adminApi.updateAmenity(editor.amenityId, payload);
        setFeedback(`Updated amenity "${res.amenity.name}".`);
      }

      const keep = new Set<string>(icon.publicId ? [icon.publicId] : []);
      await cleanupPendingUploads(keep);
      setEditor(null);
      await loadAmenities();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Could not save amenity."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    setItems(reordered);

    try {
      const res = await adminApi.reorderAmenities(reordered.map((i) => i.id));
      setItems(res.items);
      setFeedback("Updated amenity display order.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reorder amenities."
      );
      await loadAmenities();
    }
  };

  const handleQuickToggle = async (
    item: AmenityItem,
    field: "isVisible" | "showOnHome"
  ) => {
    try {
      await adminApi.updateAmenity(item.id, {
        name: item.name,
        description: item.description,
        icon: item.icon,
        isVisible: field === "isVisible" ? !item.isVisible : item.isVisible,
        showOnHome: field === "showOnHome" ? !item.showOnHome : item.showOnHome,
      });
      await loadAmenities();
      setFeedback(`Updated "${item.name}".`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update amenity."
      );
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete || submitting) return;
    setSubmitting(true);
    try {
      await adminApi.deleteAmenity(confirmDelete.id);
      setFeedback(`Removed amenity "${confirmDelete.name}".`);
      setConfirmDelete(null);
      await loadAmenities();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete amenity."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Amenities</h1>
        </div>
        <div className="page-head__actions">
          {loading && hasLoaded ? <RefreshingIndicator /> : null}
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreate}
          >
            Add Amenity
          </button>
        </div>
      </div>

      {feedback ? (
        <div className="alert alert--success" role="status">
          {feedback}
        </div>
      ) : null}

      {error ? (
        <div
          className="alert alert--error"
          role="alert"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={loading}
            onClick={() => void loadAmenities()}
          >
            {loading ? "Retrying..." : "Retry"}
          </button>
        </div>
      ) : null}

      <section className="panel" aria-label="Hotel amenities">
        {loading && !hasLoaded ? (
          <SectionLoader label="Loading amenities..." rows={4} />
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__title">No amenities configured</div>
            <p>Add hotel-wide amenities to display on the guest website.</p>
          </div>
        ) : (
          <>
            <div className="table-wrap desktop-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Amenity</th>
                    <th>Home Highlight</th>
                    <th>Visibility</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={item.id}>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <div className="row-actions">
                          <span className="cell-primary">#{idx + 1}</span>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            aria-label={`Move ${item.name} up`}
                            disabled={idx === 0}
                            onClick={() => void handleMove(idx, -1)}
                          >
                            Up
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            aria-label={`Move ${item.name} down`}
                            disabled={idx === items.length - 1}
                            onClick={() => void handleMove(idx, 1)}
                          >
                            Down
                          </button>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.icon.url}
                            alt=""
                            width={32}
                            height={32}
                            style={{
                              width: 32,
                              height: 32,
                              objectFit: "contain",
                              flexShrink: 0,
                            }}
                          />
                          <div>
                            <div className="cell-primary">{item.name}</div>
                            {item.description ? (
                              <div className="cell-secondary">
                                {item.description}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`badge ${item.showOnHome
                            ? "badge--confirmed"
                            : "badge--closed"
                            }`}
                          style={{ cursor: "pointer" }}
                          onClick={() =>
                            void handleQuickToggle(item, "showOnHome")
                          }
                        >
                          {item.showOnHome ? "Shown on Home" : "Amenities Page"}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`badge ${item.isVisible
                            ? "badge--published"
                            : "badge--hidden"
                            }`}
                          style={{ cursor: "pointer" }}
                          onClick={() =>
                            void handleQuickToggle(item, "isVisible")
                          }
                        >
                          {item.isVisible ? "Visible" : "Hidden"}
                        </button>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openEdit(item)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => setConfirmDelete(item)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mobile-card-list">
              {items.map((item, idx) => (
                <div key={item.id} className="record-card">
                  <div className="record-card__top">
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.icon.url}
                        alt=""
                        width={32}
                        height={32}
                        style={{ width: 32, height: 32, objectFit: "contain" }}
                      />
                      <div>
                        <div className="cell-primary">
                          #{idx + 1} · {item.name}
                        </div>
                        {item.description ? (
                          <div className="cell-secondary">
                            {item.description}
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <span
                      className={`badge ${item.isVisible ? "badge--published" : "badge--hidden"
                        }`}
                    >
                      {item.isVisible ? "Visible" : "Hidden"}
                    </span>
                  </div>

                  <div className="record-card__actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={idx === 0}
                      onClick={() => void handleMove(idx, -1)}
                    >
                      Move Up
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={idx === items.length - 1}
                      onClick={() => void handleMove(idx, 1)}
                    >
                      Move Down
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => openEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setConfirmDelete(item)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {editor ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !submitting) void closeEditor();
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="amenity-editor-title"
          >
            <div className="modal-head">
              <h2 id="amenity-editor-title" className="modal-head__title">
                {editor.mode === "create" ? "Add Amenity" : "Edit Amenity"}
              </h2>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close amenity editor"
                disabled={submitting}
                onClick={() => void closeEditor()}
              >
                <CloseIcon />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body" noValidate>
              <div className="field">
                <label htmlFor="am-name" className="field__label">
                  Amenity Name *
                </label>
                <input
                  id="am-name"
                  type="text"
                  className="input"
                  placeholder="e.g. Free High-Speed Wi-Fi"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (modalError) setModalError(null);
                  }}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="am-desc" className="field__label">
                  Description (optional)
                </label>
                <textarea
                  id="am-desc"
                  className="textarea"
                  placeholder="Brief detail shown to reception or future guest cards..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="am-visibility" className="field__label">
                    Website Visibility
                  </label>
                  <select
                    id="am-visibility"
                    className="select"
                    value={isVisible ? "visible" : "hidden"}
                    onChange={(e) => setIsVisible(e.target.value === "visible")}
                  >
                    <option value="visible">Visible on website</option>
                    <option value="hidden">Hidden from website</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="am-home" className="field__label">
                    Home Page Highlight
                  </label>
                  <select
                    id="am-home"
                    className="select"
                    value={showOnHome ? "yes" : "no"}
                    onChange={(e) => setShowOnHome(e.target.value === "yes")}
                  >
                    <option value="no">Amenities page only</option>
                    <option value="yes">Also show on Home page</option>
                  </select>
                </div>
              </div>

              <SingleImageUploadField
                label="Amenity Icon Image *"
                value={icon}
                onChange={(next) => {
                  setIcon(next);
                  if (modalError) setModalError(null);
                }}
                onTrackUpload={(publicId) =>
                  pendingPublicIdsRef.current.add(publicId)
                }
                defaultAlt={name || "Amenity icon"}
              />

              {modalError ? (
                <div className="alert alert--error" role="alert">
                  {modalError}
                </div>
              ) : null}

              <div className="modal-foot" style={{ margin: "0 -18px -18px" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={submitting}
                  onClick={() => void closeEditor()}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editor.mode === "create"
                      ? "Create Amenity"
                      : "Save Amenity"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {confirmDelete ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !submitting) {
              setConfirmDelete(null);
            }
          }}
        >
          <div
            className="modal-dialog modal-dialog--sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="amenity-delete-title"
          >
            <div className="modal-head">
              <h2 id="amenity-delete-title" className="modal-head__title">
                Delete Amenity
              </h2>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close delete confirmation"
                disabled={submitting}
                onClick={() => setConfirmDelete(null)}
              >
                <CloseIcon />
              </button>
            </div>
            <div className="modal-body">
              <p>
                Remove <strong>{confirmDelete.name}</strong> from hotel-wide
                amenities?
              </p>
            </div>
            <div className="modal-foot">
              <button
                type="button"
                className="btn btn-outline"
                disabled={submitting}
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger-solid"
                disabled={submitting}
                onClick={() => void handleDelete()}
              >
                {submitting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
