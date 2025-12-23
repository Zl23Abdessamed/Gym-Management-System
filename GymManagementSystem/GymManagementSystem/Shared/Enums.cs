namespace GymManagementSystem.Shared
{
    public enum UserRole
    {
        Owner,
        Coach,
        Member
    };

    public enum CoachSpecialization
    {
        StrengthTraining,
        WeightLoss,
        Bodybuilding,
        Powerlifting,
        FunctionalFitness,
        CrossFit,
        HIIT,
        Yoga,
        Flexibility,
        Rehabilitation,
        SportsPerformance,
        Nutrition,
        PersonalTraining
    };

    public enum MembershipType
    {
        Monthly,
        PerSession
    };

    public enum PaymentStatus
    {
        Pending,
        Paid,
        Overdue,
    };

    public enum PaymentFor {         
        MonthlyMembership,
        SessionMembership,
        ProductPurchase,
        PersonalTraining,
    };

    public enum PaymentMethod
    {
        Cash,
        CreditCard,
        DebitCard,
        BankTransfer,
        MobilePayment,
        Check,
        OnlinePaymentGateway
    };

    public enum MachineCategory
    {
        Cardio,
        Strength,
        FreeWeights,
        Resistance,
        FunctionalTraining,
        CableMachine,
        SmithMachine,
        PlateLoaded,
        Selectorized,
        Stretching,
        CoreTraining,
        Rehabilitation
    };

    public enum MachineStatus
    {
        Operational,
        Broken,
        UnderMaintenance
    };

    public enum ProductCategory
    {
        Supplement,
        Accessory,
        Apparel,
        Equipment,
        HealthAndRecovery,
        Beverage,
        Snack,
        PersonalCare
    };

    public enum ProgramType
    {
        Training,
        Nutrition
    };

    public enum EventType
    {
        Open,
        Closed,
        SpecialHours
    };

    public enum WorkoutStatus
    {
        Planned,
        Done,
        Skipped
    };
}
