import type { RegisterRequestDto, RegisterResponseDto, LoginRequestDto, AuthResponseDto } from "../types/auth";
import { api } from "./api";

export const authApi = {
    register: async (data: RegisterRequestDto): Promise<RegisterResponseDto> => {
        const response = await api.post<RegisterResponseDto>("/auth/register", data);
        return response.data;
    },

    login: async (data: LoginRequestDto): Promise<AuthResponseDto> => {
        const response = await api.post<AuthResponseDto>("/auth/login", data , {withCredentials : true});
        console.log("API Response:", response);
        return response.data;
    },

    logout: async (): Promise<{ message: string }> => {
        const response = await api.post<{ message: string }>("/auth/logout");
        return response.data;
    },
};