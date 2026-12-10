
export type EmployeeStatus = "Active" | "Inactive";

export type EmployeeRole =
  | "Owner"
  | "Manager"
  | "Cashier"
  | "Inventory Manager";

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  role: EmployeeRole;
  joinedAt: string;
  lastActive: string;
  status: EmployeeStatus;
}

export interface EmployeeFormValues {
  name: string;
  email: string;
  phone: string;
  role: EmployeeRole;
  joinedAt: string;
}

export interface EmployeeActivity {
  id: string;
  employeeName: string;
  action: string;
  description: string;
  date: string;
  time: string;
}

export type EmployeeTab =
  | "employees"
  | "permissions"
  | "activity";

  