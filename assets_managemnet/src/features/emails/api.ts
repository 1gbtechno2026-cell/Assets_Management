import type {
  CardProvider,
  Department,
  Email,
  EmailFilters,
  EmailInput,
  EmailUpdateInput,
  Purpose,
  ServiceProvider,
  UsedIn,
} from "@/types/email";

/**
 * Mock, in-memory implementation of the emails API contract.
 *
 * This is a stand-in for the future Express + Postgres backend. Every
 * function here mirrors a planned REST endpoint (see project plan):
 *   listEmails        -> GET  /api/emails
 *   getEmail          -> GET  /api/emails/:id
 *   createEmail       -> POST /api/emails
 *   updateEmail       -> PATCH /api/emails/:id
 *   deleteEmail       -> DELETE /api/emails/:id
 *   revealEmailPassword -> POST /api/emails/:id/reveal
 *   listPurposes/createPurpose -> GET/POST /api/purposes
 *   listUsedIn/createUsedIn -> GET/POST /api/used-in
 *   listServiceProviders/createServiceProvider -> GET/POST /api/service-providers
 *   listDepartments/createDepartment -> GET/POST /api/departments
 *   listCardProviders/createCardProvider -> GET/POST /api/card-providers
 *
 * When the real backend exists, swap the bodies of these functions for
 * `fetch()` calls — the call sites in components should not need to change.
 */

const LATENCY_MS = 250;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS));
}

function id(): string {
  return crypto.randomUUID();
}

function nowIso(): string {
  return new Date().toISOString();
}

// ---- Lookup tables (pre-populated, extensible from the UI) ----

let departments: Department[] = [
  { id: id(), name: "HR" },
  { id: id(), name: "Accounts" },
  { id: id(), name: "Admin" },
  { id: id(), name: "IT" },
  { id: id(), name: "Ordering Team" },
  { id: id(), name: "Director" },
  { id: id(), name: "Manager" },
];

let purposes: Purpose[] = [
  { id: id(), name: "Banking" },
  { id: id(), name: "Shopping" },
  { id: id(), name: "Work" },
  { id: id(), name: "Personal" },
  { id: id(), name: "Marketing" },
];

let usedIn: UsedIn[] = [
  { id: id(), name: "Axis Bank" },
  { id: id(), name: "Dash Mobiles" },
  { id: id(), name: "Swiggy" },
  { id: id(), name: "Zomato" },
  { id: id(), name: "Amazon" },
];

let serviceProviders: ServiceProvider[] = [
  { id: id(), name: "Gmail" },
  { id: id(), name: "Outlook" },
  { id: id(), name: "Zoho Mail" },
  { id: id(), name: "Yahoo" },
];

let cardProviders: CardProvider[] = [
  { id: id(), name: "HDFC Bank" },
  { id: id(), name: "Axis Bank" },
  { id: id(), name: "ICICI Bank" },
  { id: id(), name: "Company Amex" },
];

// ---- Emails store ----

interface EmailRecord extends Email {
  _password: string; // mock-only plaintext store; real backend stores AES-GCM ciphertext
}

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

let emails: EmailRecord[] = [
  {
    id: id(),
    emailAddress: "accounts.axis@dashcompany.com",
    madeBy: "Priya Sharma",
    department: departments[1], // Accounts
    purpose: purposes[0],
    usedIn: [usedIn[0]],
    serviceProvider: serviceProviders[0],
    cardProvider: cardProviders[0],
    mobileNumber: "+91 98765 43210",
    purchasedDate: addDays(-400),
    expireDate: addDays(20),
    createdAt: nowIso(),
    updatedAt: nowIso(),
    _password: "Tr0ub4dor&3",
  },
  {
    id: id(),
    emailAddress: "orders.dashmobiles@dashcompany.com",
    madeBy: "Rahul Verma",
    department: departments[4], // Ordering Team
    purpose: purposes[1],
    usedIn: [usedIn[1], usedIn[2]],
    serviceProvider: serviceProviders[1],
    cardProvider: cardProviders[1],
    mobileNumber: "+91 91234 56789",
    purchasedDate: addDays(-120),
    expireDate: addDays(-5),
    createdAt: nowIso(),
    updatedAt: nowIso(),
    _password: "correcthorsebattery",
  },
  {
    id: id(),
    emailAddress: "internal.ops@dashcompany.com",
    madeBy: "Priya Sharma",
    department: departments[3], // IT
    purpose: purposes[2],
    usedIn: [],
    serviceProvider: serviceProviders[2],
    cardProvider: null,
    mobileNumber: null,
    purchasedDate: addDays(-800),
    expireDate: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    _password: "hunter2hunter2",
  },
];

function strip(record: EmailRecord): Email {
  return {
    id: record.id,
    emailAddress: record.emailAddress,
    madeBy: record.madeBy,
    department: record.department,
    purpose: record.purpose,
    usedIn: record.usedIn,
    serviceProvider: record.serviceProvider,
    cardProvider: record.cardProvider,
    mobileNumber: record.mobileNumber,
    purchasedDate: record.purchasedDate,
    expireDate: record.expireDate,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

// ---- Emails CRUD ----

export async function listEmails(filters: EmailFilters = {}): Promise<Email[]> {
  let result = emails;

  if (filters.q) {
    const q = filters.q.toLowerCase();
    result = result.filter(
      (e) =>
        e.emailAddress.toLowerCase().includes(q) ||
        e.madeBy.toLowerCase().includes(q) ||
        (e.mobileNumber?.toLowerCase().includes(q) ?? false)
    );
  }
  if (filters.departmentId) {
    result = result.filter((e) => e.department.id === filters.departmentId);
  }
  if (filters.purposeId) {
    result = result.filter((e) => e.purpose.id === filters.purposeId);
  }
  if (filters.usedInId) {
    result = result.filter((e) => e.usedIn.some((u) => u.id === filters.usedInId));
  }
  if (filters.serviceProviderId) {
    result = result.filter((e) => e.serviceProvider.id === filters.serviceProviderId);
  }
  if (filters.cardProviderId) {
    result = result.filter((e) => e.cardProvider?.id === filters.cardProviderId);
  }
  if (filters.expiryStatus) {
    result = result.filter((e) => getExpiryStatus(e.expireDate) === filters.expiryStatus);
  }

  return delay(result.map(strip));
}

export async function getEmail(emailId: string): Promise<Email | undefined> {
  const record = emails.find((e) => e.id === emailId);
  return delay(record ? strip(record) : undefined);
}

export async function createEmail(input: EmailInput): Promise<Email> {
  const department = departments.find((d) => d.id === input.departmentId);
  const purpose = purposes.find((p) => p.id === input.purposeId);
  const serviceProvider = serviceProviders.find((s) => s.id === input.serviceProviderId);
  const cardProvider = input.cardProviderId
    ? cardProviders.find((c) => c.id === input.cardProviderId)
    : null;
  if (!department) throw new Error("Unknown department");
  if (!purpose) throw new Error("Unknown purpose");
  if (!serviceProvider) throw new Error("Unknown service provider");
  if (input.cardProviderId && !cardProvider) throw new Error("Unknown card provider");

  const record: EmailRecord = {
    id: id(),
    emailAddress: input.emailAddress,
    madeBy: input.madeBy,
    department,
    purpose,
    usedIn: usedIn.filter((u) => input.usedInIds.includes(u.id)),
    serviceProvider,
    cardProvider: cardProvider ?? null,
    mobileNumber: input.mobileNumber || null,
    purchasedDate: input.purchasedDate,
    expireDate: input.expireDate,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    _password: input.password,
  };
  emails = [record, ...emails];
  return delay(strip(record));
}

export async function updateEmail(emailId: string, input: EmailUpdateInput): Promise<Email> {
  const index = emails.findIndex((e) => e.id === emailId);
  if (index === -1) throw new Error("Email not found");
  const existing = emails[index];

  const department = input.departmentId
    ? departments.find((d) => d.id === input.departmentId)
    : existing.department;
  const purpose = input.purposeId
    ? purposes.find((p) => p.id === input.purposeId)
    : existing.purpose;
  const serviceProvider = input.serviceProviderId
    ? serviceProviders.find((s) => s.id === input.serviceProviderId)
    : existing.serviceProvider;
  const cardProvider = input.cardProviderId !== undefined
    ? (input.cardProviderId ? cardProviders.find((c) => c.id === input.cardProviderId) : null)
    : existing.cardProvider;
  if (!department) throw new Error("Unknown department");
  if (!purpose) throw new Error("Unknown purpose");
  if (!serviceProvider) throw new Error("Unknown service provider");
  if (input.cardProviderId && !cardProvider) throw new Error("Unknown card provider");

  const updated: EmailRecord = {
    ...existing,
    emailAddress: input.emailAddress ?? existing.emailAddress,
    madeBy: input.madeBy ?? existing.madeBy,
    department,
    purpose,
    usedIn: input.usedInIds
      ? usedIn.filter((u) => input.usedInIds!.includes(u.id))
      : existing.usedIn,
    serviceProvider,
    cardProvider: cardProvider ?? null,
    mobileNumber: input.mobileNumber !== undefined ? input.mobileNumber || null : existing.mobileNumber,
    purchasedDate: input.purchasedDate !== undefined ? input.purchasedDate : existing.purchasedDate,
    expireDate: input.expireDate !== undefined ? input.expireDate : existing.expireDate,
    updatedAt: nowIso(),
    _password: input.password ?? existing._password,
  };
  emails[index] = updated;
  return delay(strip(updated));
}

export async function deleteEmail(emailId: string): Promise<void> {
  emails = emails.filter((e) => e.id !== emailId);
  return delay(undefined);
}

export async function revealEmailPassword(emailId: string): Promise<string> {
  const record = emails.find((e) => e.id === emailId);
  if (!record) throw new Error("Email not found");
  return delay(record._password);
}

// ---- Lookup CRUD (list + create-on-the-fly) ----

export async function listDepartments(): Promise<Department[]> {
  return delay(departments);
}

export async function createDepartment(name: string): Promise<Department> {
  const existing = departments.find((d) => d.name.toLowerCase() === name.toLowerCase());
  if (existing) return delay(existing);
  const created = { id: id(), name };
  departments = [...departments, created];
  return delay(created);
}

export async function listCardProviders(): Promise<CardProvider[]> {
  return delay(cardProviders);
}

export async function createCardProvider(name: string): Promise<CardProvider> {
  const existing = cardProviders.find((c) => c.name.toLowerCase() === name.toLowerCase());
  if (existing) return delay(existing);
  const created = { id: id(), name };
  cardProviders = [...cardProviders, created];
  return delay(created);
}

export async function listPurposes(): Promise<Purpose[]> {
  return delay(purposes);
}

export async function createPurpose(name: string): Promise<Purpose> {
  const existing = purposes.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (existing) return delay(existing);
  const created = { id: id(), name };
  purposes = [...purposes, created];
  return delay(created);
}

export async function listUsedIn(): Promise<UsedIn[]> {
  return delay(usedIn);
}

export async function createUsedIn(name: string): Promise<UsedIn> {
  const existing = usedIn.find((u) => u.name.toLowerCase() === name.toLowerCase());
  if (existing) return delay(existing);
  const created = { id: id(), name };
  usedIn = [...usedIn, created];
  return delay(created);
}

export async function listServiceProviders(): Promise<ServiceProvider[]> {
  return delay(serviceProviders);
}

export async function createServiceProvider(name: string): Promise<ServiceProvider> {
  const existing = serviceProviders.find((s) => s.name.toLowerCase() === name.toLowerCase());
  if (existing) return delay(existing);
  const created = { id: id(), name };
  serviceProviders = [...serviceProviders, created];
  return delay(created);
}

// ---- Helpers ----

export function getExpiryStatus(expireDate: string | null): "active" | "expiring-soon" | "expired" | "no-expiry" {
  if (!expireDate) return "no-expiry";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expireDate);
  const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "expired";
  if (diffDays <= 30) return "expiring-soon";
  return "active";
}
