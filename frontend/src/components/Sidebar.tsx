import { Link, useRouteContext, useRouter } from "@tanstack/react-router";
import { signOut } from "../lib/auth-client";
import { ROLE_LABELS } from "../lib/permissions";

const itemClass =
	"flex items-center gap-2 rounded-md px-2.5 py-2 text-[13px] text-slate-300 no-underline transition hover:bg-white/5 hover:text-white data-[status=active]:bg-indigo-500 data-[status=active]:font-semibold data-[status=active]:text-white data-[status=active]:shadow-[0_4px_14px_rgba(99,102,241,0.35)]";

const groupClass =
	"m-0 px-2.5 pb-2 pt-3 text-[9px] font-bold uppercase tracking-wide text-slate-500";

export default function Sidebar() {
	const { user } = useRouteContext({ from: "__root__" });
	const router = useRouter();

	const cerrarSesion = async () => {
		await signOut();
		// Re-runs the root guard, which sends us to /login
		await router.invalidate();
	};

	return (
		<aside className="sticky top-0 hidden h-screen w-50 shrink-0 flex-col overflow-y-auto bg-[#111827] md:flex">
			<Link
				to="/"
				className="flex items-center gap-2.5 border-b border-white/10 px-4.5 py-4 no-underline"
			>
				<span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-500 text-[10px] font-bold text-white">
					ISIL
				</span>
				<span className="text-[15px] font-bold text-white">Inventario</span>
			</Link>

			<nav className="flex flex-col px-3 pb-6 pt-4">
				<p className={groupClass}>General</p>
				<Link to="/" className={itemClass}>
					<span aria-hidden="true">📊</span>
					Dashboard
				</Link>

				<p className={groupClass}>Inventario</p>
				<Link to="/figura" className={itemClass}>
					<span aria-hidden="true">📦</span>
					Listado de Figuras
				</Link>

				<p className={groupClass}>Compras</p>
				<Link to="/compras" className={itemClass}>
					<span aria-hidden="true">🚚</span>
					Registro de Compras
				</Link>

				<p className={groupClass}>Ventas</p>
				<Link to="/ventas" className={itemClass}>
					<span aria-hidden="true">💰</span>
					Registro de Ventas
				</Link>
				<Link to="/clientes" className={itemClass}>
					<span aria-hidden="true">👥</span>
					Clientes
				</Link>
				<Link to="/reservas" className={itemClass}>
					<span aria-hidden="true">🔖</span>
					Reservas
				</Link>

				<p className={groupClass}>Catálogos</p>
				<Link to="/franquicia" className={itemClass}>
					<span aria-hidden="true">🏢</span>
					Franquicias
				</Link>
				<Link to="/formato" className={itemClass}>
					<span aria-hidden="true">📐</span>
					Formatos
				</Link>
				<Link to="/marca" className={itemClass}>
					<span aria-hidden="true">🏷️</span>
					Marcas
				</Link>
				<Link to="/linea" className={itemClass}>
					<span aria-hidden="true">📏</span>
					Líneas
				</Link>
				<Link to="/proveedor" className={itemClass}>
					<span aria-hidden="true">🚚</span>
					Proveedores
				</Link>
			</nav>

			{user && (
				<div className="mt-auto border-t border-white/10 px-4.5 py-4">
					<p className="m-0 truncate text-[13px] font-semibold text-white">
						{user.name}
					</p>
					<p className="m-0 truncate text-[11px] text-slate-400">
						{user.email}
					</p>
					<span className="mb-2.5 mt-1.5 inline-block rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
						{ROLE_LABELS[user.role] ?? user.role}
					</span>
					<button
						type="button"
						onClick={cerrarSesion}
						className="cursor-pointer border-0 bg-transparent p-0 text-[13px] text-slate-300 transition hover:text-white"
					>
						Cerrar sesión
					</button>
				</div>
			)}
		</aside>
	);
}
