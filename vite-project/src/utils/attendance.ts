import type {
  SessionAttendanceResponseDto,
  SessionAttendanceListResponseDto,
  NonCheckedOutAttendanceResponseDto,
  UpdateSessionAttendanceRequestDto,
  CheckInRequestDto,
  CheckOutRequestDto,
} from "../types/attendance";
import { api } from "./api";

export const attendanceApi = {
  getAll: async (gymId: string): Promise<SessionAttendanceListResponseDto[]> => {
    const response = await api.get<SessionAttendanceListResponseDto[]>(`/attendance?gymId=${gymId}`);
    return response.data;
  },

  getById: async (attendanceId: string, gymId: string): Promise<SessionAttendanceResponseDto> => {
    const response = await api.get<SessionAttendanceResponseDto>(`/attendance/${attendanceId}?gymId=${gymId}`);
    return response.data;
  },

  getNonCheckedOut: async (gymId: string): Promise<NonCheckedOutAttendanceResponseDto[]> => {
    const response = await api.get<NonCheckedOutAttendanceResponseDto[]>(`/attendance/non-checked-out?gymId=${gymId}`);
    return response.data;
  },

  checkIn: async (gymId: string, data: CheckInRequestDto): Promise<SessionAttendanceResponseDto> => {
    const response = await api.post<SessionAttendanceResponseDto>(`/attendance/check-in?gymId=${gymId}`, data);
    return response.data;
  },

  checkOut: async (gymId: string, data: CheckOutRequestDto): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(`/attendance/check-out?gymId=${gymId}`, data);
    return response.data;
  },

  update: async (
    attendanceId: string,
    data: UpdateSessionAttendanceRequestDto
  ): Promise<SessionAttendanceResponseDto> => {
    const response = await api.put<SessionAttendanceResponseDto>(`/attendance/${attendanceId}`, data);
    return response.data;
  },

  remove: async (attendanceId: string, gymId: string): Promise<{ message: string }> => {
    const url = `/attendance/${attendanceId}?gymId=${gymId}`;
    const response = await api.delete<{ message: string }>(url);
    return response.data;
  },
};

export default attendanceApi;
