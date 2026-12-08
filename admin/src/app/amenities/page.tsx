"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useAdminStore } from "@/components/AdminStoreProvider";
import { CloseIcon } from "@/components/Icons";
import { SingleImageUploadField } from "@/components/ImageUploadField";
import { RefreshingIndicator, SectionLoader } from "@/components/LoadingState";
import OrderControls from "@/components/OrderControls";
import RowActionsMenu from "@/components/RowActionsMenu";
import { adminApi } from "@/lib/api-client";
import type { AmenityCategory, AmenityItem, MediaRef } from "@/lib/types";

interface AmenityEditorState {
  mode: "create" | "edit";
  amenityId?: string;
}

export default function AmenitiesPage() {
  const { refreshVersion } = useAdminStore();

  const [categories, setCategories] = useState<AmenityCategory[]>([]);
  const [items, setItems] = useState<AmenityItem[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [editor, setEditor] = useState<AmenityEditorState | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [icon, setIcon] = useState<MediaRef | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [showOnHome, setShowOnHome] = useState(false);

  const [inlineAddCategoryOpen, setInlineAddCategoryOpen] = useState(false);
  const [inlineCategoryName, setInlineCategoryName] = useState("");
  const [inlineCategorySaving, setInlineCategorySaving] = useState(false);

  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState("");
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categoryFeedback, setCategoryFeedback] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState<AmenityItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const pendingPublicIdsRef = useRef<Set<string>>(new Set());

  const loadAmenities = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await adminApi.listAmenities();
      setCategories(res.categories);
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
    setInlineAddCategoryOpen(false);
    setInlineCategoryName("");
    await cleanupPendingUploads();
  }, [cleanupPendingUploads]);

  useEffect(() => {
    if (!editor && !categoriesModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting && !categoryBusy) {
        if (editor) void closeEditor();
        if (categoriesModalOpen) setCategoriesModalOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [editor, categoriesModalOpen, submitting, categoryBusy, closeEditor]);

  useEffect(() => {
    const pendingIds = pendingPublicIdsRef.current;
    return () => {
      const ids = Array.from(pendingIds);
      if (ids.length > 0) {
        void adminApi.cleanupUnattachedMedia(ids).catch(() => { });
      }
    };
  }, []);

  const getCategoryName = (catId: string, fallback?: string) =>
    categories.find((c) => c.id === catId)?.name || fallback || "Uncategorized";

  const openCreate = () => {
    pendingPublicIdsRef.current.clear();
    setEditor({ mode: "create" });
    setName("");
    setDescription("");
    setCategoryId(categories[0]?.id || "");
    setIcon(null);
    setIsVisible(true);
    setShowOnHome(false);
    setInlineAddCategoryOpen(false);
    setInlineCategoryName("");
    setModalError(null);
  };

  const openEdit = (item: AmenityItem) => {
    pendingPublicIdsRef.current.clear();
    setEditor({ mode: "edit", amenityId: item.id });
    setName(item.name);
    setDescription(item.description);
    setCategoryId(item.categoryId || categories[0]?.id || "");
    setIcon(item.icon);
    setIsVisible(item.isVisible);
    setShowOnHome(item.showOnHome);
    setInlineAddCategoryOpen(false);
    setInlineCategoryName("");
    setModalError(null);
  };

  const handleInlineCreateCategory = async () => {
    const trimmed = inlineCategoryName.trim();
    if (!trimmed) {
      setModalError("Please enter a category name.");
      return;
    }
    if (inlineCategorySaving) return;

    setModalError(null);
    setInlineCategorySaving(true);
    try {
      const res = await adminApi.createAmenityCategory({ name: trimmed });
      setCategories((prev) => [...prev, res.category]);
      setCategoryId(res.category.id);
      setInlineCategoryName("");
      setInlineAddCategoryOpen(false);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Could not create category."
      );
    } finally {
      setInlineCategorySaving(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setModalError(null);

    if (!name.trim()) {
      setModalError("Amenity name is required.");
      return;
    }
    if (!categoryId) {
      setModalError("Please select an amenity category.");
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
        categoryId,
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
      setCategories(res.categories);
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
        categoryId: item.categoryId || categories[0]?.id || "",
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

  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (categoryBusy) return;
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCategoryError("Please enter a category name.");
      return;
    }

    setCategoryError(null);
    setCategoryFeedback(null);
    setCategoryBusy(true);
    try {
      const res = await adminApi.createAmenityCategory({ name: trimmed });
      setNewCategoryName("");
      setCategoryFeedback(`Added category "${res.category.name}".`);
      await loadAmenities();
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Could not create category."
      );
    } finally {
      setCategoryBusy(false);
    }
  };

  const handleSaveRenameCategory = async (catId: string) => {
    if (categoryBusy) return;
    const trimmed = editingCatName.trim();
    if (!trimmed) {
      setCategoryError("Category name cannot be empty.");
      return;
    }

    setCategoryError(null);
    setCategoryFeedback(null);
    setCategoryBusy(true);
    try {
      const res = await adminApi.updateAmenityCategory(catId, {
        name: trimmed,
      });
      setEditingCatId(null);
      setEditingCatName("");
      setCategoryFeedback(`Renamed category to "${res.category.name}".`);
      await loadAmenities();
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Could not rename category."
      );
    } finally {
      setCategoryBusy(false);
    }
  };

  const handleMoveCategory = async (idx: number, delta: -1 | 1) => {
    if (categoryBusy) return;
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= categories.length) return;

    const next = [...categories];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    setCategories(next);
    setCategoryError(null);
    setCategoryFeedback(null);
    setCategoryBusy(true);

    try {
      const res = await adminApi.reorderAmenityCategories(next.map((c) => c.id));
      setCategories(res.categories);
      setCategoryFeedback("Updated category display order.");
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Failed to reorder categories."
      );
      await loadAmenities();
    } finally {
      setCategoryBusy(false);
    }
  };

  const handleDeleteCategory = async (cat: AmenityCategory) => {
    if (categoryBusy) return;
    setCategoryError(null);
    setCategoryFeedback(null);

    const assignedCount =
      cat.amenityCount ?? items.filter((a) => a.categoryId === cat.id).length;
    if (assignedCount > 0) {
      setCategoryError(
        `Cannot remove "${cat.name}" because ${assignedCount} ${assignedCount === 1 ? "amenity is" : "amenities are"
        } assigned to it. Please move those amenities to another category first.`
      );
      return;
    }

    setCategoryBusy(true);
    try {
      await adminApi.deleteAmenityCategory(cat.id);
      if (categoryFilter === cat.id) setCategoryFilter("all");
      setCategoryFeedback(`Removed category "${cat.name}".`);
      await loadAmenities();
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Could not remove category."
      );
    } finally {
      setCategoryBusy(false);
    }
  };

  const filteredItems =
    categoryFilter === "all"
      ? items
      : items.filter((item) => item.categoryId === categoryFilter);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Amenities</h1>
        </div>
        <div className="page-head__actions">
          {loading && hasLoaded ? (
            <RefreshingIndicator label="Refreshing amenities" />
          ) : null}
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setCategoryError(null);
              setCategoryFeedback(null);
              setEditingCatId(null);
              setCategoriesModalOpen(true);
            }}
          >
            Manage Categories
          </button>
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

      {categories.length > 0 ? (
        <section
          className="filter-bar"
          style={{
            gridTemplateColumns: "minmax(220px, 300px) auto",
          }}
          aria-label="Filter amenities by category"
        >
          <div className="field">
            <label htmlFor="am-cat-filter" className="field__label">
              Category
            </label>
            <select
              id="am-cat-filter"
              className="select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories ({items.length})</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} (
                  {cat.amenityCount ??
                    items.filter((i) => i.categoryId === cat.id).length}
                  )
                </option>
              ))}
            </select>
          </div>
          {categoryFilter !== "all" ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setCategoryFilter("all")}
            >
              Show All
            </button>
          ) : (
            <div />
          )}
        </section>
      ) : null}

      <section className="panel" aria-label="Hotel amenities">
        {loading && !hasLoaded ? (
          <SectionLoader label="Loading amenities..." rows={4} />
        ) : filteredItems.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__title">
              {items.length === 0
                ? "No amenities configured"
                : "No amenities in this category"}
            </div>
            <p>
              {items.length === 0
                ? "Add hotel-wide amenities to display on the guest website."
                : "Move amenities into this category or switch the category filter."}
            </p>
          </div>
        ) : (
          <>
            <div className="table-wrap desktop-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Amenity</th>
                    <th>Category</th>
                    <th>Home Highlight</th>
                    <th>Visibility</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => {
                    const globalIdx = items.findIndex((i) => i.id === item.id);
                    return (
                      <tr key={item.id}>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <OrderControls
                            position={globalIdx + 1}
                            count={items.length}
                            label={item.name}
                            disabled={categoryFilter !== "all"}
                            onMove={(direction) =>
                              void handleMove(globalIdx, direction)
                            }
                          />
                        </td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                            }}
                          >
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
                          <span className="badge badge--closed">
                            {getCategoryName(item.categoryId, item.categoryName)}
                          </span>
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
                          <RowActionsMenu
                            label={item.name}
                            disabled={submitting}
                            items={[
                              { label: "Edit", onSelect: () => openEdit(item) },
                              {
                                label: "Delete",
                                destructive: true,
                                onSelect: () => setConfirmDelete(item),
                              },
                            ]}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mobile-card-list">
              {
                filteredItems.map((item) => {
                  const globalIdx = items.findIndex((i) => i.id === item.id);
                  return (
                    <div key={item.id} className="record-card">
                      <div className="record-card__top">
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                          }}
                        >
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
                            }}
                          />
                          <div>
                            <div className="cell-primary">
                                {item.name}
                            </div>
                            <div className="cell-secondary">
                              {getCategoryName(item.categoryId, item.categoryName)}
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
                        <OrderControls
                          position={globalIdx + 1}
                          count={items.length}
                          label={item.name}
                          disabled={categoryFilter !== "all"}
                          onMove={(direction) =>
                            void handleMove(globalIdx, direction)
                          }
                        />
                        <RowActionsMenu
                          label={item.name}
                          disabled={submitting}
                          items={[
                            { label: "Edit", onSelect: () => openEdit(item) },
                            {
                              label: "Delete",
                              destructive: true,
                              onSelect: () => setConfirmDelete(item),
                            },
                          ]}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </>
        )}
      </section>

      {
        editor ? (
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
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <label htmlFor="am-category" className="field__label">
                      Category *
                    </label>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setInlineAddCategoryOpen((prev) => !prev);
                        setModalError(null);
                      }}
                    >
                      {inlineAddCategoryOpen ? "Cancel New" : "+ Add category"}
                    </button>
                  </div>

                  <select
                    id="am-category"
                    className="select"
                    value={categoryId}
                    onChange={(e) => {
                      setCategoryId(e.target.value);
                      if (modalError) setModalError(null);
                    }}
                    required
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories yet — add one above</option>
                    ) : null}
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>

                  {inlineAddCategoryOpen ? (
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        marginTop: 8,
                        alignItems: "center",
                        flexWrap: "wrap",
                      }}
                    >
                      <input
                        type="text"
                        className="input"
                        style={{ flex: 1, minWidth: 180 }}
                        placeholder="New category name (e.g. Wellness)"
                        value={inlineCategoryName}
                        onChange={(e) => {
                          setInlineCategoryName(e.target.value);
                          if (modalError) setModalError(null);
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={inlineCategorySaving}
                        onClick={() => void handleInlineCreateCategory()}
                      >
                        {inlineCategorySaving ? "Adding..." : "Save Category"}
                      </button>
                    </div>
                  ) : null}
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

      {categoriesModalOpen ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !categoryBusy) {
              setCategoriesModalOpen(false);
            }
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="categories-modal-title"
          >
            <div className="modal-head">
              <h2 id="categories-modal-title" className="modal-head__title">
                Manage Amenity Categories
              </h2>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close categories manager"
                disabled={categoryBusy}
                onClick={() => setCategoriesModalOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>

            <div className="modal-body">
              <form
                onSubmit={handleCreateCategory}
                noValidate
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "flex-end",
                  flexWrap: "wrap",
                }}
              >
                <div className="field" style={{ flex: 1, minWidth: 200 }}>
                  <label htmlFor="new-cat-name" className="field__label">
                    Add New Category
                  </label>
                  <input
                    id="new-cat-name"
                    type="text"
                    className="input"
                    placeholder="e.g. Room Comfort, Hotel Services"
                    value={newCategoryName}
                    onChange={(e) => {
                      setNewCategoryName(e.target.value);
                      if (categoryError) setCategoryError(null);
                    }}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={categoryBusy}
                >
                  {categoryBusy ? "Saving..." : "Add Category"}
                </button>
              </form>

              {categoryFeedback ? (
                <div className="alert alert--success" role="status">
                  {categoryFeedback}
                </div>
              ) : null}

              {categoryError ? (
                <div className="alert alert--error" role="alert">
                  {categoryError}
                </div>
              ) : null}

              {categories.length === 0 ? (
                <div className="alert alert--info">
                  No categories created yet. Add one above to organize
                  amenities.
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  {categories.map((cat, idx) => {
                    const count =
                      cat.amenityCount ??
                      items.filter((i) => i.categoryId === cat.id).length;
                    const isEditing = editingCatId === cat.id;

                    return (
                      <div
                        key={cat.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 10,
                          padding: "10px 12px",
                          borderRadius: 6,
                          border: "1px solid var(--border)",
                          background: "var(--bg-warm)",
                          flexWrap: "wrap",
                        }}
                      >
                        {isEditing ? (
                          <div
                            style={{
                              display: "flex",
                              gap: 8,
                              flex: 1,
                              minWidth: 220,
                              alignItems: "center",
                              flexWrap: "wrap",
                            }}
                          >
                            <input
                              type="text"
                              className="input"
                              aria-label="Edit category name"
                              style={{ flex: 1, minWidth: 160 }}
                              value={editingCatName}
                              onChange={(e) => setEditingCatName(e.target.value)}
                            />
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={categoryBusy}
                              onClick={() => void handleSaveRenameCategory(cat.id)}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              disabled={categoryBusy}
                              onClick={() => {
                                setEditingCatId(null);
                                setEditingCatName("");
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <div>
                              <div className="cell-primary">
                                #{idx + 1} · {cat.name}
                              </div>
                              <div className="cell-secondary">
                                {count}{" "}
                                {count === 1 ? "amenity" : "amenities"}
                              </div>
                            </div>

                            <div className="row-actions">
                              <OrderControls
                                position={idx + 1}
                                count={categories.length}
                                label={cat.name}
                                disabled={categoryBusy}
                                onMove={(direction) =>
                                  void handleMoveCategory(idx, direction)
                                }
                              />
                              <RowActionsMenu
                                label={cat.name}
                                disabled={categoryBusy}
                                items={[
                                  {
                                    label: "Rename",
                                    onSelect: () => {
                                      setEditingCatId(cat.id);
                                      setEditingCatName(cat.name);
                                      setCategoryError(null);
                                    },
                                  },
                                  {
                                    label: "Remove",
                                    destructive: true,
                                    onSelect: () =>
                                      void handleDeleteCategory(cat),
                                  },
                                ]}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="modal-foot">
              <button
                type="button"
                className="btn btn-outline"
                disabled={categoryBusy}
                onClick={() => setCategoriesModalOpen(false)}
              >
                Done
              </button>
            </div>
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
