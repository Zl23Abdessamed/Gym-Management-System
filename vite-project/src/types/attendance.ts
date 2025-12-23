export interface SessionAttendanceResponseDto {
  attendanceId: string;
  memberId: string;
  memberName: string;
  attendanceDate: string; 
  checkInTime?: string | null;
  checkOutTime?: string | null;
  sessionDeducted: boolean;
  notes: string;
}

export interface SessionAttendanceListResponseDto {
  attendanceId: string;
  memberName: string;
  attendanceDate: string;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  sessionDeducted: boolean;
}

export interface NonCheckedOutAttendanceResponseDto {
  attendanceId: string;
  memberId: string;
  memberName: string;
  attendanceDate: string;
  checkInTime?: string | null;
}

export interface UpdateSessionAttendanceRequestDto {
  attendanceDate?: string | null;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  sessionDeducted?: boolean | null;
  notes?: string | null;
}

export interface CheckInRequestDto {
  memberId: string;
  checkInTime?: string | null;
}

export interface CheckOutRequestDto {
  attendanceId: string;
  checkOutTime?: string | null;
}
