"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Wand2 } from "lucide-react";
import { toast } from "sonner";

import type { CardProvider, Department, Email, Purpose, ServiceProvider, UsedIn } from "@/types/email";
import {
  createCardProvider,
  createDepartment,
  createEmail,
  createPurpose,
  createServiceProvider,
  createUsedIn,
  listCardProviders,
  listDepartments,
  listPurposes,
  listServiceProviders,
  listUsedIn,
  updateEmail,
} from "@/features/emails/api";
import { CreatableSelect } from "@/components/common/creatable-select";
import { CreatableMultiSelect } from "@/components/common/creatable-multi-select";
import { DatePicker } from "@/components/common/date-picker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EmailFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email?: Email | null;
  onSaved: (email: Email) => void;
}

interface FormState {
  emailAddress: string;
  madeBy: string;
  password: string;
  departmentId: string;
  purposeId: string;
  usedInIds: string[];
  serviceProviderId: string;
  cardProviderId: string; // empty string = none (optional field)
  mobileNumber: string;
  trackDates: boolean; // "Expiry date (if applicable)" checkbox
  purchasedDate: string | null;
  expireDate: string | null;
}

function emptyForm(): FormState {
  return {
    emailAddress: "",
    madeBy: "",
    password: "",
    departmentId: "",
    purposeId: "",
    usedInIds: [],
    serviceProviderId: "",
    cardProviderId: "",
    mobileNumber: "",
    trackDates: false,
    purchasedDate: null,
    expireDate: null,
  };
}

/** Strips formatting and an optional "91" country code, leaving the local digits. */
function localMobileDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
}

function mobileNumberError(raw: string): string | null {
  if (!raw.trim()) return null;
  const local = localMobileDigits(raw);
  if (local.length > 10) return "Mobile number can't be more than 10 digits.";
  if (local.length < 10) return "Enter a valid 10-digit mobile number.";
  return null;
}

function generatePassword(): string {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*";
  const bytes = crypto.getRandomValues(new Uint32Array(16));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function EmailForm({ open, onOpenChange, email, onSaved }: EmailFormDialogProps) {
  const isEdit = Boolean(email);

  const [departments, setDepartments] = useState<Department[]>([]);
  const [purposes, setPurposes] = useState<Purpose[]>([]);
  const [usedInOptions, setUsedInOptions] = useState<UsedIn[]>([]);
  const [serviceProviders, setServiceProviders] = useState<ServiceProvider[]>([]);
  const [cardProviders, setCardProviders] = useState<CardProvider[]>([]);

  const [form, setForm] = useState<FormState>(emptyForm());
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetching lookups is a genuine sync-with-external-system effect: its
  // setState calls happen inside .then(), after the fetch resolves.
  useEffect(() => {
    if (!open) return;
    listDepartments().then(setDepartments);
    listPurposes().then(setPurposes);
    listUsedIn().then(setUsedInOptions);
    listServiceProviders().then(setServiceProviders);
    listCardProviders().then(setCardProviders);
  }, [open]);

  // Resetting the form fields when the dialog opens (or switches between
  // add/edit) is adjusted during render instead of in an effect — see
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const resetKey = open ? (email?.id ?? "new") : null;
  const [lastResetKey, setLastResetKey] = useState<string | null>(resetKey);
  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    setForm(
      email
        ? {
            emailAddress: email.emailAddress,
            madeBy: email.madeBy,
            password: "",
            departmentId: email.department.id,
            purposeId: email.purpose.id,
            usedInIds: email.usedIn.map((u) => u.id),
            serviceProviderId: email.serviceProvider.id,
            cardProviderId: email.cardProvider?.id ?? "",
            mobileNumber: email.mobileNumber ?? "",
            trackDates: Boolean(email.purchasedDate || email.expireDate),
            purchasedDate: email.purchasedDate,
            expireDate: email.expireDate,
          }
        : emptyForm()
    );
    setErrors({});
    setShowPassword(false);
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!form.emailAddress.trim()) next.emailAddress = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.emailAddress.trim())) {
      next.emailAddress = "Enter a valid email address.";
    }
    if (!form.madeBy.trim()) next.madeBy = "Made by is required.";
    if (!isEdit && !form.password.trim()) next.password = "Password is required.";
    if (!form.departmentId) next.departmentId = "Choose or add a department.";
    if (!form.purposeId) next.purposeId = "Choose or add a purpose.";
    if (!form.serviceProviderId) next.serviceProviderId = "Choose or add a service.";
    const mobileError = mobileNumberError(form.mobileNumber);
    if (mobileError) next.mobileNumber = mobileError;
    if (form.trackDates) {
      if (!form.purchasedDate) next.purchasedDate = "Purchased date is required.";
      if (form.expireDate && form.purchasedDate && form.expireDate < form.purchasedDate) {
        next.expireDate = "Expiry can't be before the purchase date.";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const saved = isEdit
        ? await updateEmail(email!.id, {
            emailAddress: form.emailAddress.trim(),
            madeBy: form.madeBy.trim(),
            ...(form.password.trim() ? { password: form.password.trim() } : {}),
            departmentId: form.departmentId,
            purposeId: form.purposeId,
            usedInIds: form.usedInIds,
            serviceProviderId: form.serviceProviderId,
            cardProviderId: form.cardProviderId || null,
            mobileNumber: form.mobileNumber.trim() || null,
            purchasedDate: form.trackDates ? form.purchasedDate : null,
            expireDate: form.trackDates ? form.expireDate : null,
          })
        : await createEmail({
            emailAddress: form.emailAddress.trim(),
            madeBy: form.madeBy.trim(),
            password: form.password.trim(),
            departmentId: form.departmentId,
            purposeId: form.purposeId,
            usedInIds: form.usedInIds,
            serviceProviderId: form.serviceProviderId,
            cardProviderId: form.cardProviderId || null,
            mobileNumber: form.mobileNumber.trim() || null,
            purchasedDate: form.trackDates ? form.purchasedDate : null,
            expireDate: form.trackDates ? form.expireDate : null,
          });
      toast.success(isEdit ? "Email updated" : "Email added");
      onSaved(saved);
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit email" : "Add email"}</DialogTitle>
            <DialogDescription>
              Track who owns this email account, what it is for, and where it is used.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-1.5">
              <Label htmlFor="emailAddress">Email address</Label>
              <Input
                id="emailAddress"
                type="email"
                placeholder="accounts.axis@company.com"
                value={form.emailAddress}
                onChange={(e) => set("emailAddress", e.target.value)}
              />
              {errors.emailAddress && <p className="text-xs text-destructive">{errors.emailAddress}</p>}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="madeBy">Made by</Label>
              <Input
                id="madeBy"
                placeholder="Who created this account"
                value={form.madeBy}
                onChange={(e) => set("madeBy", e.target.value)}
              />
              {errors.madeBy && <p className="text-xs text-destructive">{errors.madeBy}</p>}
            </div>

            <div className="grid gap-1.5">
              <Label>Department</Label>
              <CreatableSelect
                options={departments}
                value={form.departmentId || null}
                onChange={(id) => set("departmentId", id)}
                onCreate={async (name) => {
                  const created = await createDepartment(name);
                  setDepartments((prev) => [...prev, created]);
                  return created;
                }}
                placeholder="HR, Accounts, IT, Director..."
              />
              {errors.departmentId && <p className="text-xs text-destructive">{errors.departmentId}</p>}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="password">
                Password {isEdit && <span className="text-muted-foreground">(leave blank to keep current)</span>}
              </Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={isEdit ? "••••••••" : "Set a password"}
                    value={form.password}
                    onChange={(e) => set("password", e.target.value)}
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  title="Generate a strong password"
                  onClick={() => {
                    set("password", generatePassword());
                    setShowPassword(true);
                  }}
                >
                  <Wand2 className="h-4 w-4" />
                </Button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label>Purpose</Label>
                <CreatableSelect
                  options={purposes}
                  value={form.purposeId || null}
                  onChange={(id) => set("purposeId", id)}
                  onCreate={async (name) => {
                    const created = await createPurpose(name);
                    setPurposes((prev) => [...prev, created]);
                    return created;
                  }}
                  placeholder="Select purpose"
                />
                {errors.purposeId && <p className="text-xs text-destructive">{errors.purposeId}</p>}
              </div>

              <div className="grid gap-1.5">
                <Label>Service provider</Label>
                <CreatableSelect
                  options={serviceProviders}
                  value={form.serviceProviderId || null}
                  onChange={(id) => set("serviceProviderId", id)}
                  onCreate={async (name) => {
                    const created = await createServiceProvider(name);
                    setServiceProviders((prev) => [...prev, created]);
                    return created;
                  }}
                  placeholder="Select service"
                />
                {errors.serviceProviderId && (
                  <p className="text-xs text-destructive">{errors.serviceProviderId}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label>
                  Card provider <span className="text-muted-foreground">(optional)</span>
                </Label>
                <CreatableSelect
                  options={cardProviders}
                  value={form.cardProviderId || null}
                  onChange={(id) => set("cardProviderId", id)}
                  onCreate={async (name) => {
                    const created = await createCardProvider(name);
                    setCardProviders((prev) => [...prev, created]);
                    return created;
                  }}
                  onClear={() => set("cardProviderId", "")}
                  clearable
                  placeholder="No card"
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="mobileNumber">
                  Mobile number <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="mobileNumber"
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={form.mobileNumber}
                  onChange={(e) => {
                    const value = e.target.value;
                    set("mobileNumber", value);
                    // Live feedback as soon as they've typed too many digits —
                    // don't nag about "too few" mid-typing, only on submit.
                    setErrors((prev) => {
                      if (localMobileDigits(value).length > 10) {
                        return { ...prev, mobileNumber: "Mobile number can't be more than 10 digits." };
                      }
                      if (!prev.mobileNumber) return prev;
                      const next = { ...prev };
                      delete next.mobileNumber;
                      return next;
                    });
                  }}
                  aria-invalid={Boolean(errors.mobileNumber)}
                />
                {errors.mobileNumber && <p className="text-xs text-destructive">{errors.mobileNumber}</p>}
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label>Used in</Label>
              <CreatableMultiSelect
                options={usedInOptions}
                value={form.usedInIds}
                onChange={(ids) => set("usedInIds", ids)}
                onCreate={async (name) => {
                  const created = await createUsedIn(name);
                  setUsedInOptions((prev) => [...prev, created]);
                  return created;
                }}
                placeholder="Where is this used?"
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="trackDates"
                checked={form.trackDates}
                onCheckedChange={(checked) => {
                  setForm((prev) => ({
                    ...prev,
                    trackDates: checked,
                    purchasedDate: checked
                      ? (prev.purchasedDate ?? new Date().toISOString().slice(0, 10))
                      : null,
                    expireDate: checked ? prev.expireDate : null,
                  }));
                }}
              />
              <Label htmlFor="trackDates" className="font-normal">
                Expiry date (if applicable)
              </Label>
            </div>

            {form.trackDates && (
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                  <Label>Purchased date</Label>
                  <DatePicker value={form.purchasedDate} onChange={(v) => set("purchasedDate", v)} />
                  {errors.purchasedDate && <p className="text-xs text-destructive">{errors.purchasedDate}</p>}
                </div>
                <div className="grid gap-1.5">
                  <Label>Expiry date</Label>
                  <DatePicker
                    value={form.expireDate}
                    onChange={(v) => set("expireDate", v)}
                    placeholder="No expiry"
                    clearable
                  />
                  {errors.expireDate && <p className="text-xs text-destructive">{errors.expireDate}</p>}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : isEdit ? "Save changes" : "Add email"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
