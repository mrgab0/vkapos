import {
  getOpenCashRegister,
  openCashRegister,
  closeCashRegister,
  getCashRegisterHistory,
  getCashRegisterReport,
} from '@/lib/actions/cashRegister';
import dbConnect from '@/lib/db';

export default async function CorteCajaPage() {
  await dbConnect();

  const openResult = await getOpenCashRegister();
  const historyResult = await getCashRegisterHistory(50);

  const openRegister = openResult.success ? (openResult.data as any) : null;
  const history = historyResult.success ? (historyResult.data as any[]) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Cierre de Caja
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Arqueo, corte X/Z y control de turno de caja
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2a2 2 0 012 2v0a2 2 0 012 2v0a2 2 0 012-2v0a2 2 0 012-2v-2.414a2 2 0 012-1.414V17m-7 7v-7m0 0l-3-3m3 3l3 3m-6 3h.01M7 12h.01M7 12H5a2 2 0 01-2-2V5a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H7m-7 12a2 2 0 012-2V5a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H7m-7 12a2 2 0 012-2V5a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2z"
              />
            </svg>
            Imprimir Corte
          </button>
        </div>
      </div>

      {/* Estado Actual de la Caja */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Tarjeta de estado */}
        <div className="col-span-1 md:col-span-1 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
            Estado del Turno
          </h3>
          {openRegister ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="font-semibold text-emerald-900 dark:text-emerald-100">
                  Caja ABIERTA
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Abierto por: <strong>{openRegister.openedBy}</strong>
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Desde:{" "}
                <time dateTime={openRegister.openingDate}>
                  {new Date(openRegister.openingDate).toLocaleString('es-VE')}
                </time>
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Fondo inicial: <strong className="text-slate-900 dark:text-white">
                  Bs {openRegister.openingBalance.toLocaleString('es-VE', {
                    minimumFractionDigits: 2,
                  })}
                </strong>
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  Caja CERRADA
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No hay turno de caja abierto actualmente.
              </p>
            </div>
          )}
        </div>

        {/* Métricas del turno abierto */}
        {openRegister && (
          <div className="col-span-1 md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricaCard
              title="Ventas Totales"
              value={openRegister.totalSales}
              subtitle="Monto total del turno"
            />
            <MetricaCard
              title="Efectivo"
              value={openRegister.totalCashSales}
              subtitle="Ventas en efectivo"
              accent="emerald"
            />
            <MetricaCard
              title="Tarjeta"
              value={openRegister.totalCardSales}
              subtitle="Ventas con tarjeta"
              accent="blue"
            />
            <MetricaCard
              title="Transferencia"
              value={openRegister.totalTransferSales}
              subtitle="Transferencias bancarias"
              accent="purple"
            />
          </div>
        )}
      </div>

      {/* Acciones de Caja */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {!openRegister ? (
          <AperturaCajaForm />
        ) : (
          <CierreCajaForm registerId={openRegister._id} />
        )}

        <HistorialCaja history={history} />
      </div>
    </div>
  );
}

function MetricaCard({ title, value, subtitle, accent = 'slate' }: any) {
  const accentColors: Record<string, string> = {
    slate: 'bg-slate-100 text-slate-900 dark:bg-slate-800/50 dark:text-slate-100 border-slate-200 dark:border-slate-700',
    emerald: 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-100 border-emerald-200 dark:border-emerald-800',
    blue: 'bg-blue-50 text-blue-900 dark:bg-blue-950/20 dark:text-blue-100 border-blue-200 dark:border-blue-800',
    purple: 'bg-purple-50 text-purple-900 dark:bg-purple-950/20 dark:text-purple-100 border-purple-200 dark:border-purple-800',
  };

  return (
    <div className={`p-4 rounded-xl border ${accentColors[accent]}`}>
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
        {title}
      </p>
      <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">
        Bs {Number(value || 0).toLocaleString('es-VE', {
          minimumFractionDigits: 2,
        })}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>
    </div>
  );
}

function AperturaCajaForm() {
  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1a0.0000001 0.0000001 0 000.01-0.001A0.0000001 0.0000001 0 0012 16a0.0000001 0.0000001 0 000.01 0.001V16m0-13V9m5 9a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2h8a2 2 0 012 2v9z"
          />
        </svg>
        Abrir Turno de Caja
      </h3>
      <form
        action={async (prevState: any, formData: FormData) => {
          'use server';
          const openingBalance = parseFloat(
            formData.get('openingBalance') as string
          );
          const openedBy = (formData.get('openedBy') as string) || 'Cajero';
          const notes = (formData.get('notes') as string) || '';

          if (!openingBalance || openingBalance < 0) {
            return { error: 'Fondo inicial inválido' };
          }

          return openCashRegister({ openingBalance, openedBy, notes });
        }}
        className="space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Fondo Inicial (Bs)
            </label>
            <input
              name="openingBalance"
              type="number"
              step="0.01"
              min="0"
              defaultValue="0"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Cajero / Responsable
            </label>
            <input
              name="openedBy"
              type="text"
              defaultValue="Cajero"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Observaciones
          </label>
          <textarea
            name="notes"
            rows={2}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
          ></textarea>
        </div>
        <button
          type="submit"
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
          Abrir Turno
        </button>
      </form>
    </div>
  );
}

function CierreCajaForm({ registerId }: { registerId: string }) {
  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 17v-2m3 2v-4m3 4v-4m3 4v-4m3 4v-4m3 4v-4m-3-4V7m3-4V5m0 0V5a2 2 0 00-2-2H9a2 2 0 00-2 2v2M9 5h.01M9 5v12a2 2 0 002 2h10a2 2 0 002-2V5z"
          />
        </svg>
        Cerrar Turno / Arqueo
      </h3>
      <form
        action={async (prevState: any, formData: FormData) => {
          'use server';
          const closingBalance = parseFloat(
            formData.get('closingBalance') as string
          );
          const closedBy = (formData.get('closedBy') as string) || 'Cajero';
          const notes = (formData.get('notes') as string) || '';

          if (!closingBalance || closingBalance < 0) {
            return { error: 'Conteo físico inválido' };
          }

          return closeCashRegister({
            registerId,
            closingBalance,
            closedBy,
            notes,
          });
        }}
        className="space-y-3"
      >
        <input type="hidden" name="registerId" value={registerId} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Conteo Físico de Efectivo (Bs)
            </label>
            <input
              name="closingBalance"
              type="number"
              step="0.01"
              min="0"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Cajero / Responsable
            </label>
            <input
              name="closedBy"
              type="text"
              defaultValue="Cajero"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Observaciones del Cierre
          </label>
          <textarea
            name="notes"
            rows={2}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none"
          ></textarea>
        </div>
        <button
          type="submit"
          className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 17v-2m3 2v-4m3 4v-4m3 4v-4m3 4v-4m3 4v-4m-3-4V7m3-4V5m0 0V5a2 2 0 00-2-2H9a2 2 0 00-2 2v2M9 5h.01M9 5v12a2 2 0 002 2h10a2 2 0 002-2V5z"
            />
          </svg>
          Cerrar Turno
        </button>
      </form>
    </div>
  );
}

function HistorialCaja({ history }: { history: any[] }) {
  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        Historial de Cortes
      </h3>
      {history.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
          No hay cortes de caja registrados.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="text-left pb-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Fecha
                </th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Responsable
                </th>
                <th className="text-right pb-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Ventas
                </th>
                <th className="text-right pb-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Efectivo Esperado
                </th>
                <th className="text-right pb-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Conteo Físico
                </th>
                <th className="text-right pb-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Diferencia
                </th>
                <th className="text-left pb-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {history.map((r) => {
                const diff = Number(r.difference || 0);
                const isOpen = r.status === 'open';
                return (
                  <tr key={r._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 text-slate-900 dark:text-white text-sm">
                      {new Date(r.openingDate).toLocaleString('es-VE', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 text-slate-600 dark:text-slate-300 text-sm">
                      {r.openedBy}
                    </td>
                    <td className="py-3 text-right text-slate-900 dark:text-white text-sm font-medium">
                      Bs {Number(r.totalSales || 0).toLocaleString('es-VE', {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td className="py-3 text-right text-slate-600 dark:text-slate-300 text-sm">
                      Bs {Number(r.openingBalance + r.totalCashSales || 0).toLocaleString(
                        'es-VE',
                        { minimumFractionDigits: 2 }
                      )}
                    </td>
                    <td className="py-3 text-right text-slate-900 dark:text-white text-sm">
                      {r.closingBalance != null ? (
                        <>
                          Bs {Number(r.closingBalance).toLocaleString('es-VE', {
                            minimumFractionDigits: 2,
                          })}
                        </>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 text-right text-sm font-medium">
                      {isOpen ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <>
                          {diff > 0 ? (
                            <span className="text-emerald-600 dark:text-emerald-400">
                              +Bs {diff.toLocaleString('es-VE', {
                                minimumFractionDigits: 2,
                              })}
                            </span>
                          ) : diff < 0 ? (
                            <span className="text-rose-600 dark:text-rose-400">
                              -Bs {Math.abs(diff).toLocaleString('es-VE', {
                                minimumFractionDigits: 2,
                              })}
                            </span>
                          ) : (
                            <span className="text-slate-600 dark:text-slate-300">0.00</span>
                          )}
                        </>
                      )}
                    </td>
                    <td className="py-3 text-left">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          isOpen
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {isOpen ? 'Abierto' : 'Cerrado'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
