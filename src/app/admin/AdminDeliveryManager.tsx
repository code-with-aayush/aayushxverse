"use client";

import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { UploadCloud, FileArchive, Link2, FileText, Pencil, Trash2, Check, X, Loader2 } from "lucide-react";
import { addDeliveryItems, deleteDeliveryItem, updateDeliveryItem } from "./actions";

export type DeliveryItem = {
  id: string;
  type: "link" | "note" | "file";
  label: string;
  value: string;
  originalFilename: string | null;
  sizeBytes: number | null;
};

export type DraftDeliveryItem =
  | { type: "link" | "note"; label: string; value: string }
  | { type: "file"; label: string; value: string; originalFilename: string; sizeBytes: number };

type Props = {
  bookingId: string;
  deliveryItems: DeliveryItem[];
  draftItems: DraftDeliveryItem[];
  setDraftItems: React.Dispatch<React.SetStateAction<DraftDeliveryItem[]>>;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
};

function formatBytes(value: number | null) {
  if (!value) return "";
  return value >= 1024 * 1024
    ? (value / (1024 * 1024)).toFixed(1) + " MB"
    : Math.ceil(value / 1024) + " KB";
}

export function AdminDeliveryManager({
  bookingId,
  deliveryItems,
  draftItems,
  setDraftItems,
  onSuccess,
  onError,
}: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  const [deliveryType, setDeliveryType] = useState<"link" | "note" | "file">("link");
  const [deliveryLabel, setDeliveryLabel] = useState("");
  const [deliveryValue, setDeliveryValue] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Existing item editing state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editValue, setEditValue] = useState("");

  // Draft item editing state
  const [editingDraftIndex, setEditingDraftIndex] = useState<number | null>(null);
  const [editDraftLabel, setEditDraftLabel] = useState("");
  const [editDraftValue, setEditDraftValue] = useState("");

  const remainingItems = 10 - deliveryItems.length - draftItems.length;

  function addTextDraft() {
    const label = deliveryLabel.trim();
    const value = deliveryValue.trim();
    if (!label || !value) {
      onError("Add a label and a value first.");
      return;
    }
    if (remainingItems < 1) {
      onError("Maximum 10 delivery items per booking.");
      return;
    }
    setDraftItems((items) => [...items, { type: deliveryType as "link" | "note", label, value }]);
    setDeliveryLabel("");
    setDeliveryValue("");
  }

  async function processZipFile(file: File) {
    if (remainingItems < 1) {
      onError("Maximum 10 delivery items per booking.");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".zip") || file.size > 300 * 1024 * 1024) {
      onError("Choose a ZIP file no larger than 300 MB.");
      return;
    }
    const signature = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    const isZip =
      signature.length === 4 &&
      signature[0] === 0x50 &&
      signature[1] === 0x4b &&
      (signature[2] === 0x03 || signature[2] === 0x05 || signature[2] === 0x07) &&
      (signature[3] === 0x04 || signature[3] === 0x06 || signature[3] === 0x08);
    if (!isZip) {
      onError("This file is not a valid ZIP archive.");
      return;
    }

    const label = deliveryLabel.trim() || "Source code ZIP";
    const key = "delivery/" + bookingId + "/" + crypto.randomUUID() + ".zip";
    setIsUploading(true);
    try {
      let pathname = "";
      try {
        const blob = await upload(key, file, {
          access: "private",
          contentType: "application/zip",
          multipart: true,
          handleUploadUrl: "/api/admin/bookings/" + bookingId + "/delivery-upload",
          clientPayload: JSON.stringify({ bookingId }),
        });
        pathname = blob.pathname;
      } catch (blobErr) {
        // Fallback to direct local server upload (for local dev without Vercel Blob token)
        const fd = new FormData();
        fd.set("file", file);
        const res = await fetch("/api/admin/bookings/" + bookingId + "/local-upload", {
          method: "POST",
          body: fd,
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || (blobErr instanceof Error ? blobErr.message : "ZIP upload failed"));
        }
        const data = await res.json();
        pathname = data.pathname;
      }

      setDraftItems((items) => [
        ...items,
        {
          type: "file",
          label,
          value: pathname,
          originalFilename: file.name,
          sizeBytes: file.size,
        },
      ]);
      setDeliveryLabel("");
      onSuccess("ZIP uploaded. Deliver the project to make it available to the customer.");
    } catch (err) {
      console.error("[upload-zip]", err);
      onError(err instanceof Error ? err.message : "ZIP upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleDeliver() {
    if (!draftItems.length) {
      onError("Add at least one new delivery item before delivering.");
      return;
    }
    const formData = new FormData();
    formData.set("bookingId", bookingId);
    formData.set("items", JSON.stringify(draftItems));
    startTransition(async () => {
      const result = await addDeliveryItems(formData);
      if (!result.ok) {
        onError(result.error);
        return;
      }
      setDraftItems([]);
      onSuccess("Project delivered and customer notified via email.");
      router.refresh();
    });
  }

  function startEditExisting(item: DeliveryItem) {
    setEditingItemId(item.id);
    setEditLabel(item.label);
    setEditValue(item.value);
  }

  function saveEditExisting(itemId: string) {
    const formData = new FormData();
    formData.set("itemId", itemId);
    formData.set("label", editLabel);
    formData.set("value", editValue);
    startTransition(async () => {
      const result = await updateDeliveryItem(formData);
      if (!result.ok) {
        onError(result.error);
      } else {
        setEditingItemId(null);
        onSuccess("Delivery item updated.");
        router.refresh();
      }
    });
  }

  function startEditDraft(index: number) {
    const item = draftItems[index];
    setEditingDraftIndex(index);
    setEditDraftLabel(item.label);
    setEditDraftValue(item.value);
  }

  function saveEditDraft(index: number) {
    if (!editDraftLabel.trim()) {
      onError("Label cannot be empty.");
      return;
    }
    setDraftItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        if (item.type === "file") {
          return { ...item, label: editDraftLabel.trim() };
        }
        return { ...item, label: editDraftLabel.trim(), value: editDraftValue.trim() };
      })
    );
    setEditingDraftIndex(null);
    onSuccess("Draft updated.");
  }

  function removeExisting(itemId: string) {
    startTransition(async () => {
      const result = await deleteDeliveryItem(itemId);
      if (!result.ok) onError(result.error);
      else {
        onSuccess("Delivery item removed.");
        router.refresh();
      }
    });
  }

  return (
    <section style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid var(--line)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
        <h4 style={{ fontSize: "14px", fontWeight: 600 }}>
          Delivery Items ({deliveryItems.length + draftItems.length}/10)
        </h4>
        <span style={{ fontSize: "12px", color: "var(--text-soft)" }}>
          {remainingItems} remaining slot{remainingItems === 1 ? "" : "s"}
        </span>
      </div>

      {/* Existing saved items */}
      {deliveryItems.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" }}>
          {deliveryItems.map((item) => (
            <div
              key={item.id}
              style={{
                border: "1px solid var(--line)",
                borderRadius: "8px",
                background: "var(--card-soft, rgba(255,255,255,0.02))",
                padding: "10px 14px",
                fontSize: "13px",
              }}
            >
              {editingItemId === item.id ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      className="input-field"
                      style={{ marginTop: 0, flex: 1 }}
                      value={editLabel}
                      onChange={(e) => setEditLabel(e.target.value)}
                      placeholder="Item label"
                    />
                    <button
                      onClick={() => saveEditExisting(item.id)}
                      disabled={isPending}
                      className="btn-primary"
                      style={{ marginTop: 0, padding: "4px 10px", fontSize: "12px" }}
                    >
                      <Check style={{ width: 14, height: 14, marginRight: 4 }} /> Save
                    </button>
                    <button
                      onClick={() => setEditingItemId(null)}
                      className="btn-secondary"
                      style={{ marginTop: 0, padding: "4px 10px", fontSize: "12px" }}
                    >
                      <X style={{ width: 14, height: 14 }} />
                    </button>
                  </div>
                  {item.type !== "file" && (
                    <textarea
                      className="input-field"
                      style={{ marginTop: 0, minHeight: "56px" }}
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      placeholder={item.type === "link" ? "https://..." : "Note content"}
                    />
                  )}
                </div>
              ) : (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                    {item.type === "file" && <FileArchive style={{ width: 16, height: 16, color: "var(--accent)", flexShrink: 0 }} />}
                    {item.type === "link" && <Link2 style={{ width: 16, height: 16, color: "#60A5FA", flexShrink: 0 }} />}
                    {item.type === "note" && <FileText style={{ width: 16, height: 16, color: "#F59E0B", flexShrink: 0 }} />}
                    <div style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>
                      <strong>{item.label}</strong>
                      <span style={{ color: "var(--text-soft)", marginLeft: "6px" }}>
                        {item.type === "file" ? `${item.originalFilename ?? "ZIP"} (${formatBytes(item.sizeBytes)})` : item.value}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                    <button
                      onClick={() => startEditExisting(item)}
                      disabled={isPending}
                      className="btn-secondary"
                      style={{ marginTop: 0, padding: "4px 8px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <Pencil style={{ width: 12, height: 12 }} /> Edit
                    </button>
                    <button
                      onClick={() => removeExisting(item.id)}
                      disabled={isPending}
                      className="btn-secondary"
                      style={{ marginTop: 0, padding: "4px 8px", fontSize: "12px", color: "#EF4444", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <Trash2 style={{ width: 12, height: 12 }} /> Remove
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pending draft items */}
      {draftItems.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" }}>
          {draftItems.map((item, idx) => (
            <div
              key={item.value + idx}
              style={{
                border: "1px dashed var(--accent)",
                borderRadius: "8px",
                background: "rgba(147, 138, 135, 0.04)",
                padding: "10px 14px",
                fontSize: "13px",
              }}
            >
              {editingDraftIndex === idx ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      className="input-field"
                      style={{ marginTop: 0, flex: 1 }}
                      value={editDraftLabel}
                      onChange={(e) => setEditDraftLabel(e.target.value)}
                      placeholder="Item label"
                    />
                    <button
                      onClick={() => saveEditDraft(idx)}
                      className="btn-primary"
                      style={{ marginTop: 0, padding: "4px 10px", fontSize: "12px" }}
                    >
                      <Check style={{ width: 14, height: 14, marginRight: 4 }} /> Save
                    </button>
                    <button
                      onClick={() => setEditingDraftIndex(null)}
                      className="btn-secondary"
                      style={{ marginTop: 0, padding: "4px 10px", fontSize: "12px" }}
                    >
                      <X style={{ width: 14, height: 14 }} />
                    </button>
                  </div>
                  {item.type !== "file" && (
                    <textarea
                      className="input-field"
                      style={{ marginTop: 0, minHeight: "56px" }}
                      value={editDraftValue}
                      onChange={(e) => setEditDraftValue(e.target.value)}
                      placeholder={item.type === "link" ? "https://..." : "Note content"}
                    />
                  )}
                </div>
              ) : (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                    <span style={{ fontSize: "11px", textTransform: "uppercase", background: "var(--accent)", color: "#0A0A0B", padding: "2px 6px", borderRadius: "4px", fontWeight: 700 }}>
                      Draft
                    </span>
                    <strong>{item.label}</strong>
                    <span style={{ color: "var(--text-soft)", fontSize: "12px" }}>
                      · {item.type === "file" ? `${item.originalFilename} (${formatBytes(item.sizeBytes)})` : item.type}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                    <button
                      onClick={() => startEditDraft(idx)}
                      className="btn-secondary"
                      style={{ marginTop: 0, padding: "4px 8px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <Pencil style={{ width: 12, height: 12 }} /> Edit
                    </button>
                    <button
                      onClick={() => setDraftItems((items) => items.filter((_, current) => current !== idx))}
                      className="btn-secondary"
                      style={{ marginTop: 0, padding: "4px 8px", fontSize: "12px" }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Item creation controls */}
      {remainingItems > 0 && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "10px", padding: "14px", marginTop: "10px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: "10px", alignItems: "center" }}>
            <select
              className="input-field"
              value={deliveryType}
              onChange={(e) => setDeliveryType(e.target.value as "link" | "note" | "file")}
              style={{ marginTop: 0 }}
            >
              <option value="link">🔗 HTTPS Link</option>
              <option value="note">📝 Text Note</option>
              <option value="file">📦 ZIP Archive</option>
            </select>
            <input
              className="input-field"
              value={deliveryLabel}
              onChange={(e) => setDeliveryLabel(e.target.value)}
              placeholder={deliveryType === "file" ? "Label (e.g. Source Code ZIP)" : deliveryType === "link" ? "Label (e.g. GitHub Repo / Demo)" : "Label (e.g. Setup Instructions)"}
              style={{ marginTop: 0 }}
            />
          </div>

          {/* Form bodies depending on type */}
          {deliveryType === "file" ? (
            <div style={{ marginTop: "12px" }}>
              <input
                ref={fileInputRef}
                type="file"
                accept=".zip,application/zip,application/x-zip-compressed"
                disabled={isUploading}
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void processZipFile(file);
                  e.currentTarget.value = "";
                }}
              />
              <div
                onClick={() => !isUploading && fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) void processZipFile(file);
                }}
                style={{
                  border: isDragging ? "2px dashed var(--accent)" : "2px dashed var(--line)",
                  borderRadius: "10px",
                  padding: "24px 16px",
                  textAlign: "center",
                  cursor: isUploading ? "not-allowed" : "pointer",
                  background: isDragging ? "rgba(147, 138, 135, 0.08)" : "transparent",
                  transition: "all 0.2s ease",
                }}
              >
                {isUploading ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                    <Loader2 style={{ width: 26, height: 26, color: "var(--accent)" }} className="animate-spin" />
                    <span style={{ fontSize: "13.5px", fontWeight: 600 }}>Uploading ZIP archive securely…</span>
                    <span style={{ fontSize: "12px", color: "var(--text-soft)" }}>Streaming directly to private storage</span>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                    <div style={{ width: 38, height: 38, borderRadius: "50%", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "4px" }}>
                      <UploadCloud style={{ width: 20, height: 20, color: "var(--accent)" }} />
                    </div>
                    <span style={{ fontSize: "13.5px", fontWeight: 600 }}>Click to browse or drag & drop ZIP file</span>
                    <span style={{ fontSize: "12px", color: "var(--text-soft)" }}>Supports .ZIP source archives up to 300 MB</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <textarea
                className="input-field"
                value={deliveryValue}
                onChange={(e) => setDeliveryValue(e.target.value)}
                placeholder={deliveryType === "link" ? "https://github.com/username/repo or https://drive.google.com/..." : "Write project setup notes, database configs, or credentials here..."}
                style={{ marginTop: 0, minHeight: deliveryType === "note" ? "88px" : "48px" }}
              />
              <button
                type="button"
                onClick={addTextDraft}
                className="btn-secondary"
                style={{ marginTop: 0, alignSelf: "flex-start", fontSize: "13px" }}
              >
                + Add item to delivery
              </button>
            </div>
          )}
        </div>
      )}

      {draftItems.length > 0 && (
        <button
          onClick={handleDeliver}
          disabled={isPending || isUploading}
          className="btn-secondary"
          style={{ marginTop: "16px", width: "100%" }}
        >
          {isPending ? "Saving..." : `Save Staged Deliverables (${draftItems.length} items)`}
        </button>
      )}
    </section>
  );
}
