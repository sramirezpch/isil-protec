import { useRouteContext } from "@tanstack/react-router";

// Roles sheet: admin can do everything; vendedor only views. The API enforces
// this too (403 on writes), so hiding the buttons is just for a clean UI.
export const ROLE_LABELS: Record<string, string> = {
	admin: "Administrador",
	vendedor: "Vendedor",
};

export function useIsAdmin(): boolean {
	const { user } = useRouteContext({ from: "__root__" });
	return user?.role === "admin";
}
