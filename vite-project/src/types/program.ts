export type ProgramType = "Training" | "Nutrition";

export const ProgramTypeToNumber: Record<ProgramType, number> = {
    Training: 0,
    Nutrition: 1
};

export const NumberToProgramType: Record<number, ProgramType> = {
    0: "Training",
    1: "Nutrition"
};

export interface ProgramResponseDto {
    programId: string;
    programType: number;
    title: string;
    schema: string;
    gymId: string;
    gymName: string;
    coachId: string;
    coachName: string;
    createdAt: string;
    updatedAt: string;
}

export interface ProgramListResponseDto {
    programId: string;
    programType: number;
    title: string;
    coachName: string;
    createdAt: string;
}

export interface CreateProgramRequestDto {
    programType: number;
    title: string;
    schema: string;
    gymId: string;
    coachId: string;
}

export interface UpdateProgramRequestDto {
    programType?: number | null;
    title?: string | null;
    schema?: string | null;
}
