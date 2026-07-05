export type OrderItemRow = {
  productId: string | null;
  productName: string;
  size: string;
  qty: number;
  priceAtOrder: number;
};

export type OrderRow = {
  id: string;
  number: number;
  clientId: string;
  clientName: string;
  phone: string;
  channel: string;
  status: string;
  orderDate: string;
  sum: number;
  measurements: string | null;
  payMethod: string | null;
  payTo: string | null;
  shipOperator: string | null;
  shipDestination: string | null;
  trackNumber: string | null;
  shipStatus: string | null;
  managerId: string | null;
  managerName: string | null;
  cutterId: string | null;
  cutterName: string | null;
  cutDone: boolean;
  sewerId: string | null;
  sewerName: string | null;
  takenAt: string | null;
  dueDays: number;
  queuePos: number | null;
  items: OrderItemRow[];
};

export type EmployeeOption = { id: string; name: string };
export type ProductOption = { id: string; name: string; price: number; sizesLabel: string };
export type ClientOption = { id: string; name: string; phone: string };
