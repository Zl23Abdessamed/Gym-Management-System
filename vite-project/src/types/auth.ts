import type { UserRole } from "./types";

export interface RegisterRequestDto {
    fullName: string;
    email: string;
    password: string;
    phoneNumber?: string | null;
    gymName?: string | null;
    gymAddress?: string | null;
    gymEmail?: string | null;
    gymPhoneNumber?: string | null;
}

export interface LoginRequestDto {
    email: string;
    password: string;
}

export interface RegisterResponseDto {
    userId: string;
    fullName: string;
    email: string;
    role: UserRole;
    phoneNumber?: string | null;
    gymId?: string;
    gymName?: string | null;
    address?: string | null;
}

export interface AuthResponseDto {
    token: string;
    user: {
        userId: string;
        fullName: string;
        email: string;
        role: UserRole;
        phoneNumber?: string | null;
        createdAt: string;
        updatedAt: string;
    };
    expiresAt: string;
}