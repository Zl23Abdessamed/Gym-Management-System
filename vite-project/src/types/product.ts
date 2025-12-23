export type ProductCategory =
  | "Supplement"
  | "Accessory"
  | "Apparel"
  | "Equipment"
  | "HealthAndRecovery"
  | "Beverage"
  | "Snack"
  | "PersonalCare";

export const ProductCategoryToNumber: Record<ProductCategory, number> = {
  Supplement: 0,
  Accessory: 1,
  Apparel: 2,
  Equipment: 3,
  HealthAndRecovery: 4,
  Beverage: 5,
  Snack: 6,
  PersonalCare: 7
};

export const NumberToProductCategory: Record<number, ProductCategory> = {
  0: "Supplement",
  1: "Accessory",
  2: "Apparel",
  3: "Equipment",
  4: "HealthAndRecovery",
  5: "Beverage",
  6: "Snack",
  7: "PersonalCare"
};

export interface ProductResponseDto {
  productId: string;
  name: string;
  description: string;
  category: number;
  price: number;
  quantity: number;
  imageUrl: string;
  gymId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListResponseDto {
  productId: string;
  name: string;
  category: number;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface CreateProductRequestDto {
  name: string;
  description?: string | null;
  category: number;
  price: number;
  quantity?: number | null;
  imageUrl?: string | null;
  gymId: string;
}

export interface UpdateProductRequestDto {
  name?: string | null;
  description?: string | null;
  category?: number | null;
  price?: number | null;
  quantity?: number | null;
  imageUrl?: string | null;
}

export interface SalesTransactionResponseDto {
  transactionId: string;
  memberId: string;
  memberName: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  transactionDate: string;
  paymentMethod: string;
}

export interface SalesTransactionListResponseDto {
  transactionId: string;
  memberName: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  transactionDate: string;
}

export interface CreateSalesTransactionRequestDto {
  memberId: string;
  productId: string;
  quantity: number;
  totalPrice: number;
  paymentMethod: string;
}
