import * as React from "react";

import { apiUrl, wsBaseUrl } from "../services/api";

type LiveUpdatesParams = {
	since: Date | null;
	category?: string;
	source?: string;
	sentiment?: string;
	search?: string;
};

type LiveUpdatesResult = {
	pendingCount: number;
	clearPending: () => void;
};

function buildNewCountUrl(params: {
	since: Date;
	category?: string;
	source?: string;
	sentiment?: string;
	search?: string;
}): string {
	const sp = new URLSearchParams();
	sp.set("since", params.since.toISOString());
	if (params.category) sp.set("category", params.category);
	if (params.source) sp.set("source", params.source);
	if (params.sentiment) sp.set("sentiment", params.sentiment);
	if (params.search) sp.set("search", params.search);
	return apiUrl(`/articles/new-count?${sp.toString()}`);
}

export function useLiveArticleUpdates(params: LiveUpdatesParams): LiveUpdatesResult {
	const [pendingCount, setPendingCount] = React.useState(0);

	const since = params.since;
	const filtersKey = React.useMemo(
		() =>
			JSON.stringify({
				category: params.category ?? null,
				source: params.source ?? null,
				sentiment: params.sentiment ?? null,
				search: params.search ?? null,
			}),
		[params.category, params.search, params.sentiment, params.source]
	);

	const recomputeRef = React.useRef<Promise<void> | null>(null);
	const recompute = React.useCallback(async () => {
		if (!since) return;
		if (recomputeRef.current) return;

		recomputeRef.current = (async () => {
			try {
				const url = buildNewCountUrl({
					since,
					category: params.category,
					source: params.source,
					sentiment: params.sentiment,
					search: params.search,
				});

				const res = await fetch(url);
				if (!res.ok) return;
				const json: unknown = await res.json();
				const count =
					json && typeof json === "object" && "count" in json && typeof (json as any).count === "number"
						? (json as any).count
						: 0;
				setPendingCount((prev) => (count > prev ? count : prev));
			} finally {
				recomputeRef.current = null;
			}
		})();

		await recomputeRef.current;
	}, [params.category, params.search, params.sentiment, params.source, since]);

	// WebSocket first, polling fallback.
	React.useEffect(() => {
		setPendingCount(0);
		if (!since) return;

		let ws: WebSocket | null = null;
		let pollingId: number | null = null;
		let reconnectId: number | null = null;
		let stopped = false;

		const startPolling = () => {
			if (pollingId) return;
			pollingId = window.setInterval(() => {
				void recompute();
			}, 30_000);
		};

		const stopPolling = () => {
			if (!pollingId) return;
			window.clearInterval(pollingId);
			pollingId = null;
		};

		const connect = () => {
			if (stopped) return;
			if (typeof WebSocket === "undefined") {
				startPolling();
				return;
			}

			try {
				ws = new WebSocket(`${wsBaseUrl()}/ws`);
			} catch {
				startPolling();
				return;
			}

			ws.addEventListener("open", () => {
				stopPolling();
			});

			ws.addEventListener("message", (event) => {
				try {
					const data = JSON.parse(String(event.data)) as any;
					if (data?.type === "articles:new") {
						void recompute();
					}
				} catch {
					// ignore
				}
			});

			ws.addEventListener("error", () => {
				startPolling();
			});

			ws.addEventListener("close", () => {
				ws = null;
				startPolling();
				if (!stopped && !reconnectId) {
					reconnectId = window.setTimeout(() => {
						reconnectId = null;
						connect();
					}, 5_000);
				}
			});
		};

		// Initial probe: compute once, then connect.
		void recompute();
		connect();

		return () => {
			stopped = true;
			if (reconnectId) window.clearTimeout(reconnectId);
			stopPolling();
			if (ws) {
				try {
					ws.close();
				} catch {
					// ignore
				}
			}
		};
	}, [filtersKey, recompute, since]);

	const clearPending = React.useCallback(() => setPendingCount(0), []);

	return { pendingCount, clearPending };
}
