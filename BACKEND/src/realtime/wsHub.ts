import type http from "http";
import { WebSocket, WebSocketServer } from "ws";

type ClientMessage = {
	type: string;
	[key: string]: unknown;
};

let wss: WebSocketServer | null = null;

export function initWs(server: http.Server) {
	if (wss) return;

	wss = new WebSocketServer({ server, path: "/ws" });

	wss.on("connection", (socket: WebSocket) => {
		// Keep payloads small; the client treats this as optional.
		socket.send(JSON.stringify({ type: "ws:connected", ts: Date.now() }));

		socket.on("error", () => {
			// Ignore per-socket errors; client will reconnect/poll.
		});
	});
}

export function broadcast(message: ClientMessage) {
	if (!wss) return;

	const payload = JSON.stringify(message);
	for (const client of wss.clients) {
		if (client.readyState === client.OPEN) {
			client.send(payload);
		}
	}
}

export function broadcastNewArticles(params: { count: number; latestPublishedAt?: string }) {
	broadcast({ type: "articles:new", ts: Date.now(), ...params });
}
