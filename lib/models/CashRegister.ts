import mongoose, { Schema, Document } from 'mongoose';

export type CashRegisterStatus = 'open' | 'closed';

export interface ICashRegister extends Document {
  openingDate: Date;
  closingDate?: Date;
  openingBalance: number; // fondo inicial
  closingBalance?: number; // conteo físico final
  expectedBalance?: number; // cálculo teórico: apertura + ventas - egresos
  difference?: number; // sobrante/faltante
  totalSales: number; // ventas del turno
  totalCashSales: number;
  totalCardSales: number;
  totalTransferSales: number;
  totalCreditSales: number; // fiado
  status: CashRegisterStatus;
  openedBy: string; // userId o nombre del cajero
  closedBy?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CashRegisterSchema = new Schema<ICashRegister>(
  {
    openingDate: { type: Date, required: true },
    closingDate: { type: Date },
    openingBalance: { type: Number, required: true, default: 0 },
    closingBalance: { type: Number },
    expectedBalance: { type: Number },
    difference: { type: Number },
    totalSales: { type: Number, default: 0 },
    totalCashSales: { type: Number, default: 0 },
    totalCardSales: { type: Number, default: 0 },
    totalTransferSales: { type: Number, default: 0 },
    totalCreditSales: { type: Number, default: 0 },
    status: { type: String, enum: ['open', 'closed'], default: 'open', index: true },
    openedBy: { type: String, required: true },
    closedBy: { type: String },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const CashRegister =
  mongoose.models.CashRegister ||
  mongoose.model<ICashRegister>('CashRegister', CashRegisterSchema);
