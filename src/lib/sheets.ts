import { google } from "googleapis";

/**
 * Append a booking row to the Google Sheet ledger.
 * One-time setup: create a service account at
 * https://console.cloud.google.com/iam-admin/serviceaccounts
 * share the target Google Sheet with that service account email.
 *
 * If GOOGLE_SERVICE_ACCOUNT_KEY or GOOGLE_SHEET_ID is missing,
 * this is a no-op (logs a warning). The rest of the app keeps working.
 */

type BookingRow = {
  bookingId: string;
  userName: string | null;
  userEmail: string;
  projectName: string;
  projectPrice: string;
  phone: string;
  college: string;
  year: string;
  branch: string;
  notes?: string;
  createdAt: Date;
};

type ContactRow = {
  name: string;
  email: string;
  message: string;
  createdAt: Date;
};

function parseServiceAccountKey(raw: string): { client_email: string; private_key: string } | null {
  const candidates = new Set<string>();
  const trimmed = raw.trim();

  candidates.add(trimmed);
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
  ) {
    candidates.add(trimmed.slice(1, -1));
  }

  for (const candidate of [...candidates]) {
    if (candidate.includes('\\"')) {
      candidates.add(candidate.replace(/\\"/g, '"'));
    }
  }

  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate);
      const credentials: unknown = typeof parsed === "string" ? JSON.parse(parsed) : parsed;
      if (
        credentials &&
        typeof credentials === "object" &&
        "client_email" in credentials &&
        "private_key" in credentials &&
        typeof credentials.client_email === "string" &&
        typeof credentials.private_key === "string"
      ) {
        return {
          client_email: credentials.client_email,
          private_key: credentials.private_key,
        };
      }
    } catch {
      // Try the next common .env encoding shape.
    }
  }

  return null;
}

function getSheetClient() {
  const keyJson = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!keyJson || !sheetId) return null;

  const credentials = parseServiceAccountKey(keyJson);
  if (!credentials) {
    console.warn("[sheets] GOOGLE_SERVICE_ACCOUNT_KEY is not a valid service-account JSON value - sheets sync disabled");
    return null;
  }

  const auth = new google.auth.JWT({
    email: credentials.client_email,
    key: credentials.private_key.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth });
}

function fmtDate(d: Date): string {
  return d.toISOString().slice(0, 16).replace("T", " ");
}

export async function appendBookingToSheet(row: BookingRow): Promise<void> {
  const sheets = getSheetClient();
  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!sheets || !sheetId) return;

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: "Bookings!A:M",
    valueInputOption: "RAW",
    requestBody: {
      values: [
        [
          fmtDate(row.createdAt),
          row.userName ?? "",
          row.userEmail,
          row.phone,
          row.college,
          row.year,
          row.branch,
          row.projectName,
          row.projectPrice,
          row.notes ?? "",
          row.bookingId,
          "pending",
          "",
        ],
      ],
    },
  });
}

export async function appendContactToSheet(row: ContactRow): Promise<void> {
  const sheets = getSheetClient();
  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!sheets || !sheetId) return;

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: "Contact DMs!A:E",
    valueInputOption: "RAW",
    requestBody: {
      values: [[fmtDate(row.createdAt), row.name, row.email, row.message, row.message.slice(0, 60)]],
    },
  });
}
