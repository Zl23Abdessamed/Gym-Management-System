import type {
    PaymentResponseDto,
    PaymentListResponseDto,
    CreatePaymentRequestDto,
    UpdatePaymentRequestDto,
} from "../types/payment";
import { api } from "./api";

export const paymentApi = {
    getAll: async (gymId: string): Promise<PaymentListResponseDto[]> => {
        const response = await api.get<PaymentListResponseDto[]>(`/payment/gym/${gymId}`);
        return response.data;
    },

    getById: async (paymentId: string, gymId?: string): Promise<PaymentResponseDto> => {
        const url = gymId ? `/payment/${paymentId}?gymId=${gymId}` : `/payment/${paymentId}`;
        const response = await api.get<PaymentResponseDto>(url);
        return response.data;
    },

    getByMemberId: async (memberId: string): Promise<PaymentListResponseDto[]> => {
        const response = await api.get<PaymentListResponseDto[]>(`/payment/member/${memberId}`);
        return response.data;
    },

    create: async (data: CreatePaymentRequestDto): Promise<PaymentResponseDto> => {
        const response = await api.post<PaymentResponseDto>(`/payment`, data);
        return response.data;
    },

    update: async (
        paymentId: string,
        memberId: string,
        data: UpdatePaymentRequestDto
    ): Promise<PaymentResponseDto> => {
        const response = await api.put<PaymentResponseDto>(`/payment/${paymentId}?memberId=${memberId}`, data);
        return response.data;
    },

    remove: async (paymentId: string, memberId?: string): Promise<{ message: string }> => {
        const response = await api.delete<{ message: string }>(`/payment/${paymentId}?memberId=${memberId}`);
        return response.data;
    },
};

export default paymentApi;
