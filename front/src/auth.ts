import type { PayloadJeton } from "./types";

export function lirePayloadJeton(token: string): PayloadJeton | null {
    const segment = token.split(".")[1];
    if (!segment) return null;

    try {
        const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
        const base64AvecPadding = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
        const payload = JSON.parse(atob(base64AvecPadding)) as Partial<PayloadJeton>;

        if (
            typeof payload.userId !== "number" ||
            typeof payload.role !== "string" ||
            (payload.hotelId !== null && typeof payload.hotelId !== "number") ||
            typeof payload.exp !== "number"
        ) {
            return null;
        }

        return {
            userId: payload.userId,
            role: payload.role,
            hotelId: payload.hotelId,
            exp: payload.exp,
        };
    } catch {
        return null;
    }
}

export function jetonExpire(token: string, maintenant = Date.now()): boolean {
    const payload = lirePayloadJeton(token);
    return payload === null || payload.exp * 1000 <= maintenant;
}
