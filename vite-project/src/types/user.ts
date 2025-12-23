import type { UserRole } from "./types";

export interface User {
    userId : string;
    fullName : string;
    email : string;
    role : UserRole;
    phoneNumber? : string;
    gymId? : string;
}