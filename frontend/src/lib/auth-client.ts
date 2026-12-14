import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { API_URL } from "./config";

// The frontend and API live on different domains in production, where browsers
// block the API's cookies. So the session token travels in a header instead: the
// API returns it in `set-auth-token` on sign-in (bearer plugin) and we send it
// back as `Authorization: Bearer <token>` on every request.
const TOKEN_KEY = "auth_token";

export function getAuthToken(): string | null {
	try {
		return window.localStorage.getItem(TOKEN_KEY);
	} catch {
		return null;
	}
}

function setAuthToken(token: string | null) {
	try {
		if (token) window.localStorage.setItem(TOKEN_KEY, token);
		else window.localStorage.removeItem(TOKEN_KEY);
	} catch {
		// Storage blocked (private mode): the user just has to sign in again
	}
}

export const authClient = createAuthClient({
	// Better Auth lives at <API origin>/api/auth
	baseURL: new URL(API_URL).origin,
	// Mirrors the backend's user.additionalFields so session.user.role is typed
	plugins: [
		inferAdditionalFields({
			user: { role: { type: "string", required: true, input: false } },
		}),
	],
	fetchOptions: {
		auth: { type: "Bearer", token: () => getAuthToken() ?? undefined },
		onSuccess: (ctx) => {
			const token = ctx.response.headers.get("set-auth-token");
			if (token) setAuthToken(token);
		},
	},
});

export type AuthSession = typeof authClient.$Infer.Session;

// Route guards run on every navigation, so the session is fetched once and
// reused until the user signs in or out
let sessionPromise: Promise<AuthSession | null> | null = null;

export function getSession(): Promise<AuthSession | null> {
	if (!getAuthToken()) return Promise.resolve(null);
	sessionPromise ??= authClient
		.getSession()
		.then(({ data }) => data ?? null)
		.catch(() => null);
	return sessionPromise;
}

export async function signIn(email: string, password: string): Promise<void> {
	sessionPromise = null;
	const { error } = await authClient.signIn.email({ email, password });
	if (error) {
		throw new Error(
			error.code === "INVALID_EMAIL_OR_PASSWORD"
				? "Email o contraseña incorrectos"
				: (error.message ?? "No se pudo iniciar sesión"),
		);
	}
}

export async function signOut(): Promise<void> {
	await authClient.signOut().catch(() => {});
	clearSession();
}

// Forgets the session locally (sign-out, or the API rejected the token)
export function clearSession() {
	sessionPromise = null;
	setAuthToken(null);
}
