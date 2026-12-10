"use client";

import { MoreHorizontal, Pencil, Trash2, Eye } from "lucide-react";

import type { Email } from "@/types/email";
import { getExpiryStatus } from "@/features/emails/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface EmailTableProps {
  emails: Email[];
  loading: boolean;
  onView: (email: Email) => void;
  onEdit: (email: Email) => void;
  onDelete: (email: Email) => void;
}

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function ExpiryBadge({ expireDate }: { expireDate: string | null }) {
  const status = getExpiryStatus(expireDate);
  const label = formatDate(expireDate);

  if (status === "no-expiry") {
    return <span className="text-muted-foreground text-sm">No expiry</span>;
  }
  if (status === "expired") {
    return <Badge variant="destructive">{label} · Expired</Badge>;
  }
  if (status === "expiring-soon") {
    return (
      <Badge className="border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
        {label} · Soon
      </Badge>
    );
  }
  return <span className="text-sm">{label}</span>;
}

export function EmailTable({ emails, loading, onView, onEdit, onDelete }: EmailTableProps) {
  if (loading) {
    return <div className="py-16 text-center text-sm text-muted-foreground">Loading emails...</div>;
  }

  if (emails.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground">
        No emails match your filters yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Made by</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Purpose</TableHead>
            <TableHead>Used in</TableHead>
            <TableHead>Service</TableHead>
            <TableHead>Card</TableHead>
            <TableHead>Mobile</TableHead>
            <TableHead>Purchased</TableHead>
            <TableHead>Expires</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {emails.map((email) => (
            <TableRow key={email.id} className="cursor-pointer" onClick={() => onView(email)}>
              <TableCell className="font-medium">{email.emailAddress}</TableCell>
              <TableCell>{email.madeBy}</TableCell>
              <TableCell>
                <Badge variant="outline">{email.department.name}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{email.purpose.name}</Badge>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {email.usedIn.length === 0 ? (
                    <span className="text-muted-foreground text-sm">—</span>
                  ) : (
                    email.usedIn.map((u) => (
                      <Badge key={u.id} variant="secondary">
                        {u.name}
                      </Badge>
                    ))
                  )}
                </div>
              </TableCell>
              <TableCell>{email.serviceProvider.name}</TableCell>
              <TableCell>
                {email.cardProvider ? (
                  email.cardProvider.name
                ) : (
                  <span className="text-muted-foreground text-sm">—</span>
                )}
              </TableCell>
              <TableCell>
                {email.mobileNumber ?? <span className="text-muted-foreground text-sm">—</span>}
              </TableCell>
              <TableCell>{formatDate(email.purchasedDate)}</TableCell>
              <TableCell>
                <ExpiryBadge expireDate={email.expireDate} />
              </TableCell>
              <TableCell onClick={(e) => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon" aria-label="Row actions" />}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onView(email)}>
                      <Eye className="mr-2 h-4 w-4" /> View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onEdit(email)}>
                      <Pencil className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" onClick={() => onDelete(email)}>
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
