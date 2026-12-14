import { createStart } from "@tanstack/react-start";

// Pages render in the browser so loaders call the API with the user's session.
// The server only sends the HTML shell (__root.tsx).
export const startInstance = createStart(() => ({
	defaultSsr: false,
}));
