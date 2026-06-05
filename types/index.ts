export interface Category {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface SubCategory {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface Brand {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  subcategoryId: string;
  brandId: string;
  sku: string;
  description: string;
  price: number;
  costPrice: number;
  unit: string;
  weight: string | null;
  dimensions: string | null;
  stock: number;
  minStock: number;
  barcode: string;
  createdAt: string;
}

export interface BillItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  price: number;
  total: number;
}

export interface Bill {
  id: string;
  billNumber: string;
  customerName: string;
  customerPhone: string;
  items: BillItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: string;
  note: string;
  createdAt: string;
}
