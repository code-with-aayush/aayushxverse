"use client";

import { useState } from "react";
import { Download, ExternalLink, Copy, Check, FileArchive, Link2, FileText, Sparkles } from "lucide-react";

export type DeliveryCardItem = {
  id: string;
  type: "link" | "note" | "file";
  label: string;
  value: string;
  originalFilename: string | null;
  sizeBytes: number | null;
};

function formatBytes(value: number | null) {
  if (!value) return "";
  return value >= 1024 * 1024 ? (value / (1024 * 1024)).toFixed(1) + " MB" : Math.ceil(value / 1024) + " KB";
}

export function DeliveryCard({ items }: { items: DeliveryCardItem[] }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleCopy(value: string, id: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <div
      style={{
        marginTop: "16px",
        background: "linear-gradient(180deg, rgba(34, 197, 94, 0.08) 0%, rgba(20, 20, 22, 0.6) 100%)",
        border: "1px solid rgba(34, 197, 94, 0.25)",
        borderRadius: "14px",
        padding: "20px 22px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              background: "rgba(34, 197, 94, 0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Sparkles style={{ width: 15, height: 15, color: "#4ADE80" }} />
          </div>
          <div>
            <h4 style={{ fontSize: "15px", fontWeight: 700, color: "#F0FDF4", margin: 0 }}>
              Project Delivered & Unlocked
            </h4>
            <p style={{ fontSize: "12px", color: "var(--text-soft)", margin: 0 }}>
              Instant access to your source code, repositories, and setup instructions.
            </p>
          </div>
        </div>
        <span
          style={{
            fontSize: "11px",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            padding: "3px 8px",
            borderRadius: "6px",
            background: "rgba(34, 197, 94, 0.2)",
            color: "#4ADE80",
          }}
        >
          {items.length} {items.length === 1 ? "Item" : "Items"}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              background: "var(--card)",
              border: "1px solid var(--line)",
              borderRadius: "10px",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                {item.type === "file" && (
                  <div style={{ width: 34, height: 34, borderRadius: "8px", background: "rgba(147, 138, 135, 0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <FileArchive style={{ width: 18, height: 18, color: "var(--accent)" }} />
                  </div>
                )}
                {item.type === "link" && (
                  <div style={{ width: 34, height: 34, borderRadius: "8px", background: "rgba(96, 165, 250, 0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Link2 style={{ width: 18, height: 18, color: "#60A5FA" }} />
                  </div>
                )}
                {item.type === "note" && (
                  <div style={{ width: 34, height: 34, borderRadius: "8px", background: "rgba(245, 158, 11, 0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <FileText style={{ width: 18, height: 18, color: "#F59E0B" }} />
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "14px", fontWeight: 600 }}>{item.label}</div>
                  {item.type === "file" && (
                    <div style={{ fontSize: "12px", color: "var(--text-soft)" }}>
                      {item.originalFilename ?? "source-code.zip"} {item.sizeBytes ? `(${formatBytes(item.sizeBytes)})` : ""}
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                {item.type === "file" && (
                  <a
                    href={`/api/deliveries/${item.id}/download`}
                    className="btn-primary btn-primary--accent"
                    style={{
                      marginTop: 0,
                      padding: "6px 14px",
                      fontSize: "13px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <Download style={{ width: 14, height: 14 }} /> Download ZIP
                  </a>
                )}

                {item.type === "link" && (
                  <>
                    <a
                      href={item.value}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                      style={{
                        marginTop: 0,
                        padding: "6px 12px",
                        fontSize: "13px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <ExternalLink style={{ width: 14, height: 14 }} /> Open Link
                    </a>
                    <button
                      onClick={() => void handleCopy(item.value, item.id)}
                      className="btn-secondary"
                      style={{
                        marginTop: 0,
                        padding: "6px 10px",
                        fontSize: "13px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      {copiedId === item.id ? <Check style={{ width: 14, height: 14, color: "#22C55E" }} /> : <Copy style={{ width: 14, height: 14 }} />}
                      {copiedId === item.id ? "Copied" : "Copy"}
                    </button>
                  </>
                )}

                {item.type === "note" && (
                  <button
                    onClick={() => void handleCopy(item.value, item.id)}
                    className="btn-secondary"
                    style={{
                      marginTop: 0,
                      padding: "6px 12px",
                      fontSize: "13px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    {copiedId === item.id ? <Check style={{ width: 14, height: 14, color: "#22C55E" }} /> : <Copy style={{ width: 14, height: 14 }} />}
                    {copiedId === item.id ? "Copied" : "Copy Note"}
                  </button>
                )}
              </div>
            </div>

            {item.type === "note" && (
              <div
                style={{
                  marginTop: "6px",
                  padding: "10px 12px",
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: "8px",
                  fontSize: "13px",
                  lineHeight: "1.6",
                  color: "var(--text-soft)",
                  whiteSpace: "pre-wrap",
                }}
              >
                {item.value}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}