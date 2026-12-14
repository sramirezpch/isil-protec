import { createFileRoute, Link } from "@tanstack/react-router";
import {
	getClients,
	getProducts,
	getPurchases,
	getReservations,
	getSales,
} from "../lib/api";
import { formatDate, formatMoney } from "../lib/purchase";
import {
	formatClientName,
	SALE_STATUS_BADGE,
	SALE_STATUS_LABEL,
} from "../lib/sale";

export const Route = createFileRoute("/")({
	loader: async () => {
		const [{ sales }, { purchases }, products, reservations, clients] =
			await Promise.all([
				getSales(),
				getPurchases(),
				getProducts(),
				getReservations(),
				getClients(),
			]);
		return { sales, purchases, products, reservations, clients };
	},
	component: RouteComponent,
	pendingComponent: () => (
		<main className="px-8 py-8 text-slate-500">Cargando dashboard...</main>
	),
	errorComponent: ({ error }) => (
		<main className="px-8 py-8">
			<p className="m-0 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
				{error instanceof Error
					? error.message
					: "Ocurrió un error al cargar el dashboard"}
			</p>
		</main>
	),
});

function RouteComponent() {
	const { sales, purchases, products, reservations, clients } =
		Route.useLoaderData();

	const activeProducts = products.filter((p) => p.active);
	const totalUnits = activeProducts.reduce((sum, p) => sum + p.stock, 0);
	const lowStockProducts = activeProducts
		.filter((p) => p.stock <= 3)
		.sort((a, b) => a.stock - b.stock);

	const validSales = sales.filter((s) => s.status !== "CANCELLED");
	const totalRevenue = validSales.reduce(
		(sum, s) => sum + Number(s.totalAmount),
		0,
	);
	const pendingDeliveryCount = sales.filter(
		(s) => s.status === "PENDING_DELIVERY",
	).length;
	const pendingPaymentCount = sales.filter(
		(s) => s.status === "PENDING_PAYMENT",
	).length;

	const pendingPurchasesCount = purchases.filter(
		(p) => p.status === "PENDING",
	).length;

	const activeReservations = reservations.filter((r) => r.status === "VIGENTE");
	const activeClientsCount = clients.filter((c) => c.active).length;

	const recentSales = sales.slice(0, 5);

	return (
		<main className="px-8 py-8">
			<div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
				<div>
					<h1 className="m-0 text-3xl font-bold text-slate-900">Dashboard</h1>
					<p className="m-0 mt-1 text-sm text-slate-500">
						Resumen general del inventario, ventas, compras y reservas.
					</p>
				</div>
				<div className="flex flex-wrap gap-3">
					<Link
						to="/ventas"
						className="rounded-md bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white no-underline shadow-sm transition hover:bg-indigo-600"
					>
						+ Ir a Ventas
					</Link>
					<Link
						to="/compras"
						className="rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 no-underline shadow-sm transition hover:bg-slate-50"
					>
						+ Ir a Compras
					</Link>
				</div>
			</div>

			{/* Tarjetas de métricas principales (KPIs) */}
			<section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
					<p className="m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">
						Ingresos por Ventas
					</p>
					<p className="m-0 mt-2 text-2xl font-bold text-slate-900">
						{formatMoney(totalRevenue)}
					</p>
					<p className="m-0 mt-1 text-xs text-slate-500">
						{validSales.length}{" "}
						{validSales.length === 1 ? "venta válida" : "ventas válidas"} ·{" "}
						{pendingDeliveryCount} por entregar
					</p>
				</div>

				<div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
					<p className="m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">
						Stock en Inventario
					</p>
					<p className="m-0 mt-2 text-2xl font-bold text-slate-900">
						{totalUnits} uds.
					</p>
					<p className="m-0 mt-1 text-xs text-slate-500">
						En {activeProducts.length} figuras activas ·{" "}
						<span className="font-semibold text-amber-600">
							{lowStockProducts.length} con stock bajo
						</span>
					</p>
				</div>

				<div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
					<p className="m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">
						Reservas Vigentes
					</p>
					<p className="m-0 mt-2 text-2xl font-bold text-slate-900">
						{activeReservations.length}
					</p>
					<p className="m-0 mt-1 text-xs text-slate-500">
						{activeClientsCount} clientes activos registrados
					</p>
				</div>

				<div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
					<p className="m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">
						Pendientes Operativos
					</p>
					<p className="m-0 mt-2 text-2xl font-bold text-slate-900">
						{pendingPaymentCount + pendingPurchasesCount}
					</p>
					<p className="m-0 mt-1 text-xs text-slate-500">
						{pendingPaymentCount} ventas por cobrar · {pendingPurchasesCount}{" "}
						compras por llegar
					</p>
				</div>
			</section>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				{/* Tabla de Últimas Ventas */}
				<section className="lg:col-span-2">
					<div className="mb-3 flex items-center justify-between">
						<h2 className="m-0 text-lg font-bold text-slate-900">
							Últimas Ventas
						</h2>
						<Link
							to="/ventas"
							className="text-sm font-semibold text-indigo-600 no-underline hover:text-indigo-800"
						>
							Ver todas →
						</Link>
					</div>

					<div className="overflow-x-auto rounded-md border border-slate-200 bg-white shadow-sm">
						<table className="w-full border-collapse text-left text-sm">
							<thead>
								<tr className="bg-[#111827] text-xs font-semibold uppercase tracking-wide text-white">
									<th className="px-4 py-3 font-semibold">Fecha</th>
									<th className="px-4 py-3 font-semibold">Cliente</th>
									<th className="px-4 py-3 font-semibold">Total</th>
									<th className="px-4 py-3 font-semibold">Estado</th>
								</tr>
							</thead>
							<tbody>
								{recentSales.map((sale) => (
									<tr
										key={sale.id}
										className="border-t border-slate-200 first:border-t-0"
									>
										<td className="px-4 py-3 text-slate-700">
											{formatDate(sale.saleDate)}
										</td>
										<td className="px-4 py-3 font-semibold text-slate-900">
											{formatClientName(sale.client)}
										</td>
										<td className="px-4 py-3 font-bold text-slate-900">
											{formatMoney(Number(sale.totalAmount))}
										</td>
										<td className="px-4 py-3">
											<span
												className={`rounded px-2 py-1 text-xs font-semibold ${SALE_STATUS_BADGE[sale.status]}`}
											>
												{SALE_STATUS_LABEL[sale.status]}
											</span>
										</td>
									</tr>
								))}
								{recentSales.length === 0 && (
									<tr>
										<td
											colSpan={4}
											className="px-4 py-6 text-center text-slate-500"
										>
											Aún no hay ventas registradas.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				</section>

				{/* Alertas de Stock Bajo */}
				<section>
					<div className="mb-3 flex items-center justify-between">
						<h2 className="m-0 text-lg font-bold text-slate-900">
							Alertas de Stock Bajo
						</h2>
						<Link
							to="/figura"
							className="text-sm font-semibold text-indigo-600 no-underline hover:text-indigo-800"
						>
							Inventario →
						</Link>
					</div>

					<div className="overflow-x-auto rounded-md border border-slate-200 bg-white shadow-sm">
						<table className="w-full border-collapse text-left text-sm">
							<thead>
								<tr className="bg-[#111827] text-xs font-semibold uppercase tracking-wide text-white">
									<th className="px-4 py-3 font-semibold">Figura</th>
									<th className="px-4 py-3 text-right font-semibold">Stock</th>
								</tr>
							</thead>
							<tbody>
								{lowStockProducts.slice(0, 6).map((product) => (
									<tr
										key={product.id}
										className="border-t border-slate-200 first:border-t-0"
									>
										<td className="px-4 py-3">
											<div className="font-semibold text-slate-900">
												{product.name}
											</div>
											<div className="text-xs text-slate-500">
												{product.sku}
											</div>
										</td>
										<td className="px-4 py-3 text-right">
											<span
												className={`rounded px-2 py-1 text-xs font-bold ${
													product.stock === 0
														? "bg-red-100 text-red-700"
														: "bg-amber-100 text-amber-700"
												}`}
											>
												{product.stock === 0
													? "Agotado"
													: `${product.stock} uds.`}
											</span>
										</td>
									</tr>
								))}
								{lowStockProducts.length === 0 && (
									<tr>
										<td
											colSpan={2}
											className="px-4 py-6 text-center text-slate-500"
										>
											Todo el inventario tiene stock saludable.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				</section>
			</div>
		</main>
	);
}
