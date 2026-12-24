import { switchProgrammeAction } from "@/app/(app)/admin/programmes/actions";
import { Button } from "@/components/ui/button";

export function ProgrammeSwitchOffer({
  programmeId,
  libelle,
  title,
  next,
}: {
  programmeId: string;
  libelle: string;
  title: string;
  next: string;
}) {
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-lg space-y-4 p-6">
        <h1 className="text-xl font-bold text-primary">Autre programme</h1>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{title}</span> appartient
          au programme <span className="font-medium text-foreground">{libelle}</span>.
          Ouvrez ce programme pour afficher la fiche.
        </p>
        <form action={switchProgrammeAction}>
          <input type="hidden" name="programmeId" value={programmeId} />
          <input type="hidden" name="next" value={next} />
          <Button type="submit">Ouvrir {libelle}</Button>
        </form>
      </main>
    </div>
  );
}
