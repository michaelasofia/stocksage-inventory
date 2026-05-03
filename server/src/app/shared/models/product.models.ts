export interface Product {
  _id?: string;
  name: string;
  sku: string;
  category?: string;
  supplier?: string;
  quantity: number;
  price: number;
  image?: string;
}