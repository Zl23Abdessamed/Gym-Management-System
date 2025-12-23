
export type UserRole = "Owner" | "Coach" | "Member";

export interface ColumnDefinition<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}