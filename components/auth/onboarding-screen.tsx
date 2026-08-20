"use client";

import { useState, useEffect, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useData } from "@/lib/data-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Home, MapPin, Loader2, LinkIcon } from "lucide-react";
import {
  validateInviteToken,
  claimInvite,
  type ClaimAssignment,
} from "@/app/actions/invite";
import { toast } from "@/hooks/use-toast";
import { formatPhoneNumber, formatPhoneAsYouType } from "@/lib/phone";

type Mode = "choose" | "join" | "create";
type TokenState =
  | { status: "validating" }
  | { status: "invalid" }
  | { status: "valid"; preAssignedHouseholdId: string | null };

// After claimInvite succeeds, do a full page reload so the Better Auth session
// re-fetches from the server with the updated householdId. router.refresh()
// only invalidates the Next.js RSC cache and does not re-run useSession().
function hardRedirect() {
  window.location.replace("/");
}

function CreateForm({ onSubmit, pending }: { onSubmit: (data: { address: string; phone: string; notes: string }) => void; pending: boolean }) {
  const [form, setForm] = useState({ address: "", phone: "", notes: "" });
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (form.address.trim()) onSubmit(form); }}
      className="flex flex-col gap-4 mt-4"
    >
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">Address *</label>
        <Input
          placeholder="e.g. 22 Maple Court"
          value={form.address}
          onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
          autoFocus
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">Phone</label>
        <Input
          placeholder="(555) 000-0000"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: formatPhoneAsYouType(e.target.value) }))}
          onBlur={(e) => setForm((f) => ({ ...f, phone: formatPhoneNumber(e.target.value) }))}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">Notes</label>
        <Input
          placeholder="Pets, kids, anything neighbors should know"
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
        />
      </div>
      <Button type="submit" disabled={!form.address.trim() || pending} className="h-11">
        Create Household
      </Button>
    </form>
  );
}

export function OnboardingScreen() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { households } = useData();
  const [tokenState, setTokenState] = useState<TokenState>({ status: "validating" });
  const [mode, setMode] = useState<Mode>("choose");
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Validate the invite token (non-consuming) on mount
  useEffect(() => {
    if (!token) {
      setTokenState({ status: "invalid" });
      return;
    }
    validateInviteToken(token)
      .then(({ valid, householdId }) => {
        if (!valid) {
          setTokenState({ status: "invalid" });
          return;
        }
        setTokenState({ status: "valid", preAssignedHouseholdId: householdId });
        // Pre-assigned: auto-claim without asking the user to choose
        if (householdId) {
          handleClaim({ type: "existing", householdId });
        }
      })
      .catch(() => setTokenState({ status: "invalid" }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleClaim = (assignment: ClaimAssignment) => {
    if (!token) return;
    if (assignment.type === "existing") setJoiningId(assignment.householdId);
    startTransition(async () => {
      try {
        await claimInvite(token, assignment);
        hardRedirect();
      } catch (err) {
        toast({
          title: "Could not claim invite",
          description: err instanceof Error ? err.message : "Please try again.",
          variant: "destructive",
        });
        setJoiningId(null);
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
            <Home className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Welcome to Rustic Lodge</h1>
          <p className="text-muted-foreground mt-1">Let's get you set up with a household</p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
          {/* No token or invalid token */}
          {(tokenState.status === "invalid") && (
            <div className="text-center py-4">
              <LinkIcon className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
              <p className="font-medium text-foreground mb-1">Invite required</p>
              <p className="text-sm text-muted-foreground">
                You need a valid invite link to join Rustic Lodge. Contact an admin to receive one.
              </p>
            </div>
          )}

          {/* Validating / claiming */}
          {(tokenState.status === "validating" || (isPending && !joiningId)) && (
            <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>
                {tokenState.status === "validating" ? "Validating invite…" : "Processing…"}
              </span>
            </div>
          )}

          {/* Valid token, no pre-assignment → user chooses */}
          {tokenState.status === "valid" && !tokenState.preAssignedHouseholdId && !isPending && (
            <>
              {mode === "choose" && (
                <>
                  <h2 className="text-xl font-semibold text-foreground mb-2">How would you like to proceed?</h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Join an existing household in the directory or create a new one for your address.
                  </p>
                  <div className="flex flex-col gap-3">
                    <Button
                      variant="outline"
                      className="h-14 text-left justify-start gap-3 px-4"
                      onClick={() => setMode("join")}
                    >
                      <MapPin className="w-5 h-5 shrink-0 text-primary" />
                      <div>
                        <p className="font-medium">Join an existing household</p>
                        <p className="text-xs text-muted-foreground font-normal">Find your household in the directory</p>
                      </div>
                    </Button>
                    <Button
                      variant="outline"
                      className="h-14 text-left justify-start gap-3 px-4"
                      onClick={() => setMode("create")}
                    >
                      <Home className="w-5 h-5 shrink-0 text-primary" />
                      <div>
                        <p className="font-medium">Create a new household</p>
                        <p className="text-xs text-muted-foreground font-normal">Add your address to the neighborhood</p>
                      </div>
                    </Button>
                  </div>
                </>
              )}

              {mode === "join" && (
                <>
                  <div className="flex items-center gap-2 mb-4">
                    <button
                      onClick={() => setMode("choose")}
                      className="text-sm text-muted-foreground hover:text-foreground"
                    >
                      ← Back
                    </button>
                    <h2 className="text-xl font-semibold text-foreground">Choose your household</h2>
                  </div>
                  <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
                    {households.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No households yet — create yours first.</p>
                    )}
                    {households.map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between gap-4 bg-muted/40 rounded-xl px-4 py-3"
                      >
                        <div>
                          <p className="font-medium text-foreground">{h.address}</p>
                          {h.people.length > 0 && (
                            <p className="text-xs text-muted-foreground">
                              {h.people.map((p) => p.name).join(", ")}
                            </p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleClaim({ type: "existing", householdId: h.id })}
                        >
                          {joiningId === h.id
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : "Join"}
                        </Button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {mode === "create" && (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      onClick={() => setMode("choose")}
                      className="text-sm text-muted-foreground hover:text-foreground"
                    >
                      ← Back
                    </button>
                    <h2 className="text-xl font-semibold text-foreground">Create your household</h2>
                  </div>
                  <CreateForm
                    pending={isPending}
                    onSubmit={(data) => handleClaim({ type: "new", ...data })}
                  />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
