import type {
    MachineResponseDto,
    MachineListResponseDto,
    CreateMachineRequestDto,
    UpdateMachineRequestDto,
} from "../types/machine";
import { api } from "./api";

export const machineApi = {
    getAll: async (gymId: string): Promise<MachineListResponseDto[]> => {
        const response = await api.get<MachineListResponseDto[]>(`/machine?gymId=${gymId}`);
        return response.data;
    },

    getById: async (machineId: string): Promise<MachineResponseDto> => {
        const response = await api.get<MachineResponseDto>(`/machine/${machineId}`);
        return response.data;
    },

    create: async (data: CreateMachineRequestDto): Promise<MachineResponseDto> => {
        const response = await api.post<MachineResponseDto>("/machine", data);
        return response.data;
    },

    update: async (machineId: string, gymId : string , data: UpdateMachineRequestDto): Promise<MachineResponseDto> => {
        const response = await api.put<MachineResponseDto>(`/machine/${machineId}?gymId=${encodeURIComponent(gymId)}`, data);
        return response.data;
    },

    remove: async (machineId: string, gymId: string): Promise<{ message: string }> => {
        const url = `/machine/${machineId}?gymId=${encodeURIComponent(gymId)}`;
        const response = await api.delete<{ message: string }>(url);
        return response.data;
    },
};
