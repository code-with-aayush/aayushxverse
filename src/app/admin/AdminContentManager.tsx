"use client";

import { useState, useTransition, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Search,
  Video,
  Download,
  Image as ImageIcon,
  Clock,
  Tag,
  CheckCircle2,
  FileText,
  X,
  Loader2,
} from "lucide-react";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { generateSlug } from "@/lib/content-utils";
import {
  deleteNoteAction, deletePostAction, deleteResourceAction,
  saveNoteAction, savePostAction, saveResourceAction,
} from "./actions";

const ContentEditor = dynamic(
  () => import("@/components/admin/ContentEditor").then((mod) => mod.ContentEditor),
  {
    ssr: false,
    loading: () => <div className="ax-editor-loading">Loading editor…</div>,
  },
);

type Kind = "resource" | "note" | "post";
type Entry = {
  id: string; slug: string; title: string; description: string; category: string;
  contentMarkdown: string; isPublished: boolean; tags?: string[]; videoUrl?: string | null;
  readTime?: string; downloadUrl?: string | null; coverImageUrl?: string | null;
  seoTitle?: string | null; seoDescription?: string | null;
};

const config = {
  resource: {
    label: "Resources",
    singular: "Resource",
    pathPrefix: "/resources",
    categories: ["ai-tools", "web-dev", "dev-setup", "productivity"],
  },
  note: {
    label: "Notes",
    singular: "Note",
    pathPrefix: "/notes",
    categories: ["viva-prep", "full-stack", "college-srs", "interview"],
  },
  post: {
    label: "Blog",
    singular: "Article",
    pathPrefix: "/blog",
    categories: ["web-development", "career", "student-life", "ai-tools", "project-guides"],
  },
} as const;

export function AdminContentManager({ kind, entries }: { kind: Kind; entries: Entry[] }) {
  const [editing, setEditing] = useState<Entry | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const [markdown, setMarkdown] = useState("");
  const [slug, setSlug] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  const options = config[kind];

  const save = kind === "resource" ? saveResourceAction : kind === "note" ? saveNoteAction : savePostAction;
  const remove = kind === "resource" ? deleteResourceAction : kind === "note" ? deleteNoteAction : deletePostAction;

  const publishedCount = useMemo(() => entries.filter((e) => e.isPublished).length, [entries]);
  const draftCount = entries.length - publishedCount;

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const matchesSearch =
        entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && entry.isPublished) ||
        (statusFilter === "draft" && !entry.isPublished);
      return matchesSearch && matchesStatus;
    });
  }, [entries, searchQuery, statusFilter]);

  const startNew = () => {
    const empty: Entry = {
      id: "",
      slug: "",
      title: "",
      description: "",
      category: options.categories[0],
      contentMarkdown: "",
      isPublished: false,
    };
    setEditing(empty);
    setMarkdown("");
    setSlug("");
    setCoverImageUrl("");
    setDownloadUrl("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startEdit = (entry: Entry) => {
    setEditing(entry);
    setMarkdown(entry.contentMarkdown);
    setSlug(entry.slug);
    setCoverImageUrl(entry.coverImageUrl ?? "");
    setDownloadUrl(entry.downloadUrl ?? "");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditing(null);
    setMarkdown("");
    setSlug("");
    setCoverImageUrl("");
    setDownloadUrl("");
  };

  const handleTitleChange = (title: string) => {
    if (!editing?.id) {
      setSlug(generateSlug(title));
    }
  };

  const submit = (formData: FormData) =>
    startTransition(async () => {
      formData.set("contentMarkdown", markdown);
      // Forward the cover image URL for all three content kinds.
      if (coverImageUrl) formData.set("coverImageUrl", coverImageUrl);
      if (kind === "note" && downloadUrl) formData.set("downloadUrl", downloadUrl);
      const result = await save(formData);
      setMessage(result.ok ? `${options.singular} saved successfully.` : result.error);
      if (result.ok) cancelEdit();
    });

  const deleteEntry = (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) return;
    startTransition(async () => {
      await remove(id);
      setMessage(`${options.singular} deleted.`);
    });
  };

  return (
    <section className="ax-cms">
      {/* Header bar */}
      <div className="ax-cms__header">
        <div className="ax-cms__title-group">
          <span className="ax-cms__eyebrow">Content Publishing</span>
          <div className="ax-cms__heading-wrap">
            <h2 className="ax-cms__heading">{options.label}</h2>
            <span className="ax-cms__count-pill">
              {entries.length} {entries.length === 1 ? options.singular : options.label}
            </span>
          </div>
          <p className="ax-cms__subtitle">
            {publishedCount} published · {draftCount} {draftCount === 1 ? "draft" : "drafts"}
          </p>
        </div>

        <button
          type="button"
          className="ax-cms-btn ax-cms-btn--primary"
          onClick={startNew}
        >
          <Plus size={16} />
          New {options.singular}
        </button>
      </div>

      {message && (
        <div
          className={`ax-cms__alert ${
            message.includes("saved") || message.includes("deleted")
              ? "ax-cms__alert--success"
              : "ax-cms__alert--error"
          }`}
        >
          {message}
        </div>
      )}

      {/* Editor Form Modal/Drawer */}
      {editing && (
        <div className="ax-cms-editor-panel">
          <div className="ax-cms-editor-panel__head">
            <div>
              <span className="ax-cms__eyebrow">
                {editing.id ? `Editing ${options.singular}` : `New ${options.singular}`}
              </span>
              <h3 className="ax-cms-editor-panel__title">
                {editing.title || `Untitled ${options.singular}`}
              </h3>
            </div>
            <button
              type="button"
              className="ax-cms-editor-panel__close"
              onClick={cancelEdit}
              aria-label="Close editor"
            >
              <X size={18} />
            </button>
          </div>

          <form action={submit} className="ax-cms-form">
            <input type="hidden" name="id" value={editing.id} />
            <input type="hidden" name="contentMarkdown" value={markdown} />

            <div className="ax-editor-form-grid">
              <label className="ax-form-label">
                Title
                <input
                  name="title"
                  required
                  defaultValue={editing.title}
                  className="ax-form-input"
                  placeholder={`e.g. My Great ${options.singular}`}
                  onChange={(e) => handleTitleChange(e.target.value)}
                />
              </label>

              <label className="ax-form-label">
                Slug (URL Identifier)
                <input
                  name="slug"
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="ax-form-input ax-form-input--mono"
                  placeholder="url-safe-slug"
                />
              </label>
            </div>

            <label className="ax-form-label">
              {kind === "post" ? "Excerpt (Summary)" : "Short Description"}
              <textarea
                name={kind === "post" ? "excerpt" : "description"}
                required
                defaultValue={editing.description}
                className="ax-form-textarea"
                rows={2}
                placeholder="Brief summary shown on cards and search engine results..."
              />
            </label>

            <div className="ax-editor-form-grid">
              <label className="ax-form-label">
                Category
                <select name="category" defaultValue={editing.category} className="ax-form-select">
                  {options.categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              {kind === "resource" && (
                <label className="ax-form-label">
                  Estimated Read Time
                  <input
                    name="readTime"
                    defaultValue={editing.readTime ?? "5 min"}
                    className="ax-form-input"
                    placeholder="e.g. 5 min"
                  />
                </label>
              )}
            </div>

            {kind === "resource" && (
              <>
                <div className="ax-editor-form-grid">
                  <label className="ax-form-label">
                    YouTube Video URL (Optional)
                    <input
                      name="videoUrl"
                      type="url"
                      defaultValue={editing.videoUrl ?? ""}
                      className="ax-form-input"
                      placeholder="https://www.youtube.com/watch?v=..."
                    />
                  </label>
                  <label className="ax-form-label">
                    Tags (Comma separated)
                    <input
                      name="tags"
                      defaultValue={editing.tags?.join(", ") ?? ""}
                      className="ax-form-input"
                      placeholder="react, typescript, nextjs"
                    />
                  </label>
                </div>
                <div className="ax-editor-form-section">
                  <ImageUpload
                    value={coverImageUrl}
                    onChange={setCoverImageUrl}
                    purpose="cover"
                    label="Cover Image (optional - falls back to YouTube thumbnail)"
                  />
                  <input type="hidden" name="coverImageUrl" value={coverImageUrl} />
                </div>
              </>
            )}

            {kind === "note" && (
              <div className="ax-editor-form-section">
                <label className="ax-form-label">
                  Tags (Comma separated)
                  <input
                    name="tags"
                    defaultValue={editing.tags?.join(", ") ?? ""}
                    className="ax-form-input"
                    placeholder="viva, dbms, os, networks"
                  />
                </label>
                <ImageUpload
                  value={coverImageUrl}
                  onChange={setCoverImageUrl}
                  purpose="cover"
                  label="Cover Image (optional)"
                />
                <input type="hidden" name="coverImageUrl" value={coverImageUrl} />
                <ImageUpload
                  value={downloadUrl}
                  onChange={setDownloadUrl}
                  purpose="cover"
                  label="Download File (Attachment)"
                />
                <input type="hidden" name="downloadUrl" value={downloadUrl} />
                <p className="ax-editor-hint">Or paste a direct URL:</p>
                <input
                  type="url"
                  defaultValue={editing.downloadUrl ?? ""}
                  className="ax-form-input"
                  onChange={(e) => setDownloadUrl(e.target.value)}
                  placeholder="https://example.com/file.pdf"
                />
              </div>
            )}

            {kind === "post" && (
              <>
                <label className="ax-form-label">
                  Tags (Comma separated)
                  <input
                    name="tags"
                    defaultValue={editing.tags?.join(", ") ?? ""}
                    className="ax-form-input"
                    placeholder="react, tailwind, performance"
                  />
                </label>
                <div className="ax-editor-form-section">
                  <ImageUpload
                    value={coverImageUrl}
                    onChange={setCoverImageUrl}
                    purpose="cover"
                    label="Cover Image"
                  />
                  <input type="hidden" name="coverImageUrl" value={coverImageUrl} />
                </div>
                <div className="ax-editor-form-grid">
                  <label className="ax-form-label">
                    SEO Meta Title
                    <input
                      name="seoTitle"
                      defaultValue={editing.seoTitle ?? ""}
                      className="ax-form-input"
                      placeholder="Optional custom title for search engines"
                    />
                  </label>
                  <label className="ax-form-label">
                    SEO Meta Description
                    <textarea
                      name="seoDescription"
                      defaultValue={editing.seoDescription ?? ""}
                      className="ax-form-textarea"
                      rows={2}
                      placeholder="Optional custom description for search engines"
                    />
                  </label>
                </div>
              </>
            )}

            {(kind === "resource" || kind === "note") && (
              <div className="ax-editor-form-grid">
                <label className="ax-form-label">
                  SEO Meta Title
                  <input
                    name="seoTitle"
                    defaultValue={editing.seoTitle ?? ""}
                    className="ax-form-input"
                    placeholder="Optional search title; defaults to the page title"
                    maxLength={180}
                  />
                </label>
                <label className="ax-form-label">
                  SEO Meta Description
                  <textarea
                    name="seoDescription"
                    defaultValue={editing.seoDescription ?? ""}
                    className="ax-form-textarea"
                    rows={2}
                    placeholder="Optional search summary; defaults to the page description"
                    maxLength={320}
                  />
                </label>
              </div>
            )}

            <div className="ax-editor-form-section">
              <span className="ax-form-label">Body Content (Rich Text)</span>
              <ContentEditor
                initialContent={editing.contentMarkdown}
                onChange={setMarkdown}
                placeholder={`Write your ${options.singular.toLowerCase()} content…`}
                autosaveKey={`admin-draft-${kind}-${editing.id || "new"}`}
              />
            </div>

            <label className="ax-cms-publish-toggle">
              <input
                name="isPublished"
                type="checkbox"
                defaultChecked={editing.isPublished}
                className="ax-cms-publish-checkbox"
              />
              <span className="ax-cms-publish-label">
                <strong>Publish publicly</strong>
                <small>Make this {options.singular.toLowerCase()} visible to visitors and search engines</small>
              </span>
            </label>

            <div className="ax-cms-form__actions">
              <button
                className="ax-cms-btn ax-cms-btn--secondary"
                type="button"
                onClick={cancelEdit}
              >
                Cancel
              </button>
              <button
                className="ax-cms-btn ax-cms-btn--primary"
                type="submit"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 size={16} className="ax-spin" />
                    Saving…
                  </>
                ) : (
                  `Save ${options.singular}`
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Search Toolbar */}
      {entries.length > 0 && (
        <div className="ax-cms-toolbar">
          <div className="ax-cms-search">
            <Search size={15} className="ax-cms-search__icon" />
            <input
              type="search"
              placeholder={`Search ${options.label.toLowerCase()} by title or slug…`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="ax-cms-search__input"
            />
          </div>

          <div className="ax-cms-filters">
            <button
              type="button"
              className={`ax-cms-filter-btn ${statusFilter === "all" ? "active" : ""}`}
              onClick={() => setStatusFilter("all")}
            >
              All ({entries.length})
            </button>
            <button
              type="button"
              className={`ax-cms-filter-btn ${statusFilter === "published" ? "active" : ""}`}
              onClick={() => setStatusFilter("published")}
            >
              Published ({publishedCount})
            </button>
            <button
              type="button"
              className={`ax-cms-filter-btn ${statusFilter === "draft" ? "active" : ""}`}
              onClick={() => setStatusFilter("draft")}
            >
              Drafts ({draftCount})
            </button>
          </div>
        </div>
      )}

      {/* Content List */}
      {entries.length === 0 ? (
        <div className="ax-cms-empty">
          <div className="ax-cms-empty__icon">
            <FileText size={32} />
          </div>
          <h4 className="ax-cms-empty__title">No {options.label.toLowerCase()} published yet</h4>
          <p className="ax-cms-empty__desc">
            Create your first {options.singular.toLowerCase()} to share knowledge, tutorials, or guides with your audience.
          </p>
          <button
            type="button"
            className="ax-cms-btn ax-cms-btn--primary"
            onClick={startNew}
          >
            <Plus size={16} />
            Create {options.singular}
          </button>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="ax-cms-empty">
          <p className="ax-cms-empty__desc">No {options.label.toLowerCase()} match your filter or search query.</p>
        </div>
      ) : (
        <div className="ax-cms-grid">
          {filteredEntries.map((entry) => {
            const publicUrl = `${options.pathPrefix}/${entry.slug}`;

            return (
              <article key={entry.id} className="ax-cms-card">
                <div className="ax-cms-card__header">
                  <div className="ax-cms-card__badges">
                    <span className="ax-cms-badge ax-cms-badge--category">
                      {entry.category}
                    </span>

                    {entry.isPublished ? (
                      <span className="ax-cms-badge ax-cms-badge--published">
                        <span className="ax-cms-badge__dot ax-cms-badge__dot--published" />
                        Published
                      </span>
                    ) : (
                      <span className="ax-cms-badge ax-cms-badge--draft">
                        <span className="ax-cms-badge__dot ax-cms-badge__dot--draft" />
                        Draft
                      </span>
                    )}

                    {entry.videoUrl && (
                      <span className="ax-cms-badge ax-cms-badge--feature" title="Contains video">
                        <Video size={12} />
                        Video
                      </span>
                    )}

                    {entry.downloadUrl && (
                      <span className="ax-cms-badge ax-cms-badge--feature" title="Contains download attachment">
                        <Download size={12} />
                        Download
                      </span>
                    )}

                    {entry.coverImageUrl && (
                      <span className="ax-cms-badge ax-cms-badge--feature" title="Has cover image">
                        <ImageIcon size={12} />
                        Cover
                      </span>
                    )}
                  </div>

                  <div className="ax-cms-card__actions">
                    <a
                      href={publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ax-cms-action-btn ax-cms-action-btn--view"
                      title="View live public page"
                    >
                      <ExternalLink size={14} />
                      <span>View</span>
                    </a>

                    <button
                      type="button"
                      className="ax-cms-action-btn ax-cms-action-btn--edit"
                      onClick={() => startEdit(entry)}
                      title="Edit content"
                    >
                      <Pencil size={14} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      className="ax-cms-action-btn ax-cms-action-btn--delete"
                      onClick={() => deleteEntry(entry.id, entry.title)}
                      title="Delete entry"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="ax-cms-card__body">
                  <h3 className="ax-cms-card__title">
                    <a href={publicUrl} target="_blank" rel="noopener noreferrer">
                      {entry.title}
                    </a>
                  </h3>

                  <div className="ax-cms-card__slug">
                    <code>{publicUrl}</code>
                  </div>

                  {entry.description && (
                    <p className="ax-cms-card__desc">{entry.description}</p>
                  )}
                </div>

                <div className="ax-cms-card__footer">
                  <div className="ax-cms-card__meta">
                    {entry.readTime && (
                      <span className="ax-cms-meta-item">
                        <Clock size={12} />
                        {entry.readTime}
                      </span>
                    )}
                    {entry.tags && entry.tags.length > 0 && (
                      <div className="ax-cms-tags">
                        {entry.tags.slice(0, 3).map((t) => (
                          <span key={t} className="ax-cms-tag">
                            #{t.trim()}
                          </span>
                        ))}
                        {entry.tags.length > 3 && (
                          <span className="ax-cms-tag-more">+{entry.tags.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

