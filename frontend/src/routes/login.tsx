import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { getSession, signIn } from "../lib/auth-client";

type LoginSearch = { redirect?: string };

// Only same-site paths, so ?redirect= can't send the user to another site
const safeRedirect = (value: string | undefined) =>
	value?.startsWith("/") && !value.startsWith("//") ? value : "/";

export const Route = createFileRoute("/login")({
	validateSearch: (search: Record<string, unknown>): LoginSearch => ({
		redirect: typeof search.redirect === "string" ? search.redirect : undefined,
	}),
	beforeLoad: async ({ search }) => {
		if (await getSession()) {
			throw redirect({ href: safeRedirect(search.redirect) });
		}
	},
	component: LoginPage,
});

const labelClass = "mb-2 block text-sm font-semibold text-slate-900";

const fieldClass =
	"w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

function LoginPage() {
	const { redirect: redirectTo } = Route.useSearch();
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const valid = email.trim() !== "" && password !== "";

	return (
		<main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
			<form
				onSubmit={async (e) => {
					e.preventDefault();
					if (!valid || saving) return;
					setSaving(true);
					setError(null);
					try {
						await signIn(email.trim(), password);
						router.history.push(safeRedirect(redirectTo));
					} catch (err) {
						setError(
							err instanceof Error ? err.message : "No se pudo iniciar sesión",
						);
						setSaving(false);
					}
				}}
				className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-xl"
			>
				<div className="mb-6 flex items-center gap-2.5">
					<span className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-500 text-[11px] font-bold text-white">
						ISIL
					</span>
					<h1 className="m-0 text-lg font-bold text-slate-900">
						Iniciar sesión
					</h1>
				</div>

				<label htmlFor="login-email" className={labelClass}>
					Email
				</label>
				<input
					id="login-email"
					type="email"
					autoComplete="username"
					// biome-ignore lint/a11y/noAutofocus: the login form has a single purpose
					autoFocus
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="usuario@isil.pe"
					className={`mb-5 ${fieldClass}`}
				/>

				<label htmlFor="login-password" className={labelClass}>
					Contraseña
				</label>
				<input
					id="login-password"
					type="password"
					autoComplete="current-password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					className={`mb-5 ${fieldClass}`}
				/>

				{error && (
					<p className="m-0 mb-5 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
						{error}
					</p>
				)}

				<button
					type="submit"
					disabled={!valid || saving}
					className="w-full cursor-pointer rounded-md border-0 bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
				>
					{saving ? "Ingresando..." : "Ingresar"}
				</button>
			</form>
		</main>
	);
}
