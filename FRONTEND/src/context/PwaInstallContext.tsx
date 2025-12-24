import * as React from "react";

type BeforeInstallPromptEvent = Event & {
	prompt: () => Promise<void>;
	userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type PwaInstallContextValue = {
	canInstall: boolean;
	promptInstall: () => Promise<void>;
};

const PwaInstallContext = React.createContext<PwaInstallContextValue | null>(null);

export function PwaInstallProvider({ children }: { children: React.ReactNode }) {
	const [deferred, setDeferred] = React.useState<BeforeInstallPromptEvent | null>(null);

	React.useEffect(() => {
		const onBeforeInstallPrompt = (e: Event) => {
			// Prevent the mini-infobar from appearing.
			e.preventDefault();
			setDeferred(e as BeforeInstallPromptEvent);
		};

		const onAppInstalled = () => {
			// Hide install UI after successful installation.
			setDeferred(null);
		};

		window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
		window.addEventListener("appinstalled", onAppInstalled);
		return () => {
			window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
			window.removeEventListener("appinstalled", onAppInstalled);
		};
	}, []);

	const promptInstall = React.useCallback(async () => {
		if (!deferred) return;
		await deferred.prompt();
		try {
			await deferred.userChoice;
		} finally {
			setDeferred(null);
		}
	}, [deferred]);

	const value = React.useMemo(
		() => ({ canInstall: Boolean(deferred), promptInstall }),
		[deferred, promptInstall]
	);

	return <PwaInstallContext.Provider value={value}>{children}</PwaInstallContext.Provider>;
}

export function usePwaInstall(): PwaInstallContextValue {
	const ctx = React.useContext(PwaInstallContext);
	if (!ctx) throw new Error("usePwaInstall must be used within PwaInstallProvider");
	return ctx;
}
