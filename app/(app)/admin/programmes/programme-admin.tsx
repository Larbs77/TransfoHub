"use client";

import { FolderKanban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createProgrammeAction } from "./actions";

type ProgrammeRow = {
  id: string;
  code: string;
  libelle: string;
  description: string;
  couleur: string;
  is_active: boolean;
  chantiers: number;
  membres: number;
};

const CLONE_OPTIONS = [
  { name: "parametres", label: "Paramètres (poids de phases, seuils)" },
  { name: "statuts", label: "Statuts" },
  { name: "optionsRaid", label: "Options RAID (catégories et domaines)" },
  { name: "typesComites", label: "Types de comités (équipes institutionnelles réutilisées)" },
  { name: "modelesJalons", label: "Modèles de jalons, workstreams et activités" },
] as const;

export function ProgrammeAdmin({
  programmes,
  error,
  notice,
}: {
  programmes: ProgrammeRow[];
  error: string;
  notice: string;
}) {
  const sources = programmes.filter((p) => p.is_active);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <FolderKanban className="size-5 text-[#00BDBB]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#00BDBB]">
                Administration
              </p>
              <CardTitle className="text-2xl text-primary">Programmes</CardTitle>
              <CardDescription className="mt-1">
                Chaque programme a ses chantiers, ses paramètres et ses comités. Les personnes se mobilisent sur Ressources. Les rôles des comptes se règlent sur Utilisateurs.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {notice ? <p className="text-sm text-emerald-700 dark:text-emerald-300">{notice}</p> : null}
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Programme</th>
                  <th className="px-3 py-2.5 font-medium">Code</th>
                  <th className="px-3 py-2.5 font-medium">Chantiers</th>
                  <th className="px-3 py-2.5 font-medium">Comptes</th>
                  <th className="px-3 py-2.5 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody>
                {programmes.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="px-3 py-2.5">
                      <span className="inline-flex items-center gap-2 font-medium">
                        <span
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: p.couleur }}
                        />
                        {p.libelle}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">{p.code}</td>
                    <td className="px-3 py-2.5 tabular-nums">{p.chantiers}</td>
                    <td className="px-3 py-2.5 tabular-nums">{p.membres}</td>
                    <td className="px-3 py-2.5">{p.is_active ? "Actif" : "Inactif"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Nouveau programme</CardTitle>
          <CardDescription>
            Le référentiel peut être recopié. Les chantiers, RAID, jalons, séances, adhérences, saisies, notifications et comptes ne sont jamais copiés.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createProgrammeAction} className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium">
                Code
                <Input name="code" required placeholder="DIGITAL" className="uppercase" />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                Libellé
                <Input name="libelle" required placeholder="Programme digital" />
              </label>
            </div>
            <label className="grid gap-1.5 text-sm font-medium">
              Description
              <Input name="description" placeholder="Optionnel" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Couleur
              <Input name="couleur" type="color" defaultValue="#0A3C74" className="h-10 w-24 p-1" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Recopier le référentiel depuis
              <select
                name="sourceProgrammeId"
                className="h-9 rounded-md border bg-transparent px-3 text-sm"
                defaultValue={sources[0]?.id ?? ""}
              >
                {sources.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.libelle}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="grid gap-2 rounded-md border p-3">
              <legend className="px-1 text-sm font-medium">Éléments à recopier</legend>
              {CLONE_OPTIONS.map((opt) => (
                <label key={opt.name} className="flex items-start gap-2 text-sm">
                  <input type="checkbox" name={opt.name} defaultChecked className="mt-1 size-4 accent-primary" />
                  <span>{opt.label}</span>
                </label>
              ))}
            </fieldset>
            <Button type="submit" className="w-fit">
              Créer le programme
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
