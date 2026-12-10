"use client";

import { useEffect, useState } from "react";
import {
  Briefcase,
  Building2,
  CalendarClock,
  CreditCard,
  MapPin,
  Plus,
  Search,
  Tag,
  X,
} from "lucide-react";
import { toast } from "sonner";

import type {
  CardProvider,
  Department,
  Email,
  EmailExpiryStatus,
  EmailFilters,
  Purpose,
  ServiceProvider,
  UsedIn,
} from "@/types/email";
import {
  deleteEmail,
  listCardProviders,
  listDepartments,
  listEmails,
  listPurposes,
  listServiceProviders,
  listUsedIn,
} from "@/features/emails/api";
import { EmailTable } from "@/features/emails/components/EmailTable";
import { EmailForm } from "@/features/emails/components/EmailForm";
import { EmailDetails } from "@/features/emails/components/EmailDetails";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { FilterSelect } from "@/components/common/filter-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ALL = "__all__";

export function EmailsView() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);

  const [departments, setDepartments] = useState<Department[]>([]);
  const [purposes, setPurposes] = useState<Purpose[]>([]);
  const [usedInOptions, setUsedInOptions] = useState<UsedIn[]>([]);
  const [serviceProviders, setServiceProviders] = useState<ServiceProvider[]>([]);
  const [cardProviders, setCardProviders] = useState<CardProvider[]>([]);

  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState<string>(ALL);
  const [purposeId, setPurposeId] = useState<string>(ALL);
  const [usedInId, setUsedInId] = useState<string>(ALL);
  const [serviceProviderId, setServiceProviderId] = useState<string>(ALL);
  const [cardProviderId, setCardProviderId] = useState<string>(ALL);
  const [expiryStatus, setExpiryStatus] = useState<string>(ALL);

  const [formOpen, setFormOpen] = useState(false);
  const [formEmail, setFormEmail] = useState<Email | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsEmail, setDetailsEmail] = useState<Email | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Email | null>(null);

  useEffect(() => {
    listDepartments().then(setDepartments);
    listPurposes().then(setPurposes);
    listUsedIn().then(setUsedInOptions);
    listServiceProviders().then(setServiceProviders);
    listCardProviders().then(setCardProviders);
  }, []);

  // A manual bump to force a reload (e.g. after create/edit/delete) even
  // when the filters themselves haven't changed.
  const [refreshToken, setRefreshToken] = useState(0);
  function refetch() {
    setRefreshToken((t) => t + 1);
  }

  // Flip on the loading flag as soon as the filters (or a manual refetch)
  // change, adjusted during render rather than inside the effect — see
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const depsKey = [
    search,
    departmentId,
    purposeId,
    usedInId,
    serviceProviderId,
    cardProviderId,
    expiryStatus,
    refreshToken,
  ].join("|");
  const [lastDepsKey, setLastDepsKey] = useState(depsKey);
  if (depsKey !== lastDepsKey) {
    setLastDepsKey(depsKey);
    setLoading(true);
  }

  useEffect(() => {
    let ignore = false;
    const filters: EmailFilters = {
      q: search || undefined,
      departmentId: departmentId === ALL ? undefined : departmentId,
      purposeId: purposeId === ALL ? undefined : purposeId,
      usedInId: usedInId === ALL ? undefined : usedInId,
      serviceProviderId: serviceProviderId === ALL ? undefined : serviceProviderId,
      cardProviderId: cardProviderId === ALL ? undefined : cardProviderId,
      expiryStatus: expiryStatus === ALL ? undefined : (expiryStatus as EmailExpiryStatus),
    };
    listEmails(filters).then((result) => {
      if (!ignore) {
        setEmails(result);
        setLoading(false);
      }
    });
    return () => {
      ignore = true;
    };
  }, [search, departmentId, purposeId, usedInId, serviceProviderId, cardProviderId, expiryStatus, refreshToken]);

  function openCreate() {
    setFormEmail(null);
    setFormOpen(true);
  }

  function openEdit(email: Email) {
    setDetailsOpen(false);
    setFormEmail(email);
    setFormOpen(true);
  }

  function openDetails(email: Email) {
    setDetailsEmail(email);
    setDetailsOpen(true);
  }

  function openDelete(email: Email) {
    setDetailsOpen(false);
    setDeleteTarget(email);
    setDeleteOpen(true);
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    await deleteEmail(deleteTarget.id);
    toast.success("Email deleted");
    refetch();
  }

  const hasFilters =
    search ||
    departmentId !== ALL ||
    purposeId !== ALL ||
    usedInId !== ALL ||
    serviceProviderId !== ALL ||
    cardProviderId !== ALL ||
    expiryStatus !== ALL;

  function clearFilters() {
    setSearch("");
    setDepartmentId(ALL);
    setPurposeId(ALL);
    setUsedInId(ALL);
    setServiceProviderId(ALL);
    setCardProviderId(ALL);
    setExpiryStatus(ALL);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Emails</h1>
          <p className="text-sm text-muted-foreground">
            Track email accounts, who owns them, what they are used for, and when they expire.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add email
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search email, made by, or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>

        <FilterSelect
          icon={Briefcase}
          label="Department"
          value={departmentId}
          onChange={setDepartmentId}
          options={[
            { value: ALL, label: "All" },
            ...departments.map((d) => ({ value: d.id, label: d.name })),
          ]}
        />

        <FilterSelect
          icon={Tag}
          label="Purpose"
          value={purposeId}
          onChange={setPurposeId}
          options={[
            { value: ALL, label: "All" },
            ...purposes.map((p) => ({ value: p.id, label: p.name })),
          ]}
        />

        <FilterSelect
          icon={MapPin}
          label="Used in"
          value={usedInId}
          onChange={setUsedInId}
          options={[
            { value: ALL, label: "All" },
            ...usedInOptions.map((u) => ({ value: u.id, label: u.name })),
          ]}
        />

        <FilterSelect
          icon={Building2}
          label="Service"
          value={serviceProviderId}
          onChange={setServiceProviderId}
          options={[
            { value: ALL, label: "All" },
            ...serviceProviders.map((s) => ({ value: s.id, label: s.name })),
          ]}
        />

        <FilterSelect
          icon={CreditCard}
          label="Card"
          value={cardProviderId}
          onChange={setCardProviderId}
          options={[
            { value: ALL, label: "All" },
            ...cardProviders.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />

        <FilterSelect
          icon={CalendarClock}
          label="Expiry"
          value={expiryStatus}
          onChange={setExpiryStatus}
          options={[
            { value: ALL, label: "Any" },
            { value: "active", label: "Active" },
            { value: "expiring-soon", label: "Expiring soon" },
            { value: "expired", label: "Expired" },
            { value: "no-expiry", label: "No expiry" },
          ]}
        />

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="mr-1 h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>

      <EmailTable
        emails={emails}
        loading={loading}
        onView={openDetails}
        onEdit={openEdit}
        onDelete={openDelete}
      />

      <EmailForm
        open={formOpen}
        onOpenChange={setFormOpen}
        email={formEmail}
        onSaved={() => refetch()}
      />

      <EmailDetails
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        email={detailsEmail}
        onEdit={openEdit}
        onDelete={openDelete}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this email?"
        description={
          deleteTarget
            ? `This will permanently remove "${deleteTarget.emailAddress}" and its stored password. This can't be undone.`
            : ""
        }
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
