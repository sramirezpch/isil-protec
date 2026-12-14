import type { ClientData } from "./api";

export const clientFormToData = (data: ClientData): ClientData => ({
	phone: data.phone,
	...(data.name && { name: data.name }),
	...(data.lastName && { lastName: data.lastName }),
	...(data.aliasTiktok && { aliasTiktok: data.aliasTiktok }),
	active: data.active,
});
