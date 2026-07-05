import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { FunnelScreen } from "@/components/funnel/funnel-screen";

export default async function FunnelPage() {
  await requireSection("funnel");

  const cards = await prisma.funnelCard.findMany({ orderBy: [{ stage: "asc" }, { position: "asc" }] });

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <SectionHeader title="Воронка продаж" />
      <FunnelScreen
        cards={cards.map((c) => ({
          id: c.id,
          stage: c.stage,
          clientName: c.clientName,
          phone: c.phone,
          items: c.items,
          sum: c.sum,
          channel: c.channel,
        }))}
      />
    </div>
  );
}
