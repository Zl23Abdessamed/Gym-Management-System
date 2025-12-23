export type MachineCategory =
  | "Cardio"
  | "Strength"
  | "FreeWeights"
  | "Resistance"
  | "FunctionalTraining"
  | "CableMachine"
  | "SmithMachine"
  | "PlateLoaded"
  | "Selectorized"
  | "Stretching"
  | "CoreTraining"
  | "Rehabilitation";

export const MachineCategoryToNumber: Record<MachineCategory, number> = {
  Cardio: 0,
  Strength: 1,
  FreeWeights: 2,
  Resistance: 3,
  FunctionalTraining: 4,
  CableMachine: 5,
  SmithMachine: 6,
  PlateLoaded: 7,
  Selectorized: 8,
  Stretching: 9,
  CoreTraining: 10,
  Rehabilitation: 11
};

export const NumberToMachineCategory: Record<number, MachineCategory> = {
  0: "Cardio",
  1: "Strength",
  2: "FreeWeights",
  3: "Resistance",
  4: "FunctionalTraining",
  5: "CableMachine",
  6: "SmithMachine",
  7: "PlateLoaded",
  8: "Selectorized",
  9: "Stretching",
  10: "CoreTraining",
  11: "Rehabilitation"
};

export type MachineStatus = "Operational" | "Broken" | "UnderMaintenance";

export const MachineStatusToNumber: Record<MachineStatus, number> = {
  Operational: 0,
  Broken: 1,
  UnderMaintenance: 2
};

export const NumberToMachineStatus: Record<number, MachineStatus> = {
  0: "Operational",
  1: "Broken",
  2: "UnderMaintenance"
};

export interface MachineResponseDto {
  machineId: string;
  name: string;
  category: number;
  imageUrl?: string | null;
  minWeight?: number | null;
  maxWeight?: number | null;
  quantity?: number | null;
  machineStatus: number;
  lastMaintenanceDate: string;
  gymId: string;
  createdAt: string;
  updatedAt: string;
}

export interface MachineListResponseDto {
  machineId: string;
  name: string;
  category: number;
  machineStatus: number;
  quantity?: number | null;
  lastMaintenanceDate: string;
}

export interface CreateMachineRequestDto {
  name: string;
  category: number;
  imageUrl?: string | null;
  minWeight?: number | null;
  maxWeight?: number | null;
  quantity?: number | null;
  machineStatus: number;
  lastMaintenanceDate?: string | null;
  gymId: string;
}

export interface UpdateMachineRequestDto {
  name?: string | null;
  category?: number | null;
  imageUrl?: string | null;
  minWeight?: number | null;
  maxWeight?: number | null;
  quantity?: number | null;
  machineStatus?: number | null;
  lastMaintenanceDate?: string | null;
}
