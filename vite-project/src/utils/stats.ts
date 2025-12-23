import type { OwnerStatsDto, CoachStatsDto, MemberStatsDto } from "../types/stats";
import { api } from "./api";

export const statsApi = {
    getOwnerStats: async (gymId: string): Promise<OwnerStatsDto> => {
        const response = await api.get<OwnerStatsDto>(`/statistics/owner?gymId=${gymId}`);
        return response.data;
    },

    getCoachStats: async (gymId: string): Promise<CoachStatsDto> => {
        const response = await api.get<CoachStatsDto>(`/statistics/coach?gymId=${gymId}`);
        return response.data;
    },

    getMemberStats: async (gymId: string): Promise<MemberStatsDto> => {
        const response = await api.get<MemberStatsDto>(`/statistics/member?gymId=${gymId}`);
        return response.data;
    },
};

export default statsApi;
