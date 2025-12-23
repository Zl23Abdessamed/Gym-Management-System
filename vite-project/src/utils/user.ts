import type { User } from "../types/user";
import { api } from "./api";

export const userApi = {
    getCurrentUser: async (): Promise<User> => {
        const response = await api.get<User>("/user");
        return response.data;
    },
};