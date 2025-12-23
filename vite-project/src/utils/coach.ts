import type {
  CoachResponseDto,
  CoachListResponseDto,
  CreateCoachRequestDto,
  UpdateCoachRequestDto,
} from "../types/coach";
import { api } from "./api";

export const coachApi = {
  getAll: async (): Promise<CoachListResponseDto[]> => {
    const response = await api.get<CoachListResponseDto[]>("/coach");
    return response.data;
  },

  getById: async (userId: string): Promise<CoachResponseDto> => {
    const response = await api.get<CoachResponseDto>(`/coach/${userId}`);
    return response.data;
  },

  create: async (data: CreateCoachRequestDto , gymId : string): Promise<CoachResponseDto> => {
    const response = await api.post<CoachResponseDto>(`/coach?gymId=${gymId}`, data);
    return response.data;
  },

  update: async (data: UpdateCoachRequestDto): Promise<CoachResponseDto> => {
    const response = await api.put<CoachResponseDto>(`/coach/${data.userId}`, data);
    return response.data;
  },

  remove: async (coachId: string , gymId : string): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/coach/${coachId}?gymId=${gymId}`);
    return response.data;
  },
};
