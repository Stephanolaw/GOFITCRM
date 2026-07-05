export type ProductRow = {
  id: string;
  name: string;
  category: string;
  sizesLabel: string;
  price: number;
  stock: number;
  photo: string | null;
  fabric: string;
  fabricUse: string;
  sewTime: string;
  cutterId: string | null;
  cutterName: string | null;
  sizeChartCols: string[] | null;
  sizeChartRows: string[][] | null;
};
