import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { SewersScreen } from "@/components/sewers/sewers-screen";
import { computeSewerBoard } from "@/lib/achievements";
import { canEditForRole, sectionLabelForRole } from "@/lib/roles";

export default async function SewersPage() {
  const { role, userId } = await requireSection("sewers");
  const board = await computeSewerBoard();

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <SectionHeader title={sectionLabelForRole("sewers", role)} />
      <SewersScreen
        role={role}
        currentUserId={userId}
        canEdit={canEditForRole(role)}
        board={board.map((s) => ({
          id: s.id,
          name: s.name,
          doneToday: s.doneToday,
          doneWeek: s.doneWeek,
          doneMonth: s.doneMonth,
          doneYear: s.doneYear,
          hoursMonth: s.hoursMonth,
          avgPerDay: s.avgPerDay,
          inWorkNow: s.inWorkNow,
          overdueCount: s.overdueCount,
          payout: s.payout,
          badges: s.badges,
        }))}
      />
    </div>
  );
}
