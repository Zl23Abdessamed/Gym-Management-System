export interface OwnerStatsDto {
  gymId: string;
  moneyCollectedFromPayments: number;
  moneyCollectedFromSales: number;
  totalMoneyCollected: number;
  coachesCount: number;
  membersCount: number;
  productsCount: number;
  machinesCount: number;
  topCoaches: CoachPreviewDto[];
  topMembers: MemberPreviewDto[];
  outOfStockProducts: ProductPreviewDto[];
}

export interface CoachStatsDto {
  gymId: string;
  coachId: string;
  fullName: string;
  email: string;
  programsCount: number;
  latestPrograms: ProgramPreviewDto[];
}

export interface MemberStatsDto {
  gymId: string;
  memberId: string;
  fullName: string;
  email: string;
  sessionsDone: number;
  sessionsRemaining?: number | null;
  recentPayments: PaymentPreviewDto[];
  availableCoaches: CoachPreviewDto[];
}

export interface CoachPreviewDto {
  coachId: string;
  fullName: string;
  email: string;
}

export interface MemberPreviewDto {
  memberId: string;
  fullName: string;
  email: string;
}

export interface ProductPreviewDto {
  productId: string;
  name: string;
  quantity: number;
}

export interface ProgramPreviewDto {
  programId: string;
  title: string;
  createdAt: string;
}

export interface PaymentPreviewDto {
  paymentId: string;
  amount: number;
  paymentDate: string;
  status: string;
  paymentFor: string;
}
