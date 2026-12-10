// Shared contract between the frontend and the future Express/Postgres backend.
// Keep this in sync with backend/prisma/schema.prisma once the backend exists.

export interface Purpose {
  id: string;
  name: string;
}

export interface UsedIn {
  id: string;
  name: string;
}

export interface ServiceProvider {
  id: string;
  name: string;
}

export interface Department {
  id: string;
  name: string;
}

export interface CardProvider {
  id: string;
  name: string;
}

export interface Email {
  id: string;
  emailAddress: string;
  madeBy: string;
  department: Department;
  purpose: Purpose;
  usedIn: UsedIn[];
  serviceProvider: ServiceProvider;
  cardProvider: CardProvider | null; // optional — not every email has a card tied to it
  mobileNumber: string | null; // optional
  purchasedDate: string | null; // ISO date string — null if dates aren't tracked for this email
  expireDate: string | null; // ISO date string
  createdAt: string;
  updatedAt: string;
  // Password is intentionally never present on list/detail payloads.
  // It is fetched separately via revealEmailPassword().
}

export interface EmailInput {
  emailAddress: string;
  madeBy: string;
  password: string; // plaintext on the wire only for create/update; encrypted at rest
  departmentId: string;
  purposeId: string;
  usedInIds: string[];
  serviceProviderId: string;
  cardProviderId: string | null;
  mobileNumber: string | null;
  purchasedDate: string | null;
  expireDate: string | null;
}

export type EmailUpdateInput = Partial<EmailInput>;

export type EmailExpiryStatus = "active" | "expiring-soon" | "expired" | "no-expiry";

export interface EmailFilters {
  q?: string;
  departmentId?: string;
  purposeId?: string;
  usedInId?: string;
  serviceProviderId?: string;
  cardProviderId?: string;
  expiryStatus?: EmailExpiryStatus;
}
