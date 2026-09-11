"use client";

import { useState, useEffect } from "react";
import { useData } from "@/lib/data-context";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import {
  SHARED_ITEM_CATEGORIES, RECOMMENDATION_CATEGORIES, RECIPE_CATEGORIES,
  type SharedItemCategory, type RecommendationCategory, type RecipeCategory,
  type Person, type SharedItem, type Recommendation, type Recipe,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhotoUpload } from "@/components/shared/photo-upload";
import { Pencil, Trash2, Plus, Check, X as XIcon, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { formatPhoneNumber, formatPhoneDisplay, formatPhoneAsYouType } from "@/lib/phone";
import { getCollectionPid, getYardWasteSeason, getCollectionAlert, type YardWasteSeason, type CollectionAlert } from "@/app/actions/collection";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function SectionHeader({ title, onAdd, addLabel, editable }: { title: string; onAdd: () => void; addLabel: string; editable: boolean }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{title}</h2>
      {editable && (
        <Button variant="outline" size="sm" onClick={onAdd} className="h-7 text-xs gap-1">
          <Plus className="w-3.5 h-3.5" />
          {addLabel}
        </Button>
      )}
    </div>
  );
}

function RowActions({ onEdit, onDelete, editable, itemLabel }: { onEdit: () => void; onDelete: () => void; editable: boolean; itemLabel: string }) {
  if (!editable) return null;
  return (
    <div className="flex items-center gap-1 shrink-0">
      <Button variant="ghost" size="icon" className="w-7 h-7" onClick={onEdit} aria-label="Edit">
        <Pencil className="w-3.5 h-3.5" />
      </Button>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="icon" className="w-7 h-7 text-destructive hover:text-destructive" aria-label="Delete">
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {itemLabel}?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={onDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SelectField<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div>
      <label className="block text-xs font-medium text-foreground mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function TextField({ label, value, onChange, onBlur, placeholder, multiline }: { label: string; value: string; onChange: (v: string) => void; onBlur?: (v: string) => void; placeholder?: string; multiline?: boolean }) {
  return (
    <div>
      <label className="block text-xs font-medium text-foreground mb-1">{label}</label>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => onBlur?.(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      ) : (
        <Input value={value} onChange={(e) => onChange(e.target.value)} onBlur={(e) => onBlur?.(e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
}

// ─── People ──────────────────────────────────────────────────────────────────

function PersonRow({ person, hid, editable }: { person: Person; hid: string; editable: boolean }) {
  const { updatePerson, deletePerson } = useData();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ ...person, cell: formatPhoneNumber(person.cell) });

  const save = () => {
    updatePerson(hid, person.id, { name: draft.name, email: draft.email, cell: formatPhoneNumber(draft.cell) });
    setEditing(false);
    toast({ title: "Person updated" });
  };
  const cancel = () => { setDraft(person); setEditing(false); };

  if (editing) {
    return (
      <div className="bg-muted/40 rounded-xl border border-border p-4 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Name" value={draft.name} onChange={(v) => setDraft((d) => ({ ...d, name: v }))} />
          <TextField label="Cell" value={draft.cell} onChange={(v) => setDraft((d) => ({ ...d, cell: formatPhoneAsYouType(v) }))} onBlur={(v) => setDraft((d) => ({ ...d, cell: formatPhoneNumber(v) }))} />
        </div>
        <TextField label="Email" value={draft.email} onChange={(v) => setDraft((d) => ({ ...d, email: v }))} />
        <div className="flex gap-2">
          <Button size="sm" className="h-7 gap-1" onClick={save}><Check className="w-3.5 h-3.5" />Save</Button>
          <Button size="sm" variant="outline" className="h-7 gap-1" onClick={cancel}><XIcon className="w-3.5 h-3.5" />Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border p-4 flex items-start justify-between gap-3">
      <div>
        <p className="font-medium text-foreground">{person.name}</p>
        <p className="text-xs text-muted-foreground">{person.email} · {formatPhoneDisplay(person.cell)}</p>
      </div>
      <RowActions
        onEdit={() => setEditing(true)}
        onDelete={() => { deletePerson(hid, person.id); toast({ title: "Person removed" }); }}
        editable={editable}
        itemLabel="person"
      />
    </div>
  );
}

function AddPersonForm({ hid, onDone }: { hid: string; onDone: () => void }) {
  const { addPerson } = useData();
  const [draft, setDraft] = useState({ name: "", email: "", cell: "" });
  const save = () => {
    if (!draft.name.trim()) return;
    addPerson(hid, { ...draft, cell: formatPhoneNumber(draft.cell) });
    onDone();
    toast({ title: "Person added" });
  };
  return (
    <div className="bg-muted/40 rounded-xl border border-border p-4 flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Name" value={draft.name} onChange={(v) => setDraft((d) => ({ ...d, name: v }))} placeholder="Full name" />
        <TextField label="Cell" value={draft.cell} onChange={(v) => setDraft((d) => ({ ...d, cell: formatPhoneAsYouType(v) }))} onBlur={(v) => setDraft((d) => ({ ...d, cell: formatPhoneNumber(v) }))} placeholder="(555) 000-0000" />
      </div>
      <TextField label="Email" value={draft.email} onChange={(v) => setDraft((d) => ({ ...d, email: v }))} placeholder="you@example.com" />
      <div className="flex gap-2">
        <Button size="sm" className="h-7 gap-1" onClick={save} disabled={!draft.name.trim()}><Check className="w-3.5 h-3.5" />Add</Button>
        <Button size="sm" variant="outline" className="h-7 gap-1" onClick={onDone}><XIcon className="w-3.5 h-3.5" />Cancel</Button>
      </div>
    </div>
  );
}

// ─── Shared Items ─────────────────────────────────────────────────────────────

function SharedItemRow({ item, hid, editable }: { item: SharedItem; hid: string; editable: boolean }) {
  const { updateSharedItem, deleteSharedItem } = useData();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item);
  const save = () => {
    updateSharedItem(hid, item.id, { title: draft.title, description: draft.description, category: draft.category, photos: draft.photos });
    setEditing(false);
    toast({ title: "Item updated" });
  };
  const cancel = () => { setDraft(item); setEditing(false); };

  if (editing) {
    return (
      <div className="bg-muted/40 rounded-xl border border-border p-4 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Title" value={draft.title} onChange={(v) => setDraft((d) => ({ ...d, title: v }))} />
          <SelectField label="Category" value={draft.category} options={SHARED_ITEM_CATEGORIES} onChange={(v) => setDraft((d) => ({ ...d, category: v }))} />
        </div>
        <TextField label="Description" value={draft.description} onChange={(v) => setDraft((d) => ({ ...d, description: v }))} multiline />
        <div>
          <label className="block text-xs font-medium text-foreground mb-1">Photos</label>
          <PhotoUpload photos={draft.photos} onChange={(photos) => setDraft((d) => ({ ...d, photos }))} />
        </div>
        <div className="flex gap-2">
          <Button size="sm" className="h-7 gap-1" onClick={save}><Check className="w-3.5 h-3.5" />Save</Button>
          <Button size="sm" variant="outline" className="h-7 gap-1" onClick={cancel}><XIcon className="w-3.5 h-3.5" />Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border p-4 flex items-start justify-between gap-3">
      <div>
        <p className="font-medium text-foreground">{item.title}</p>
        <p className="text-xs text-muted-foreground">{item.category} · {item.photos.length} photo(s)</p>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{item.description}</p>
      </div>
      <RowActions
        onEdit={() => setEditing(true)}
        onDelete={() => { deleteSharedItem(hid, item.id); toast({ title: "Item removed" }); }}
        editable={editable}
        itemLabel="item"
      />
    </div>
  );
}

function AddSharedItemForm({ hid, onDone }: { hid: string; onDone: () => void }) {
  const { addSharedItem } = useData();
  const [draft, setDraft] = useState<{ title: string; description: string; category: SharedItemCategory; photos: string[] }>({
    title: "", description: "", category: "Yard", photos: [],
  });
  const save = () => {
    if (!draft.title.trim()) return;
    addSharedItem(hid, draft);
    onDone();
    toast({ title: "Item added" });
  };
  return (
    <div className="bg-muted/40 rounded-xl border border-border p-4 flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Title" value={draft.title} onChange={(v) => setDraft((d) => ({ ...d, title: v }))} placeholder="Item name" />
        <SelectField label="Category" value={draft.category} options={SHARED_ITEM_CATEGORIES} onChange={(v: SharedItemCategory) => setDraft((d) => ({ ...d, category: v }))} />
      </div>
      <TextField label="Description" value={draft.description} onChange={(v) => setDraft((d) => ({ ...d, description: v }))} multiline placeholder="Describe the item..." />
      <div>
        <label className="block text-xs font-medium text-foreground mb-1">Photos</label>
        <PhotoUpload photos={draft.photos} onChange={(photos) => setDraft((d) => ({ ...d, photos }))} />
      </div>
      <div className="flex gap-2">
        <Button size="sm" className="h-7 gap-1" onClick={save} disabled={!draft.title.trim()}><Check className="w-3.5 h-3.5" />Add</Button>
        <Button size="sm" variant="outline" className="h-7 gap-1" onClick={onDone}><XIcon className="w-3.5 h-3.5" />Cancel</Button>
      </div>
    </div>
  );
}

// ─── Recommendations ──────────────────────────────────────────────────────────

function RecommendationRow({ rec, hid, editable }: { rec: Recommendation; hid: string; editable: boolean }) {
  const { updateRecommendation, deleteRecommendation } = useData();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(rec);
  const save = () => {
    updateRecommendation(hid, rec.id, { name: draft.name, description: draft.description, category: draft.category });
    setEditing(false);
    toast({ title: "Recommendation updated" });
  };
  const cancel = () => { setDraft(rec); setEditing(false); };

  if (editing) {
    return (
      <div className="bg-muted/40 rounded-xl border border-border p-4 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Name" value={draft.name} onChange={(v) => setDraft((d) => ({ ...d, name: v }))} />
          <SelectField label="Category" value={draft.category} options={RECOMMENDATION_CATEGORIES} onChange={(v) => setDraft((d) => ({ ...d, category: v }))} />
        </div>
        <TextField label="Description" value={draft.description} onChange={(v) => setDraft((d) => ({ ...d, description: v }))} multiline />
        <div className="flex gap-2">
          <Button size="sm" className="h-7 gap-1" onClick={save}><Check className="w-3.5 h-3.5" />Save</Button>
          <Button size="sm" variant="outline" className="h-7 gap-1" onClick={cancel}><XIcon className="w-3.5 h-3.5" />Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border p-4 flex items-start justify-between gap-3">
      <div>
        <p className="font-medium text-foreground">{rec.name}</p>
        <p className="text-xs text-muted-foreground">{rec.category}</p>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{rec.description}</p>
      </div>
      <RowActions
        onEdit={() => setEditing(true)}
        onDelete={() => { deleteRecommendation(hid, rec.id); toast({ title: "Recommendation removed" }); }}
        editable={editable}
        itemLabel="recommendation"
      />
    </div>
  );
}

function AddRecommendationForm({ hid, onDone }: { hid: string; onDone: () => void }) {
  const { addRecommendation } = useData();
  const [draft, setDraft] = useState<{ name: string; description: string; category: RecommendationCategory }>({ name: "", description: "", category: "Contractors" });
  const save = () => { if (!draft.name.trim()) return; addRecommendation(hid, draft); onDone(); toast({ title: "Recommendation added" }); };
  return (
    <div className="bg-muted/40 rounded-xl border border-border p-4 flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Name" value={draft.name} onChange={(v) => setDraft((d) => ({ ...d, name: v }))} placeholder="Business name" />
        <SelectField label="Category" value={draft.category} options={RECOMMENDATION_CATEGORIES} onChange={(v: RecommendationCategory) => setDraft((d) => ({ ...d, category: v }))} />
      </div>
      <TextField label="Description" value={draft.description} onChange={(v) => setDraft((d) => ({ ...d, description: v }))} multiline placeholder="Why do you recommend them?" />
      <div className="flex gap-2">
        <Button size="sm" className="h-7 gap-1" onClick={save} disabled={!draft.name.trim()}><Check className="w-3.5 h-3.5" />Add</Button>
        <Button size="sm" variant="outline" className="h-7 gap-1" onClick={onDone}><XIcon className="w-3.5 h-3.5" />Cancel</Button>
      </div>
    </div>
  );
}

// ─── Recipes ─────────────────────────────────────────────────────────────────

function RecipeRow({ recipe, hid, editable }: { recipe: Recipe; hid: string; editable: boolean }) {
  const { updateRecipe, deleteRecipe } = useData();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ ...recipe, ingredientsText: recipe.ingredients.join("\n") });
  const save = () => {
    updateRecipe(hid, recipe.id, {
      title: draft.title,
      category: draft.category,
      ingredients: draft.ingredientsText.split("\n").map((s) => s.trim()).filter(Boolean),
      instructions: draft.instructions,
      photo: draft.photo,
    });
    setEditing(false);
    toast({ title: "Recipe updated" });
  };
  const cancel = () => { setDraft({ ...recipe, ingredientsText: recipe.ingredients.join("\n") }); setEditing(false); };

  if (editing) {
    return (
      <div className="bg-muted/40 rounded-xl border border-border p-4 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Title" value={draft.title} onChange={(v) => setDraft((d) => ({ ...d, title: v }))} />
          <SelectField label="Category" value={draft.category} options={RECIPE_CATEGORIES} onChange={(v) => setDraft((d) => ({ ...d, category: v }))} />
        </div>
        <TextField label="Ingredients (one per line)" value={draft.ingredientsText} onChange={(v) => setDraft((d) => ({ ...d, ingredientsText: v }))} multiline />
        <TextField label="Instructions" value={draft.instructions} onChange={(v) => setDraft((d) => ({ ...d, instructions: v }))} multiline />
        <div>
          <label className="block text-xs font-medium text-foreground mb-1">Photo</label>
          <PhotoUpload photos={draft.photo ? [draft.photo] : []} onChange={(photos) => setDraft((d) => ({ ...d, photo: photos[0] }))} max={1} />
        </div>
        <div className="flex gap-2">
          <Button size="sm" className="h-7 gap-1" onClick={save}><Check className="w-3.5 h-3.5" />Save</Button>
          <Button size="sm" variant="outline" className="h-7 gap-1" onClick={cancel}><XIcon className="w-3.5 h-3.5" />Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border p-4 flex items-start justify-between gap-3">
      <div>
        <p className="font-medium text-foreground">{recipe.title}</p>
        <p className="text-xs text-muted-foreground">{recipe.category} · {recipe.ingredients.length} ingredients</p>
      </div>
      <RowActions
        onEdit={() => setEditing(true)}
        onDelete={() => { deleteRecipe(hid, recipe.id); toast({ title: "Recipe removed" }); }}
        editable={editable}
        itemLabel="recipe"
      />
    </div>
  );
}

function AddRecipeForm({ hid, onDone }: { hid: string; onDone: () => void }) {
  const { addRecipe } = useData();
  const [draft, setDraft] = useState<{ title: string; category: RecipeCategory; ingredientsText: string; instructions: string; photo?: string }>({
    title: "", category: "Mains", ingredientsText: "", instructions: "",
  });
  const save = () => {
    if (!draft.title.trim()) return;
    addRecipe(hid, {
      title: draft.title,
      category: draft.category,
      ingredients: draft.ingredientsText.split("\n").map((s) => s.trim()).filter(Boolean),
      instructions: draft.instructions,
      photo: draft.photo,
    });
    onDone();
    toast({ title: "Recipe added" });
  };
  return (
    <div className="bg-muted/40 rounded-xl border border-border p-4 flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Title" value={draft.title} onChange={(v) => setDraft((d) => ({ ...d, title: v }))} placeholder="Recipe name" />
        <SelectField label="Category" value={draft.category} options={RECIPE_CATEGORIES} onChange={(v: RecipeCategory) => setDraft((d) => ({ ...d, category: v }))} />
      </div>
      <TextField label="Ingredients (one per line)" value={draft.ingredientsText} onChange={(v) => setDraft((d) => ({ ...d, ingredientsText: v }))} multiline placeholder={"2 cups flour\n1 tsp salt\n..."} />
      <TextField label="Instructions" value={draft.instructions} onChange={(v) => setDraft((d) => ({ ...d, instructions: v }))} multiline placeholder="Step by step instructions..." />
      <div>
        <label className="block text-xs font-medium text-foreground mb-1">Photo</label>
        <PhotoUpload photos={draft.photo ? [draft.photo] : []} onChange={(photos) => setDraft((d) => ({ ...d, photo: photos[0] }))} max={1} />
      </div>
      <div className="flex gap-2">
        <Button size="sm" className="h-7 gap-1" onClick={save} disabled={!draft.title.trim()}><Check className="w-3.5 h-3.5" />Add</Button>
        <Button size="sm" variant="outline" className="h-7 gap-1" onClick={onDone}><XIcon className="w-3.5 h-3.5" />Cancel</Button>
      </div>
    </div>
  );
}

// ─── Garbage & Recycling ─────────────────────────────────────────────────────

function GarbageRecyclingCard({ address }: { address: string }) {
  // undefined = loading, null = resolved but unavailable, T = resolved with data
  const [pid, setPid] = useState<string | null | undefined>(undefined);
  const [yardWaste, setYardWaste] = useState<YardWasteSeason | null | undefined>(undefined);
  const [alert, setAlert] = useState<CollectionAlert | null | undefined>(undefined);

  // PID depends on address: reset and re-fetch when address changes, ignore stale responses
  useEffect(() => {
    let ignore = false;
    setPid(undefined);
    getCollectionPid(address)
      .then((result) => { if (!ignore) setPid(result); })
      .catch(() => { if (!ignore) setPid(null); });
    return () => { ignore = true; };
  }, [address]);

  // Yard waste season and alert are address-independent; fetch once on mount
  useEffect(() => {
    getYardWasteSeason()
      .then(setYardWaste)
      .catch(() => setYardWaste(null));
    getCollectionAlert()
      .then(setAlert)
      .catch(() => setAlert(null));
  }, []);

  const scheduleUrl = pid
    ? `https://apps.ci.minneapolis.mn.us/RecyclingFinderApp/RecyclingRpt.aspx?AppID=RecycleFinderApp&APN=${pid}`
    : "https://apps.ci.minneapolis.mn.us/AddressPortalApp/Search?AppID=RecycleFinderApp";

  const fmtDate = (s: string) => {
    const d = new Date(s);
    return isNaN(d.getTime()) ? s : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <section className="bg-card border border-border rounded-2xl p-5 mb-5 shadow-sm">
      <h2 className="font-semibold text-foreground mb-3">Collection Schedule</h2>

      {/* Holiday delay alert — null and undefined are both falsy, so this only renders on a real alert */}
      {alert && (
        <div className="flex gap-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2.5 mb-3 text-sm text-amber-800 dark:text-amber-300">
          <span className="shrink-0">⚠️</span>
          <span>{alert.headline}</span>
        </div>
      )}

      {/* Primary CTA */}
      {pid === undefined ? (
        <div className="flex items-center justify-between w-full rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground">
          <span>Is recycling this week?</span>
          <Skeleton className="h-4 w-24" />
        </div>
      ) : (
        <a
          href={scheduleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between w-full rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
        >
          <span>Is recycling this week?</span>
          <ExternalLink className="w-4 h-4 shrink-0" />
        </a>
      )}

      {/* Yard waste season — secondary info */}
      <div className="mt-3 text-xs text-muted-foreground">
        {yardWaste === undefined ? (
          <Skeleton className="h-3.5 w-48" />
        ) : yardWaste ? (
          <>
            Yard waste season: {fmtDate(yardWaste.start)} – {fmtDate(yardWaste.end)}&ensp;·&ensp;
            <a
              href="https://www.minneapolismn.gov/resident-services/garbage-recycling-cleanup/yard-waste/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline inline-flex items-center gap-0.5"
            >
              details <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </>
        ) : (
          <a
            href="https://www.minneapolismn.gov/resident-services/garbage-recycling-cleanup/yard-waste/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline inline-flex items-center gap-0.5"
          >
            Yard waste schedule <ExternalLink className="w-2.5 h-2.5" />
          </a>
        )}
      </div>
    </section>
  );
}

// ─── Main View ────────────────────────────────────────────────────────────────

export function MyHouseholdView() {
  const { user } = useAuth();
  const { getHousehold, updateHousehold, currentHouseholdId, canEdit, isLoadingHouseholds } = useData();
  const hid = user?.householdId ?? currentHouseholdId;
  const household = getHousehold(hid);
  const editable = canEdit(hid);

  const [editingBasic, setEditingBasic] = useState(false);
  const [basic, setBasic] = useState({ address: household?.address ?? "", phone: formatPhoneNumber(household?.phone ?? ""), notes: household?.notes ?? "" });

  const [addingPerson, setAddingPerson] = useState(false);
  const [addingItem, setAddingItem] = useState(false);
  const [addingRec, setAddingRec] = useState(false);
  const [addingRecipe, setAddingRecipe] = useState(false);

  if (isLoadingHouseholds) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="mb-6 hidden md:block space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 mb-5 shadow-sm space-y-3">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="mb-5 space-y-2">
          <Skeleton className="h-4 w-20 mb-3" />
          {[1, 2].map((i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-4 flex items-start justify-between gap-3">
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!household) return <div className="p-6 text-muted-foreground">Household not found.</div>;

  const saveBasic = () => {
    updateHousehold(hid, { ...basic, phone: formatPhoneNumber(basic.phone) });
    setEditingBasic(false);
    toast({ title: "Household info saved" });
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-6 hidden md:block">
        <h1 className="text-2xl font-bold text-foreground">My Household</h1>
        <p className="text-muted-foreground mt-1">Manage your household profile</p>
      </div>
      <p className="text-sm text-muted-foreground mb-4 md:hidden">
        Manage your household profile
      </p>

      {/* Basic Info */}
      <section className="bg-card border border-border rounded-2xl p-5 mb-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground">Household Info</h2>
          {editable && !editingBasic && (
            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={() => { setBasic({ address: household.address, phone: formatPhoneNumber(household.phone), notes: household.notes }); setEditingBasic(true); }}>
              <Pencil className="w-3.5 h-3.5" />Edit
            </Button>
          )}
        </div>
        {editingBasic ? (
          <div className="flex flex-col gap-3">
            <TextField label="Address" value={basic.address} onChange={(v) => setBasic((b) => ({ ...b, address: v }))} />
            <TextField label="Home Phone" value={basic.phone} onChange={(v) => setBasic((b) => ({ ...b, phone: formatPhoneAsYouType(v) }))} onBlur={(v) => setBasic((b) => ({ ...b, phone: formatPhoneNumber(v) }))} />
            <TextField label="Notes (kids, pets, etc.)" value={basic.notes} onChange={(v) => setBasic((b) => ({ ...b, notes: v }))} multiline />
            <div className="flex gap-2">
              <Button size="sm" className="h-7 gap-1" onClick={saveBasic}><Check className="w-3.5 h-3.5" />Save</Button>
              <Button size="sm" variant="outline" className="h-7 gap-1" onClick={() => setEditingBasic(false)}><XIcon className="w-3.5 h-3.5" />Cancel</Button>
            </div>
          </div>
        ) : (
          <dl className="text-sm space-y-1">
            <div className="flex gap-2"><dt className="text-muted-foreground w-24 shrink-0">Address</dt><dd className="text-foreground">{household.address}</dd></div>
            <div className="flex gap-2"><dt className="text-muted-foreground w-24 shrink-0">Phone</dt><dd className="text-foreground">{formatPhoneDisplay(household.phone) || "—"}</dd></div>
            {household.notes && <div className="flex gap-2"><dt className="text-muted-foreground w-24 shrink-0">Notes</dt><dd className="text-foreground">{household.notes}</dd></div>}
          </dl>
        )}
      </section>

      {/* Garbage & Recycling */}
      {!editingBasic && household.address && (
        <GarbageRecyclingCard address={household.address} />
      )}

      {/* People */}
      <section className="mb-5">
        <SectionHeader title="Residents" onAdd={() => setAddingPerson(true)} addLabel="Add Person" editable={editable} />
        <div className="flex flex-col gap-2">
          {household.people.map((p) => <PersonRow key={p.id} person={p} hid={hid} editable={editable} />)}
          {editable && addingPerson && <AddPersonForm hid={hid} onDone={() => setAddingPerson(false)} />}
        </div>
      </section>

      {/* Shared Items */}
      <section className="mb-5">
        <SectionHeader title="Shared Items" onAdd={() => setAddingItem(true)} addLabel="Add Item" editable={editable} />
        <div className="flex flex-col gap-2">
          {household.sharedItems.map((i) => <SharedItemRow key={i.id} item={i} hid={hid} editable={editable} />)}
          {editable && addingItem && <AddSharedItemForm hid={hid} onDone={() => setAddingItem(false)} />}
        </div>
      </section>

      {/* Recommendations */}
      <section className="mb-5">
        <SectionHeader title="Recommendations" onAdd={() => setAddingRec(true)} addLabel="Add Recommendation" editable={editable} />
        <div className="flex flex-col gap-2">
          {household.recommendations.map((r) => <RecommendationRow key={r.id} rec={r} hid={hid} editable={editable} />)}
          {editable && addingRec && <AddRecommendationForm hid={hid} onDone={() => setAddingRec(false)} />}
        </div>
      </section>

      {/* Recipes */}
      <section className="mb-5">
        <SectionHeader title="Recipes" onAdd={() => setAddingRecipe(true)} addLabel="Add Recipe" editable={editable} />
        <div className="flex flex-col gap-2">
          {household.recipes.map((r) => <RecipeRow key={r.id} recipe={r} hid={hid} editable={editable} />)}
          {editable && addingRecipe && <AddRecipeForm hid={hid} onDone={() => setAddingRecipe(false)} />}
        </div>
      </section>
    </div>
  );
}
