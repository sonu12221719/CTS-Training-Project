export enum MedicineType {
  Tablet = 1,
  Capsule = 2,
  Syrup = 3,
  Injection = 4,
  Cream = 5,
  Drops = 6
}

export enum MedicineStatus {
  Active = 1,
  Inactive = 2,
  OutOfStock = 3,
  Expired = 4
}

export enum DispenseStatus {
  Pending = 1,
  Dispensed = 2,
  Cancelled = 3
}

export interface Medicine {
  medicineID: string;
  name: string;
  type: string;          
  stock: number;
  expiryDate: string;   
  status: string;        
  createdAt: string;
  updatedAt?: string;
}

export interface Dispense {
  dispenseID: string;
  medicineID: string;
  medicineName: string;  
  prescriptionID: string;
  pharmacistID: string;
  quantity: number;
  status: string;        
  date: string;
}

export interface CreateMedicineRequest {
  name: string;
  type: MedicineType;
  stock: number;
  expiryDate: string;    
}

export interface UpdateStockRequest {
  quantity: number;
}

export interface UpdateMedicineStatusRequest {
  status: MedicineStatus;
}

export interface CreateDispenseRequest {
  medicineID: string;
  prescriptionID: string;
  quantity: number;
}

export interface IssuedPrescription {
  prescriptionID: string;
  emrid: string;
  patientID: string;
  patientName: string;
  doctorID: string;
  medicine: string;     
  dosage: string;
  frequency: string;
  duration: string;
  createdAt: string;
}
