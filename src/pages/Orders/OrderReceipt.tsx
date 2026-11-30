import { useState, useEffect, useRef } from "react";
import { Link, useParams } from "react-router";
import { getClients } from "../../services/clientService";
import { getOrderById } from "../../services/orderService";
import type { Order } from "../../types/order";
import { formatCurrency } from "../../utils/formatCurrency";
import type { Client } from "../../types/client";
import { ArrowLeft } from "lucide-react";
import imgLogo from "../../../public/logo2.jpg";

type ReceiptCopyProps = {
  order: Order;
  client: Client | null;
  label: string;
};

function ReceiptCopy({ order, client, label }: ReceiptCopyProps) {
  return (
    <section className="receipt-copy flex flex-1 flex-col">
      <p className="mb-2 text-right text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>

      <header className="border-b-2 border-slate-800 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <img
              src={imgLogo}
              alt="Logo Allsprot"
              className="block w-35 h-28 object-contain"
            />
          </div>

          <div className="text-right">
            <h1 className="text-2xl font-bold tracking-wide text-slate-900">
              RECIBO DE ENTREGA
            </h1>

            <p className="mt-1 text-sm font-medium text-slate-600">
              Pedido nº {String(order.orderNumber).padStart(4, "0")}
            </p>
          </div>
        </div>
      </header>
      <section className="py-1">
        <div className="flex items-start justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-sm font-bold uppercase text-slate-800">
              Dados do cliente
            </h2>

            <p className="text-sm text-slate-700">
              <strong>Cliente:</strong> {client?.name ?? "Não informado"}
            </p>

            <p className="text-sm text-slate-700">
              <strong>Contato:</strong> {client?.contact ?? "Não informado"} -{" "}
              {client?.responsible ?? "Não informado"}
            </p>

            <p className="text-sm text-slate-700">
              <strong>Endereço:</strong> {client?.address ?? "Não informado"}
            </p>
          </div>

          <div className="shrink-0 rounded-md border border-slate-300 p-3 mt-5 text-center">
            <p className="text-xs font-bold uppercase text-slate-500">
              Data de entrega
            </p>

            <p className="mt-1 text-lg font-bold text-slate-900">
              {order.deliveryDate
                ? new Date(`${order.deliveryDate}T00:00:00`).toLocaleDateString(
                    "pt-BR",
                  )
                : "Não definida"}
            </p>
          </div>
        </div>
      </section>
      <section className="mt-2">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-y-2 border-slate-800 bg-slate-100">
              <th className="px-2 py-2">Código</th>
              <th className="px-2 py-2">Descrição</th>
              <th className="px-2 py-2 text-center">Quantidade</th>
              <th className="px-2 py-2 text-center">VOL/QTD</th>
              <th className="px-2 py-2 text-right">Valor unit.</th>
              <th className="px-2 py-2 text-right">Total</th>
            </tr>
          </thead>

          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-slate-300">
                <td className="px-2 py-2">{item.productCode}</td>

                <td className="px-2 py-2">{item.productDescription}</td>

                <td className="px-2 py-2 text-center">{item.quantity}</td>

                <td className="px-2 py-2 text-center">
                  {item.quantity / item.unitsPerPackage} ×{" "}
                  {item.unitsPerPackage}
                </td>

                <td className="px-2 py-2 text-right">
                  {formatCurrency(item.unitPriceInCents)}
                </td>

                <td className="px-2 py-2 text-right">
                  {formatCurrency(item.totalInCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="mt-3 flex justify-end">
        <div className="min-w-56 border-t-2 border-slate-800 pt-3 text-right">
          <p className="text-sm font-bold uppercase text-slate-600">
            Total geral
          </p>

          <p className="mt-1 text-xl font-bold text-slate-900">
            {formatCurrency(order.totalInCents)}
          </p>
        </div>
      </section>
      <footer className="mt-4 border-t border-slate-300 pt-4">
        <p className="text-center text-sm text-slate-600">
          Agradecemos pela preferência!
        </p>

        <div className="mt-8 flex justify-center">
          <div className="w-64 border-t border-slate-800 pt-2 text-center">
            <p className="text-sm font-medium text-slate-700">Recebido por</p>
          </div>
        </div>
      </footer>
    </section>
  );
}

export function OrderReceipt() {
  const { id } = useParams();

  const [order] = useState<Order | null>(() => (id ? getOrderById(id) : null));

  const hasPrinted = useRef(false);

  useEffect(() => {
    if (!order || hasPrinted.current) {
      return;
    }

    hasPrinted.current = true;
    window.print();
  }, [order]);

  const client = order
    ? (getClients().find((candidate) => candidate.id === order.clientId) ??
      null)
    : null;

  if (!order) {
    return (
      <main className="min-h-screen p-6">
        <h1 className="text-2xl font-bold text-slate-800">
          Pedido não encontrado
        </h1>

        <p className="mt-2 text-slate-600">
          Este pedido não existe ou não está mais disponível.
        </p>
      </main>
    );
  }

  return (
    <main className="receipt-page min-h-screen bg-slate-100 p-6">
      <div className="no-print mx-auto mb-4 w-full max-w-[210mm]">
        <Link
          to={`/pedidos/${id}`}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Voltar aos detalhes do pedido
        </Link>
      </div>
      <div className="receipt-sheet mx-auto flex min-h-[297mm] w-[210mm] flex-col bg-white p-8 shadow-sm">
        <ReceiptCopy order={order} client={client} label="VIA DO CLIENTE" />

        <div className="my-4 border-t-2 border-dashed border-slate-400">
          <p className="relative -top-3 mx-auto w-fit bg-white px-3 text-[10px] font-medium uppercase text-slate-400">
            Corte aqui
          </p>
        </div>

        <ReceiptCopy order={order} client={client} label="VIA DA EMPRESA" />
      </div>
    </main>
  );
}
