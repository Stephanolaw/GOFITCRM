import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { ProductsScreen } from "@/components/products/products-screen";
import { canEditForRole, showPricesForRole } from "@/lib/roles";

export default async function ProductsPage() {
  const { role } = await requireSection("products");

  const [products, cutters] = await Promise.all([
    prisma.product.findMany({ orderBy: { name: "asc" }, include: { cutter: true } }),
    prisma.employee.findMany({ where: { role: "CUTTER" }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <SectionHeader title="Товары и склад" />
      <ProductsScreen
        canEdit={canEditForRole(role)}
        showPrices={showPricesForRole(role)}
        cutters={cutters.map((c) => ({ id: c.id, name: c.name }))}
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          sizesLabel: p.sizesLabel,
          price: p.price,
          stock: p.stock,
          photo: p.photo,
          fabric: p.fabric,
          fabricUse: p.fabricUse,
          sewTime: p.sewTime,
          cutterId: p.cutterId,
          cutterName: p.cutter?.name ?? null,
          sizeChartCols: p.sizeChartCols ? (JSON.parse(p.sizeChartCols) as string[]) : null,
          sizeChartRows: p.sizeChartRows ? (JSON.parse(p.sizeChartRows) as string[][]) : null,
        }))}
      />
    </div>
  );
}
