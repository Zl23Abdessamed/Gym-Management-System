export type MembershipType =
  | "Monthly"
  | "PerSession";

export const MembershipTypeToNumber: Record<MembershipType, number> = {
    Monthly: 0,
    PerSession: 1,
};

export const NumberToMembershipType: Record<number, MembershipType> = {
    0: "Monthly",
    1: "PerSession",
};

export interface MemberResponseDto {
  userId: string;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  role: string;
  gymId: string;
  membershipType: number;
  membershipStartDate: string;
  membershipEndDate: string;
  sessionsRemaining?: number | null;
  height?: number | null;
  weight?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface MemberListResponseDto {
  userId: string;
  fullName: string;
  email: string;
  membershipType: number;
  membershipEndDate: string;
  sessionsRemaining?: number | null;
}

export interface CreateMemberRequestDto {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string | null;
  gymId: string;
  membershipType: number;
  membershipStartDate: string;
  membershipEndDate: string;
  sessionsRemaining?: number | null;
  height?: number | null;
  weight?: number | null;
}

export interface UpdateMemberRequestDto {
  userId: string;
  fullName?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  membershipType?: number | null;
  membershipStartDate?: string | null;
  membershipEndDate?: string | null;
  sessionsRemaining?: number | null;
  height?: number | null;
  weight?: number | null;
}
