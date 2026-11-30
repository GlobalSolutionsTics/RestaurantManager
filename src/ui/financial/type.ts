import type { ExpenseOccurrence } from "@/mvvm/expenses/domain";
export type FinancialDish = {
  id: string;
  name: string;
  number: number;
  price: number;
};

export type FinancialPayment = {
  subtotal: number;
  total: number;
  discount: number;
  propina: number;
  cortesia: number;
  received: number;
  change: number;
  methods: { label: string; amount?: number }[];
};

export type FinancialDinerDivision = {
  diner: number;
  dishes: FinancialDish[];
  total: number;
};

export type Order = {
  uuid: string;
  tableNumber: number;
  waiter: string;
  diners: number | null;
  dinersDivisionTotal: FinancialDinerDivision[];
  dishesDescription: FinancialDish[];
  createdAtTmp: string;
  createAtHour: string;
  createAtDay: number;
  createdAtFullTm: string;
  payment: FinancialPayment | null;
};

export type FinancialResponse = {
  expenses?: ExpenseOccurrence[];
  date: string;
  data: Order[];
};

export type TableSales = {
  day: number;
  total: number;
};

export type TableSalesHour = {
  hour: string;
  total: number;
};

export type TableSalesDishes = {
  uuid: string;
  name: string;
  units: number;
  price: number;
  total: number;
};

export type TableWaiter = {
  uuid: string;
  name: string;
  total: number;
  propine: number;
};

export type TicketModalProps = {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
};
