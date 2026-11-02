"use client";

import { useState, useEffect, useTransition } from "react";
import { useAuth } from "@/lib/auth-context";
import { useData } from "@/lib/data-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/shared/page-header";
import {
  ShieldCheck, Copy, Check, Link as LinkIcon, Loader2, UserPlus, Trash2, BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import {
  createInvite,
  listInvites,
  promoteToAdmin,
  revokeInvite,
} from "@/app/actions/invite";

type Invite = {
  id: string;
  token: string;
  householdId: string | null;
  usedAt: Date | null;
  createdAt: Date;
  createdBy: string;
};

export function AdminView() {
  const { user } = useAuth();
  const { households, setBookClubMember } = useData();
  const [invitesList, setInvitesList] = useState<Invite[]>([]);
  const [selectedHousehold, setSelectedHousehold] = useState("");
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);
  const [promoteEmail, setPromoteEmail] = useState("");
  const [isPending, startTransition] = useTransition();
  const [isPromoting, startPromoteTransition] = useTransition();
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [memberQuery, setMemberQuery] = useState("");
  const [memberFilter, setMemberFilter] = useState<"all" | "members" | "non-members">("members");

  useEffect(() => {
    if (!user?.isAdmin) return;
    listInvites().then((rows) => setInvitesList(rows as Invite[])).catch(() => {});
  }, [user?.isAdmin]);

  if (!user?.isAdmin) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center py-20 text-muted-foreground">
        <ShieldCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-medium">Admin access only</p>
      </div>
    );
  }

  const handleGenerateInvite = () => {
    startTransition(async () => {
      try {
        const { url } = await createInvite(selectedHousehold || undefined);
        setGeneratedUrl(url);
        const fresh = await listInvites();
        setInvitesList(fresh as Invite[]);
        toast({ title: "Invite created", description: "Copy the link and send it to your neighbor." });
      } catch {
        toast({ title: "Error", description: "Could not create invite.", variant: "destructive" });
      }
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedUrl).then(() => {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    });
  };

  const handleCopyRow = (invite: Invite) => {
    const url = `${window.location.origin}/onboarding?token=${invite.token}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedRowId(invite.id);
      setTimeout(() => setCopiedRowId(null), 2000);
    });
  };

  const handleRevoke = (invite: Invite) => {
    setRevokingId(invite.id);
    revokeInvite(invite.id)
      .then(() => listInvites())
      .then((rows) => setInvitesList(rows as Invite[]))
      .catch(() => toast({ title: "Error", description: "Could not revoke invite.", variant: "destructive" }))
      .finally(() => setRevokingId(null));
  };

  const handlePromote = () => {
    if (!promoteEmail.trim()) return;
    startPromoteTransition(async () => {
      try {
        await promoteToAdmin(promoteEmail.trim());
        toast({ title: "User promoted", description: `${promoteEmail} is now an admin.` });
        setPromoteEmail("");
      } catch {
        toast({ title: "Error", description: "Could not promote user.", variant: "destructive" });
      }
    });
  };

  const memberCount = households.filter((h) => h.bookClubMember).length;
  const visibleHouseholds = households.filter((h) => {
    if (memberFilter === "members" && !h.bookClubMember) return false;
    if (memberFilter === "non-members" && h.bookClubMember) return false;
    const q = memberQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      h.address.toLowerCase().includes(q) ||
      h.people.some((p) => p.name.toLowerCase().includes(q))
    );
  });

  const usedCount = invitesList.filter((i) => i.usedAt).length;
  const pendingCount = invitesList.filter((i) => !i.usedAt).length;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <PageHeader
        title="Admin Panel"
        description="Manage book club members, admins and neighborhood invites"
      />

      {/* Book Club Members */}
      <section className="bg-card border border-border rounded-xl p-6 mb-6">
        <h2 className="text-base font-semibold text-foreground mb-1 flex items-center gap-2">
          <BookOpen className="w-4 h-4" />
          Book Club Members
        </h2>
        <p className="text-xs text-muted-foreground mb-4">
          Each member household hosts its own meetings: members can create new meetings and edit or delete only the ones they host. Admins can edit any meeting.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mb-3">
          <Input
            placeholder="Search by address or name"
            value={memberQuery}
            onChange={(e) => setMemberQuery(e.target.value)}
            className="flex-1"
            aria-label="Search households"
          />
          <div className="flex gap-1.5 shrink-0" role="group" aria-label="Filter by membership">
            {([
              ["all", `All (${households.length})`],
              ["members", `Members (${memberCount})`],
              ["non-members", "Non-members"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMemberFilter(value)}
                aria-pressed={memberFilter === value}
                className={cn(
                  "px-3 h-10 rounded-md border text-xs font-medium transition-colors",
                  memberFilter === value
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-input hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <ul className="divide-y divide-border">
          {visibleHouseholds.map((h) => (
            <li key={h.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{h.address}</p>
                {h.people[0]?.name && (
                  <p className="text-xs text-muted-foreground truncate">{h.people.map((p) => p.name).join(", ")}</p>
                )}
              </div>
              <Switch
                checked={h.bookClubMember}
                onCheckedChange={(checked) => setBookClubMember(h.id, checked)}
                aria-label={`Book club member: ${h.address}`}
              />
            </li>
          ))}
        </ul>
        {visibleHouseholds.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            {memberFilter === "members" && !memberQuery.trim() && memberCount === 0
              ? "No members yet. Switch to All to add some."
              : "No households match"}
          </p>
        )}
      </section>

      {/* Promote to Admin */}
      <section className="bg-card border border-border rounded-xl p-6 mb-6">
        <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
          <UserPlus className="w-4 h-4" />
          Promote User to Admin
        </h2>
        <div className="flex gap-3">
          <Input
            placeholder="User ID"
            value={promoteEmail}
            onChange={(e) => setPromoteEmail(e.target.value)}
            className="flex-1"
          />
          <Button
            variant="outline"
            onClick={handlePromote}
            disabled={isPromoting || !promoteEmail.trim()}
          >
            {isPromoting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Promote
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Enter the user's Better Auth ID (visible in the database).
        </p>
      </section>

      {/* Generate Invite */}
      <section className="bg-card border border-border rounded-xl p-6 mb-6">
        <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
          <LinkIcon className="w-4 h-4" />
          Generate Invite Link
        </h2>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <select
            value={selectedHousehold}
            onChange={(e) => setSelectedHousehold(e.target.value)}
            className="flex-1 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">No household pre-assigned</option>
            {households.map((h) => (
              <option key={h.id} value={h.id}>{h.address}</option>
            ))}
          </select>
          <Button
            onClick={handleGenerateInvite}
            disabled={isPending}
            className="shrink-0"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Generate Link
          </Button>
        </div>

        {generatedUrl && (
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2">
            <code className="flex-1 text-xs text-foreground break-all">{generatedUrl}</code>
            <button
              onClick={handleCopy}
              className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Copy invite URL"
            >
              {copiedUrl ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        )}
      </section>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Invites", value: invitesList.length, color: "text-primary" },
          { label: "Pending", value: pendingCount, color: "text-amber-600" },
          { label: "Used", value: usedCount, color: "text-green-600" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-4 text-center">
            <p className={cn("text-2xl font-bold", color)}>{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Invite History */}
      <section>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Invite History ({invitesList.length})
        </h2>
        {invitesList.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-6 text-center text-muted-foreground">
            <LinkIcon className="w-6 h-6 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No invites yet — generate one above</p>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Household</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Created</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invitesList.map((invite, i) => {
                  const household = invite.householdId
                    ? households.find((h) => h.id === invite.householdId)
                    : null;
                  const isRevoking = revokingId === invite.id;
                  return (
                    <tr
                      key={invite.id}
                      className={cn("border-b border-border last:border-0", i % 2 === 1 && "bg-muted/20")}
                    >
                      <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                        {household?.address ?? <span className="opacity-50">—</span>}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                        {new Date(invite.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        {invite.usedAt ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            <Check className="w-3 h-3" /> Used
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {!invite.usedAt && (
                            <>
                              <button
                                onClick={() => handleCopyRow(invite)}
                                className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                                title="Copy invite link"
                              >
                                {copiedRowId === invite.id
                                  ? <Check className="w-3.5 h-3.5 text-green-600" />
                                  : <Copy className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                onClick={() => handleRevoke(invite)}
                                disabled={isRevoking}
                                className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40"
                                title="Revoke invite"
                              >
                                {isRevoking
                                  ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  : <Trash2 className="w-3.5 h-3.5" />}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
