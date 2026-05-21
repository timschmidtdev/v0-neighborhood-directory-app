"use client";

import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Check, X, Clock, UserCheck, UserX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PendingSignup } from "@/lib/types";
import { toast } from "@/hooks/use-toast";

const STATUS_STYLES: Record<PendingSignup["status"], string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const STATUS_ICONS: Record<PendingSignup["status"], React.ElementType> = {
  pending: Clock,
  approved: UserCheck,
  rejected: UserX,
};

export function AdminView() {
  const { user, pendingSignups, approveSignup, rejectSignup } = useAuth();

  if (!user?.isAdmin) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center py-20 text-muted-foreground">
        <ShieldCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-medium">Admin access only</p>
      </div>
    );
  }

  const pending = pendingSignups.filter((s) => s.status === "pending");
  const resolved = pendingSignups.filter((s) => s.status !== "pending");

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <ShieldCheck className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-muted-foreground text-sm">Manage neighborhood signups</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Pending", value: pending.length, color: "text-amber-600" },
          { label: "Approved", value: pendingSignups.filter((s) => s.status === "approved").length, color: "text-green-600" },
          { label: "Rejected", value: pendingSignups.filter((s) => s.status === "rejected").length, color: "text-red-500" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-4 text-center">
            <p className={cn("text-2xl font-bold", color)}>{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Pending */}
      <section className="mb-6">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Pending Approvals ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-6 text-center text-muted-foreground">
            <Check className="w-6 h-6 mx-auto mb-2 opacity-40" />
            <p className="text-sm">All caught up — no pending signups</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {pending.map((signup) => (
              <div key={signup.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">
                  {signup.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground">{signup.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{signup.email}</p>
                  <p className="text-xs text-muted-foreground">Requested {signup.requestedAt}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button
                    size="sm"
                    className="h-8 gap-1 bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => { approveSignup(signup.id); toast({ title: "Signup approved", description: signup.name }); }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1 text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => { rejectSignup(signup.id); toast({ title: "Signup rejected", description: signup.name }); }}
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Resolved */}
      {resolved.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Resolved ({resolved.length})
          </h2>
          <div className="flex flex-col gap-2">
            {resolved.map((signup) => {
              const StatusIcon = STATUS_ICONS[signup.status];
              return (
                <div key={signup.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-4 opacity-70">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-bold text-sm shrink-0">
                    {signup.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{signup.name}</p>
                    <p className="text-xs text-muted-foreground">{signup.email}</p>
                  </div>
                  <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium", STATUS_STYLES[signup.status])}>
                    <StatusIcon className="w-3 h-3" />
                    {signup.status.charAt(0).toUpperCase() + signup.status.slice(1)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
