import type {
    ProductResponseDto,
    ProductListResponseDto,
    CreateProductRequestDto,
    UpdateProductRequestDto,
    SalesTransactionResponseDto,
    SalesTransactionListResponseDto,
    CreateSalesTransactionRequestDto,
} from "../types/product";
import { api } from "./api";

export const productApi = {
    getAll: async (gymId: string): Promise<ProductListResponseDto[]> => {
        const response = await api.get<ProductListResponseDto[]>(`/product?gymId=${gymId}`);
        return response.data;
    },

    getById: async (productId: string): Promise<ProductResponseDto> => {
        const response = await api.get<ProductResponseDto>(`/product/${productId}`);
        return response.data;
    },

    create: async (data: CreateProductRequestDto): Promise<ProductResponseDto> => {
        const response = await api.post<ProductResponseDto>("/product", data);
        return response.data;
    },

    update: async (productId: string, gymId: string, data: UpdateProductRequestDto): Promise<ProductResponseDto> => {
        const response = await api.put<ProductResponseDto>(`/product/${productId}?gymId=${gymId}`, data);
        return response.data;
    },

    remove: async (productId: string, gymId?: string): Promise<{ message: string }> => {
        const url = gymId ? `/product/${productId}?gymId=${gymId}` : `/product/${productId}`;
        const response = await api.delete<{ message: string }>(url);
        return response.data;
    },

    // Sales transactions
    createSale: async (data: CreateSalesTransactionRequestDto): Promise<SalesTransactionResponseDto> => {
        const response = await api.post<SalesTransactionResponseDto>("/product/sales", data);
        return response.data;
    },

    getSales: async (): Promise<SalesTransactionListResponseDto[]> => {
        const response = await api.get<SalesTransactionListResponseDto[]>("/product/sales");
        return response.data;
    },
};
