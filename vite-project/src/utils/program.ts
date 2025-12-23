import type {
  ProgramResponseDto,
  ProgramListResponseDto,
  CreateProgramRequestDto,
  UpdateProgramRequestDto,
} from "../types/program";
import { api } from "./api";

export const programApi = {
  getAll: async (gymId: string): Promise<ProgramListResponseDto[]> => {
    const response = await api.get<ProgramListResponseDto[]>(`/program?gymId=${gymId}`);
    return response.data;
  },

  getById: async (programId: string , gymId : string): Promise<ProgramResponseDto> => {
    const response = await api.get<ProgramResponseDto>(`/program/${programId}?gymId=${gymId}`);
    return response.data;
  },

  create: async (data: CreateProgramRequestDto): Promise<ProgramResponseDto> => {
    const response = await api.post<ProgramResponseDto>("/program", data);
    return response.data;
  },

  update: async (
    programId: string,
    gymId: string,
    data: UpdateProgramRequestDto
  ): Promise<ProgramResponseDto> => {
    const response = await api.put<ProgramResponseDto>(`/program/${programId}?gymId=${gymId}`, data);
    return response.data;
  },

  remove: async (programId: string, gymId?: string): Promise<{ message: string }> => {
    const url = gymId ? `/program/${programId}?gymId=${gymId}` : `/program/${programId}`;
    const response = await api.delete<{ message: string }>(url);
    return response.data;
  },
};
