export type PaymentStatus = "Pending" | "Paid" | "Overdue";

export const PaymentStatusToNumber: Record<PaymentStatus, number> = {
    Pending: 0,
    Paid: 1,
    Overdue: 2
};

export const NumberToPaymentStatus: Record<number, PaymentStatus> = {
    0: "Pending",
    1: "Paid",
    2: "Overdue"
};

export type PaymentFor =
    | "MonthlyMembership"
    | "SessionMembership"
    | "ProductPurchase"
    | "PersonalTraining";

export const PaymentForToNumber: Record<PaymentFor, number> = {
    MonthlyMembership: 0,
    SessionMembership: 1,
    ProductPurchase: 2,
    PersonalTraining: 3
};

export const NumberToPaymentFor: Record<number, PaymentFor> = {
    0: "MonthlyMembership",
    1: "SessionMembership",
    2: "ProductPurchase",
    3: "PersonalTraining"
};

export type PaymentMethod =
    | "Cash"
    | "CreditCard"
    | "DebitCard"
    | "BankTransfer"
    | "MobilePayment"
    | "Check"
    | "OnlinePaymentGateway";

export const PaymentMethodToNumber: Record<PaymentMethod, number> = {
    Cash: 0,
    CreditCard: 1,
    DebitCard: 2,
    BankTransfer: 3,
    MobilePayment: 4,
    Check: 5,
    OnlinePaymentGateway: 6
};

export const NumberToPaymentMethod: Record<number, PaymentMethod> = {
    0: "Cash",
    1: "CreditCard",
    2: "DebitCard",
    3: "BankTransfer",
    4: "MobilePayment",
    5: "Check",
    6: "OnlinePaymentGateway"
};


export interface PaymentResponseDto {
    paymentId: string;
    memberId: string;
    memberName: string;
    amount: number;
    paymentDate: string;
    paymentMethod?: number | null;
    paymentFor: number;
    status: number;
    notes: string;
}

export interface PaymentListResponseDto {
    paymentId: string;
    memberId: string;
    memberName: string;
    amount: number;
    paymentDate: string;
    paymentFor: number;
    status: number;
}

export interface CreatePaymentRequestDto {
    memberId: string;
    amount: number;
    paymentDate: string;
    paymentMethod?: number | null;
    paymentFor: number;
    status: number;
    notes?: string | null;
}

export interface UpdatePaymentRequestDto {
    amount?: number | null;
    paymentDate?: string | null;
    paymentMethod?: number | null;
    paymentFor?: number | null;
    status?: number | null;
    notes?: string | null;
}
