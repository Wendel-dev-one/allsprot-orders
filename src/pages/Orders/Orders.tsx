import { useState, useEffect } from "react";
import { getOrders } from "../../services/orderService";
import type { Order, OrderStatus } from "../../types/order";
import { getClients } from "../../services/clientService";
import type { Client } from "../../types/client";
import { formatCurrency } from "../../utils/formatCurrency";
import { Link } from "react-router";
import {
  ArrowRight,
  Boxes,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  ListOrdered,
  Package,
  UsersRound,
} from "lucide-react";

type OrderStatusAppearance = {
  label: string;
  className: string;
};

const orderStatusAppearances: Record<OrderStatus, OrderStatusAppearance> = {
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

function getOrderStatusAppearance(status: OrderStatus): OrderStatusAppearance {
  return orderStatusAppearances[status];
}

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    setOrders(getOrders());
    setClients(getClients());
  }, []);

  const ordersWithClients = orders.map((order) => ({
    ...order,
    client: clients.find((client) => client.id === order.clientId),
  }));

  const ordersWithClientsAndTotals = ordersWithClients.map((order) => ({
    ...order,
    totalUnits: order.items.reduce((total, item) => total + item.quantity, 0),
    totalPackages: order.items.reduce(
      (total, item) => total + item.quantity / item.unitsPerPackage,
      0,
    ),
  }));

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const filteredOrders = ordersWithClientsAndTotals.filter((order) => {
    const clientName = order.client?.name?.toLowerCase() ?? "";
    return clientName.includes(normalizedSearchTerm);
  });

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <ClipboardList size={23} aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Gestão de vendas
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-800 sm:text-3xl">
              Histórico de pedidos
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Consulte os detalhes e valores dos pedidos registrados.
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
          <span className="flex size-6 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
            {ordersWithClientsAndTotals.length}
          </span>
          {ordersWithClientsAndTotals.length === 1
            ? "pedido registrado"
            : "pedidos registrados"}
        </span>
      </header>
      <div className="max-w-md">
        <label className="sr-only" htmlFor="client-search">
          Buscar por cliente
        </label>
        <input
          id="client-search"
          type="search"
          placeholder="Buscar por cliente..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
        />
      </div>
      {filteredOrders.length > 0 ? (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const statusAppearance = getOrderStatusAppearance(order.status);

            return (
              <Link
                key={order.id}
                to={`/pedidos/${order.id}`}
                aria-label={`Ver detalhes do pedido de ${order.client?.name ?? "cliente não encontrado"}`}
                className="block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                <article>
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                        <UsersRound size={20} aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Cliente
                        </p>
                        <h2 className="mt-0.5 text-lg font-semibold text-slate-800">
                          {order.client?.name ?? "Cliente não encontrado"}
                        </h2>
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          Pedido nº {String(order.orderNumber).padStart(4, "0")}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${statusAppearance.className}`}
                      >
                        <span
                          className="size-1.5 rounded-full bg-current"
                          aria-hidden="true"
                        />
                        {statusAppearance.label}
                      </span>
                      <div className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
                        <CalendarDays
                          size={17}
                          className="text-emerald-700"
                          aria-hidden="true"
                        />
                        <time dateTime={order.deliveryDate}>
                          {order.deliveryDate
                            ? new Date(
                                `${order.deliveryDate}T00:00:00`,
                              ).toLocaleDateString("pt-BR")
                            : "Não definida"}
                        </time>
                      </div>
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 gap-3 border-t border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-4 sm:p-5">
                    <div className="rounded-xl border border-slate-100 bg-white p-4">
                      <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <ListOrdered
                          size={16}
                          className="text-slate-400"
                          aria-hidden="true"
                        />
                        Itens
                      </dt>
                      <dd className="mt-2 text-xl font-semibold text-slate-800">
                        {order.items.length.toLocaleString("pt-BR")}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-slate-100 bg-white p-4">
                      <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <Boxes
                          size={16}
                          className="text-slate-400"
                          aria-hidden="true"
                        />
                        Unidades
                      </dt>
                      <dd className="mt-2 text-xl font-semibold text-slate-800">
                        {order.totalUnits.toLocaleString("pt-BR")}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-slate-100 bg-white p-4">
                      <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <Package
                          size={16}
                          className="text-slate-400"
                          aria-hidden="true"
                        />
                        Pacotes
                      </dt>
                      <dd className="mt-2 text-xl font-semibold text-slate-800">
                        {order.totalPackages.toLocaleString("pt-BR")}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                      <dt className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                        <CircleDollarSign size={16} aria-hidden="true" />
                        Valor total
                      </dt>
                      <dd className="mt-2 text-xl font-bold text-emerald-800">
                        {formatCurrency(order.totalInCents)}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-3 text-sm font-semibold text-emerald-700 sm:px-6">
                    Ver detalhes <ArrowRight size={16} aria-hidden="true" />
                  </div>
                </article>
              </Link>
            );
          })}
        </div>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ClipboardList size={26} aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-800">
            {ordersWithClientsAndTotals.length > 0
              ? "Nenhum pedido encontrado"
              : "Nenhum pedido registrado"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {ordersWithClientsAndTotals.length > 0
              ? "Tente buscar por outro nome de cliente."
              : "Os pedidos cadastrados aparecerão aqui."}
          </p>
        </section>
      )}
    </main>
  );
}
