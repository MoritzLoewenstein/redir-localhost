import { type ChildProcess, spawn } from "node:child_process";

let server: ChildProcess;
export async function globalSetup() {
	server = spawn(process.execPath, ["index.ts"], {
		env: { ...process.env, PORT: "3000", HOST: "localhost" },
	});
	try {
		await new Promise<void>((resolve, reject) => {
			const timeout = setTimeout(
				() => reject(new Error("Server startup timed out")),
				10_000,
			);
			let output = "";
			server.stdout?.on("data", (data) => {
				output += data.toString();
				if (output.includes("Server listening on:")) {
					clearTimeout(timeout);
					resolve();
				}
			});
			server.stderr?.on("data", (data) => process.stderr.write(data));
			server.once("error", (error) => {
				clearTimeout(timeout);
				reject(error);
			});
			server.once("exit", (code, signal) => {
				clearTimeout(timeout);
				reject(new Error(`Server exited before readiness: ${code ?? signal}`));
			});
		});
	} catch (error) {
		globalTeardown();
		throw error;
	}
}

export function globalTeardown() {
	server?.kill();
}
