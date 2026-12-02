'use server';

import dbConnect from '@/lib/db';
import { CashRegister, ICashRegister } from '@/lib/models/CashRegister';
import { Order } from '@/lib/models/Order';
import { revalidatePath } from 'next/cache';

/** Obtener el turno de caja abierto actualmente (si existe) */
export async function getOpenCashRegister() {
  try {
    await dbConnect();
    const register = await CashRegister.findOne({ status: 'open' })
      .sort({ openingDate: -1 })
      .lean();
    return { success: true, data: JSON.parse(JSON.stringify(register)) };
  } catch (error: any) {
    console.error('Error al obtener caja abierta:', error);
    return { success: false, error: error.message || 'Error al obtener caja abierta' };
  }
}

/** Obtener historial de cierres de caja */
export async function getCashRegisterHistory(limit: number = 30) {
  try {
    await dbConnect();
    const registers = await CashRegister.find()
      .sort({ openingDate: -1 })
      .limit(limit)
      .lean();
    return { success: true, data: JSON.parse(JSON.stringify(registers)) };
  } catch (error: any) {
    console.error('Error al obtener historial de caja:', error);
    return { success: false, error: error.message || 'Error al obtener historial de caja' };
  }
}

/** Abrir un nuevo turno de caja con fondo inicial */
export async function openCashRegister(payload: {
  openingBalance: number;
  openedBy: string;
  notes?: string;
}) {
  try {
    await dbConnect();

    // Verificar que no haya caja abierta ya
    const existingOpen = await CashRegister.findOne({ status: 'open' });
    if (existingOpen) {
      return {
        success: false,
        error: 'Ya existe un turno de caja abierto. Ciérrelo antes de abrir uno nuevo.',
      };
    }

    const register = await CashRegister.create({
      openingDate: new Date(),
      openingBalance: payload.openingBalance,
      status: 'open',
      openedBy: payload.openedBy,
      notes: payload.notes || '',
      totalSales: 0,
      totalCashSales: 0,
      totalCardSales: 0,
      totalTransferSales: 0,
      totalCreditSales: 0,
    });

    revalidatePath('/admin/corte-caja');
    return { success: true, data: JSON.parse(JSON.stringify(register)) };
  } catch (error: any) {
    console.error('Error al abrir caja:', error);
    return { success: false, error: error.message || 'Error al abrir caja' };
  }
}

/** Cerrar el turno de caja con conteo físico */
export async function closeCashRegister(payload: {
  registerId: string;
  closingBalance: number;
  closedBy: string;
  notes?: string;
}) {
  try {
    await dbConnect();

    const register = await CashRegister.findById(payload.registerId);
    if (!register) {
      return { success: false, error: 'Registro de caja no encontrado' };
    }
    if (register.status === 'closed') {
      return { success: false, error: 'Este turno de caja ya está cerrado' };
    }

    // Calcular ventas del turno desde las órdenes cerradas en el periodo
    const openingDate = register.openingDate;
    const now = new Date();

    const sales = await Order.find({
      createdAt: { $gte: openingDate, $lte: now },
      paymentStatus: 'paid',
    }).lean();

    let totalSales = 0;
    let totalCashSales = 0;
    let totalCardSales = 0;
    let totalTransferSales = 0;
    let totalCreditSales = 0;

    for (const order of sales) {
      totalSales += Number(order.total || 0);
      const method = String(order.paymentMethod || '').toLowerCase();
      if (method.includes('cash') || method.includes('efectivo')) totalCashSales += Number(order.total || 0);
      else if (method.includes('card') || method.includes('tarjeta')) totalCardSales += Number(order.total || 0);
      else if (method.includes('transfer') || method.includes('transferencia')) totalTransferSales += Number(order.total || 0);
      else if (method.includes('credit') || method.includes('fiado')) totalCreditSales += Number(order.total || 0);
    }

    const expectedBalance = register.openingBalance + totalCashSales; // solo efectivo esperado en caja
    const difference = payload.closingBalance - expectedBalance;

    register.closingDate = now;
    register.closingBalance = payload.closingBalance;
    register.expectedBalance = expectedBalance;
    register.difference = difference;
    register.totalSales = totalSales;
    register.totalCashSales = totalCashSales;
    register.totalCardSales = totalCardSales;
    register.totalTransferSales = totalTransferSales;
    register.totalCreditSales = totalCreditSales;
    register.status = 'closed';
    register.closedBy = payload.closedBy;
    register.notes = payload.notes || register.notes;

    await register.save();

    revalidatePath('/admin/corte-caja');
    return { success: true, data: JSON.parse(JSON.stringify(register)) };
  } catch (error: any) {
    console.error('Error al cerrar caja:', error);
    return { success: false, error: error.message || 'Error al cerrar caja' };
  }
}

/** Obtener reporte de un corte específico */
export async function getCashRegisterReport(registerId: string) {
  try {
    await dbConnect();
    const register = await CashRegister.findById(registerId).lean();
    if (!register) {
      return { success: false, error: 'Registro de caja no encontrado' };
    }
    return { success: true, data: JSON.parse(JSON.stringify(register)) };
  } catch (error: any) {
    console.error('Error al obtener reporte de caja:', error);
    return { success: false, error: error.message || 'Error al obtener reporte de caja' };
  }
}
