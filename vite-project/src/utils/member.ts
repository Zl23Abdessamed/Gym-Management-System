import type {
  MemberResponseDto,
  MemberListResponseDto,
  CreateMemberRequestDto,
  UpdateMemberRequestDto,
} from "../types/member";
import { api } from "./api";

export const memberApi = {
  getAll: async (gymId : string): Promise<MemberListResponseDto[]> => {
    const response = await api.get<MemberListResponseDto[]>(`/member?gymId=${gymId}`);
    console.log(response);
    return response.data;
  },

  getById: async (memberId: string): Promise<MemberResponseDto> => {
    const response = await api.get<MemberResponseDto>(`/member/${memberId}`);
    return response.data;
  },

  create: async (data: CreateMemberRequestDto): Promise<MemberResponseDto> => {
    const response = await api.post<MemberResponseDto>("/member", data);
    return response.data;
  },

  update: async (data: UpdateMemberRequestDto): Promise<MemberResponseDto> => {
    const response = await api.put<MemberResponseDto>(`/member/${data.userId}`, data);
    return response.data;
  },

  remove: async (memberId: string , gymId : string): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/member/${memberId}?gymId=${gymId}`);
    return response.data;
  },
};
