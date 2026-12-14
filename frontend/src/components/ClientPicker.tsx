import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ClientLookup } from "../lib/api";
import { createClient, searchClients } from "../lib/api";
import { clientFormToData } from "../lib/client";
import { formatClientName } from "../lib/sale";
import ClientFormModal, { type ClientFormData } from "./ClientFormModal";

type Props = {
	id: string;
	selectedClient: ClientLookup | null;
	onSelect: (client: ClientLookup | null) => void;
	autoFocus?: boolean;
	onCreatingClientChange?: (creating: boolean) => void;
};

const labelClass = "mb-2 block text-sm font-semibold text-slate-900";

const fieldClass =
	"w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

export default function ClientPicker({
	id,
	selectedClient,
	onSelect,
	autoFocus = false,
	onCreatingClientChange,
}: Props) {
	const searchRef = useRef<HTMLDivElement>(null);
	const [query, setQuery] = useState("");
	const [matches, setMatches] = useState<ClientLookup[]>([]);
	const [listOpen, setListOpen] = useState(false);
	const [searching, setSearching] = useState(false);
	const [searchError, setSearchError] = useState<string | null>(null);
	const [activeIndex, setActiveIndex] = useState(-1);
	const [creatingClient, setCreatingClient] = useState(false);

	useEffect(() => {
		if (!listOpen) {
			setSearching(false);
			return;
		}

		const searchQuery = query.trim();
		if (searchQuery.length > 0 && searchQuery.length < 2) {
			setMatches([]);
			setSearchError(null);
			setSearching(false);
			return;
		}

		const controller = new AbortController();
		const search = () => {
			setSearching(true);
			setSearchError(null);
			void searchClients(searchQuery, controller.signal)
				.then((clients) => {
					if (!controller.signal.aborted) setMatches(clients);
				})
				.catch((error: unknown) => {
					if (controller.signal.aborted) return;
					setSearchError(
						error instanceof Error ? error.message : "Error al buscar clientes",
					);
				})
				.finally(() => {
					if (!controller.signal.aborted) setSearching(false);
				});
		};
		const timeout =
			searchQuery.length === 0 ? undefined : setTimeout(search, 300);
		if (searchQuery.length === 0) search();

		return () => {
			if (timeout !== undefined) clearTimeout(timeout);
			controller.abort();
		};
	}, [listOpen, query]);

	useEffect(() => {
		if (!listOpen) return;
		const onPointerDown = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!searchRef.current?.contains(event.target)
			) {
				setListOpen(false);
			}
		};
		document.addEventListener("pointerdown", onPointerDown);
		return () => document.removeEventListener("pointerdown", onPointerDown);
	}, [listOpen]);

	const selectClient = (client: ClientLookup | null) => {
		onSelect(client);
		setQuery("");
		setMatches([]);
		setActiveIndex(-1);
		setSearchError(null);
		setListOpen(false);
	};

	const createAndSelectClient = async (data: ClientFormData) => {
		const client = await createClient(clientFormToData(data));
		selectClient(client);
		setCreatingClient(false);
		onCreatingClientChange?.(false);
	};

	return (
		<>
			<div>
				<label htmlFor={id} className={labelClass}>
					Cliente
				</label>
				<div ref={searchRef} className="relative">
					<input
						id={id}
						// biome-ignore lint/a11y/noAutofocus: preserve the sale form's initial focus
						autoFocus={autoFocus}
						role="combobox"
						aria-autocomplete="list"
						aria-expanded={listOpen}
						aria-controls={`${id}-options`}
						aria-activedescendant={
							activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined
						}
						value={selectedClient ? formatClientName(selectedClient) : query}
						onChange={(event) => {
							onSelect(null);
							setQuery(event.target.value);
							setListOpen(true);
							setMatches([]);
							setActiveIndex(-1);
							setSearchError(null);
						}}
						onFocus={() => setListOpen(true)}
						onClick={() => setListOpen(true)}
						onKeyDown={(event) => {
							if (event.key === "ArrowDown" && matches.length > 0) {
								event.preventDefault();
								setActiveIndex((current) =>
									Math.min(current + 1, matches.length - 1),
								);
							} else if (event.key === "ArrowUp" && matches.length > 0) {
								event.preventDefault();
								setActiveIndex((current) => Math.max(current - 1, 0));
							} else if (
								event.key === "Enter" &&
								activeIndex >= 0 &&
								matches[activeIndex]
							) {
								event.preventDefault();
								selectClient(matches[activeIndex]);
							} else if (event.key === "Enter") {
								event.preventDefault();
							} else if (event.key === "Escape" && listOpen) {
								event.preventDefault();
								event.stopPropagation();
								setListOpen(false);
								setMatches([]);
							}
						}}
						placeholder="Buscar por nombre, apellido, alias o teléfono..."
						className={`${fieldClass} ${selectedClient ? "pr-20 text-slate-700" : ""}`}
					/>
					{selectedClient && (
						<button
							type="button"
							onClick={() => selectClient(null)}
							className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent text-xs font-semibold text-indigo-600"
						>
							Cambiar
						</button>
					)}
					{listOpen && query.trim().length === 1 && (
						<p className="m-0 mt-1 text-xs text-slate-500">
							Escribe al menos 2 caracteres.
						</p>
					)}
					{listOpen && searching && (
						<output className="mt-1 block text-xs text-slate-500">
							Buscando clientes...
						</output>
					)}
					{listOpen && searchError && (
						<p role="alert" className="m-0 mt-1 text-xs text-red-600">
							{searchError}
						</p>
					)}
					{listOpen &&
						query.trim().length >= 2 &&
						!searching &&
						!searchError &&
						matches.length === 0 && (
							<p className="m-0 mt-1 text-xs text-slate-500">
								No se encontraron clientes.
							</p>
						)}
					{listOpen &&
						query.trim().length === 0 &&
						!searching &&
						!searchError &&
						matches.length === 0 && (
							<p className="m-0 mt-1 text-xs text-slate-500">
								No hay clientes activos.
							</p>
						)}
					{listOpen && matches.length > 0 && (
						<div
							id={`${id}-options`}
							role="listbox"
							aria-label="Coincidencias de clientes"
							className="absolute z-10 m-0 mt-1 max-h-48 w-full list-none overflow-y-auto rounded-md border border-slate-200 bg-white p-1 shadow-lg"
						>
							{matches.map((client, index) => (
								<button
									id={`${id}-option-${index}`}
									key={client.id}
									type="button"
									role="option"
									aria-selected={index === activeIndex}
									onClick={() => selectClient(client)}
									className={`w-full cursor-pointer rounded px-3 py-2 text-left text-sm ${
										index === activeIndex
											? "bg-indigo-50 text-indigo-700"
											: "bg-white text-slate-700 hover:bg-slate-50"
									}`}
								>
									<span className="block font-medium">
										{[client.name, client.lastName].filter(Boolean).join(" ") ||
											"Sin nombre"}
									</span>
									<span className="block text-xs text-slate-500">
										{client.aliasTiktok
											? `@${client.aliasTiktok}`
											: "Sin alias"}{" "}
										· {client.phone}
									</span>
								</button>
							))}
						</div>
					)}
				</div>
				<button
					type="button"
					onClick={() => {
						setListOpen(false);
						setCreatingClient(true);
						onCreatingClientChange?.(true);
					}}
					className="mt-2 cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
				>
					+ Nuevo Cliente
				</button>
			</div>
			{creatingClient &&
				typeof document !== "undefined" &&
				createPortal(
					<ClientFormModal
						title="Nuevo Cliente"
						submitLabel="Guardar y asignar"
						showStatus={false}
						onClose={() => {
							setCreatingClient(false);
							onCreatingClientChange?.(false);
						}}
						onConfirm={createAndSelectClient}
					/>,
					document.body,
				)}
		</>
	);
}
