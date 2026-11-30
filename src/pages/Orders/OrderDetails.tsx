import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  MapPin,
  Package,
  Phone,
  Printer,
} from "lucide-react";
import { Link, useParams } from "react-router";
import { getClients } from "../../services/clientService";
import { getOrderById, updateOrderStatus } from "../../services/orderService";
import type { Order, OrderStatus } from "../../types/order";
import { formatCurrency } from "../../utils/formatCurrency";

const orderStatusAppearances: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pendente",
    className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  },
  processing: {
    label: "Em andamento",
    className: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  },
  completed: {
    label: "Concluído",
    className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  },
  cancelled: {
    label: "Cancelado",
    className: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  },
};

export function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState<Order | null>(() =>
    id ? getOrderById(id) : null,
  );

  const client = order
    ? (getClients().find((candidate) => candidate.id === order.clientId) ??
      null)
    : null;

  if (!order) {
    return (
      <main className="space-y-6">
        <Link
          to="/pedidos"
          className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Voltar ao histórico
        </Link>
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <ClipboardList
            size={28}
            className="mx-auto text-slate-400"
            aria-hidden="true"
          />
          <h1 className="mt-4 text-xl font-semibold text-slate-800">
            Pedido não encontrado
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Este pedido não existe ou não está mais disponível.
          </p>
        </section>
      </main>
    );
  }

  function handleStatusChange(newStatus: OrderStatus) {
    if (!id) {
      return;
    }

    const updatedOrder = updateOrderStatus(id, newStatus);

    if (updatedOrder) {
      setOrder(updatedOrder);
    }
  }

  const statusAppearance = orderStatusAppearances[order.status];

  return (
    <main className="space-y-6">
      <Link
        to="/pedidos"
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Voltar ao histórico
      </Link>

      <header className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Detalhes do pedido
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800 sm:text-3xl">
            Pedido nº {String(order.orderNumber).padStart(4, "0")}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${statusAppearance.className}`}
          >
            <span
              className="size-1.5 rounded-full bg-current"
              aria-hidden="true"
            />
            {statusAppearance.label}
          </span>
          <select
            aria-label="Alterar status do pedido"
            value={order.status}
            onChange={(event) =>
              handleStatusChange(event.target.value as OrderStatus)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <option value="pending">Pendente</option>
            <option value="processing">Em andamento</option>
            <option value="completed">Concluído</option>
            <option value="cancelled">Cancelado</option>
          </select>
          <Link
            to={`/pedidos/${id}/recibo`}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Printer size={17} aria-hidden="true" />
            Imprimir recibo
          </Link>
          <span className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
            <CalendarDays
              size={17}
              className="text-emerald-700"
              aria-hidden="true"
            />
            <time dateTime={order.deliveryDate}>
              {order.deliveryDate
                ? new Date(`${order.deliveryDate}T00:00:00`).toLocaleDateString(
                    "pt-BR",
                  )
                : "Não definida"}
            </time>
          </span>
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-800">
          Dados do cliente
        </h2>
        <p className="mt-1 text-xl font-semibold text-slate-800">
          {client?.name ?? "Cliente não encontrado"}
        </p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <MapPin
              size={18}
              className="mt-0.5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Endereço
              </dt>
              <dd className="mt-1 text-sm text-slate-700">
                {client?.address ?? "Endereço não disponível"}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone
              size={18}
              className="mt-0.5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Contato
              </dt>
              <dd className="mt-1 text-sm text-slate-700">
                {client?.contact ?? "Contato não disponível"}
              </dd>
            </div>
          </div>
        </dl>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4 sm:px-6">
          <Package size={18} className="text-emerald-700" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-slate-800">Produtos</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3 sm:px-6">
                  Produto
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Unidades
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Pacotes
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Preço unitário
                </th>
                <th scope="col" className="px-5 py-3 text-right sm:px-6">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <th
                    scope="row"
                    className="px-5 py-4 font-medium text-slate-800 sm:px-6"
                  >
                    {item.productDescription}
                  </th>
                  <td className="px-5 py-4 text-right text-slate-600">
                    {item.quantity.toLocaleString("pt-BR")}
                  </td>
                  <td className="px-5 py-4 text-right text-slate-600">
                    {(item.quantity / item.unitsPerPackage).toLocaleString(
                      "pt-BR",
                    )}
                  </td>
                  <td className="px-5 py-4 text-right text-slate-600">
                    {formatCurrency(item.unitPriceInCents)}
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-slate-800 sm:px-6">
                    {formatCurrency(item.totalInCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-emerald-100 bg-emerald-50/70 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <CircleDollarSign size={18} aria-hidden="true" />
            Total do pedido
          </div>
          <p className="text-xl font-bold text-emerald-800">
            {formatCurrency(order.totalInCents)}
          </p>
        </div>
      </section>
    </main>
  );
}
