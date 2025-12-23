import axios from "axios";

export const api = axios.create({
    baseURL: "http://localhost:5041/api",
    withCredentials: true,
});

export const testApi = {
    testToken: async (): Promise<string> => {
        const response = await api.get<string>("/test" , {withCredentials: true});
        return response.data;
    },
};

