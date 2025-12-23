import type { UserRole } from "./types";

export type CoachSpecialization = "Fitness" | "Yoga" | "Pilates" | "CrossFit" | "Bodybuilding" | "Cardio" | "Zumba" | "Martial Arts" | "Dance" | "Other";

export const CoachSpecializationToNumber: Record<CoachSpecialization, number> = {
  Fitness: 0,
  Yoga: 1,
  Pilates: 2,
  CrossFit: 3,
  Bodybuilding: 4,
  Cardio: 5,
  Zumba: 6,
  "Martial Arts": 7,
  Dance: 8,
  Other: 9
};

export const NumberToCoachSpecialization: Record<number, CoachSpecialization> = {
  0: "Fitness",
  1: "Yoga",
  2: "Pilates",
  3: "CrossFit",
  4: "Bodybuilding",
  5: "Cardio",
  6: "Zumba",
  7: "Martial Arts",
  8: "Dance",
  9: "Other"
};


export interface CoachResponseDto {
  userId: string;
  ownerId: string;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  role: UserRole;
  gymId: string;
  salary?: number | null;
  specialization: CoachSpecialization;
  hireDate: string;
  workStartTime?: string | null;
  workEndTime?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CoachListResponseDto {
  userId: string;
  fullName: string;
  email: string;
  specialization: CoachSpecialization;
  salary?: number | null;
  workStartTime?: string | null;
  workEndTime?: string | null;
}

export interface CreateCoachRequestDto {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string | null;
  gymId: string;
  salary?: number | null;
  specialization: number;
  hireDate: string;
  workStartTime?: string | null;
  workEndTime?: string | null;
}

export interface UpdateCoachRequestDto {
  userId: string;
  gymId: string;
  ownerId: string;
  fullName?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  salary?: number | null;
  specialization?: number | null;
  workStartTime?: string | null;
  workEndTime?: string | null;
}
