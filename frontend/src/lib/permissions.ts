import { useRouteContext } from "@tanstack/react-router";

// Roles: admin can do everything; vendedor views everything and can only
// register clients and sales. The API enforces this too (403 on other writes),
// so hiding the buttons is just for a clean UI.
export const ROLE_LABELS: Record<string, string> = {
	admin: "Administrador",
	vendedor: "Vendedor",
};

export function useIsAdmin(): boolean {
	const { user } = useRouteContext({ from: "__root__" });
	return user?.role === "admin";
}

// Registering clients and sales: admin and vendedor
export function useCanSell(): boolean {
	const { user } = useRouteContext({ from: "__root__" });
	return user?.role === "admin" || user?.role === "vendedor";
}
