"use client";

import { useEffect, useState } from "react";
import { Copy, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import type { Email } from "@/types/email";
import { getExpiryStatus, revealEmailPassword } from "@/features/emails/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

interface EmailDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: Email | null;
  onEdit: (email: Email) => void;
  onDelete: (email: Email) => void;
}

const AUTO_HIDE_MS = 20_000;

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="text-sm">{children}</div>
    </div>
  );
}

export function EmailDetails({ open, onOpenChange, email, onEdit, onDelete }: EmailDetailsDialogProps) {
  const [revealedPassword, setRevealedPassword] = useState<string | null>(null);
  const [revealing, setRevealing] = useState(false);

  // Reset the revealed password whenever a different email is shown, or the
  // dialog is reopened. Adjusting state during render (rather than in an
  // effect) avoids an extra render pass — see
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const resetKey = open ? (email?.id ?? null) : null;
  const [lastResetKey, setLastResetKey] = useState(resetKey);
  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    setRevealedPassword(null);
  }

  useEffect(() => {
    if (!revealedPassword) return;
    const timer = setTimeout(() => setRevealedPassword(null), AUTO_HIDE_MS);
    return () => clearTimeout(timer);
  }, [revealedPassword]);

  if (!email) return null;

  const status = getExpiryStatus(email.expireDate);

  async function handleReveal() {
    if (!email) return;
    setRevealing(true);
    try {
      const password = await revealEmailPassword(email.id);
      setRevealedPassword(password);
    } catch {
      toast.error("Could not reveal password");
    } finally {
      setRevealing(false);
    }
  }

  async function handleCopy() {
    if (!revealedPassword) return;
    await navigator.clipboard.writeText(revealedPassword);
    toast.success("Password copied");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="break-all">{email.emailAddress}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Made by">{email.madeBy}</Field>
            <Field label="Department">
              <Badge variant="outline">{email.department.name}</Badge>
            </Field>
          </div>

          <Field label="Password">
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate rounded-md bg-muted px-2 py-1 font-mono text-sm">
                {revealedPassword ?? "••••••••••••"}
              </code>
              {revealedPassword ? (
                <>
                  <Button type="button" variant="ghost" size="icon-sm" onClick={handleCopy} aria-label="Copy password">
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setRevealedPassword(null)}
                    aria-label="Hide password"
                  >
                    <EyeOff className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <Button type="button" variant="outline" size="sm" onClick={handleReveal} disabled={revealing}>
                  <Eye className="mr-1.5 h-4 w-4" />
                  {revealing ? "Revealing..." : "Reveal"}
                </Button>
              )}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Purpose">
              <Badge variant="outline">{email.purpose.name}</Badge>
            </Field>
            <Field label="Service provider">{email.serviceProvider.name}</Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Card provider">
              {email.cardProvider?.name ?? <span className="text-muted-foreground">—</span>}
            </Field>
            <Field label="Mobile number">
              {email.mobileNumber ?? <span className="text-muted-foreground">—</span>}
            </Field>
          </div>

          <Field label="Used in">
            <div className="flex flex-wrap gap-1">
              {email.usedIn.length === 0 ? (
                <span className="text-muted-foreground">—</span>
              ) : (
                email.usedIn.map((u) => (
                  <Badge key={u.id} variant="secondary">
                    {u.name}
                  </Badge>
                ))
              )}
            </div>
          </Field>

          {email.purchasedDate || email.expireDate ? (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Purchased date">{formatDate(email.purchasedDate)}</Field>
              <Field label="Expiry date">
                <div className="flex items-center gap-2">
                  {email.expireDate ? formatDate(email.expireDate) : "No expiry"}
                  {status === "expired" && <Badge variant="destructive">Expired</Badge>}
                  {status === "expiring-soon" && (
                    <Badge className="border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      Expiring soon
                    </Badge>
                  )}
                </div>
              </Field>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No purchase or expiry date tracked.</p>
          )}
        </div>

        <Separator />

        <DialogFooter>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onDelete(email)}
          >
            <Trash2 className="mr-1.5 h-4 w-4" />
            Delete
          </Button>
          <Button type="button" onClick={() => onEdit(email)}>
            <Pencil className="mr-1.5 h-4 w-4" />
            Edit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
