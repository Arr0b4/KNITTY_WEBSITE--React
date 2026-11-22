import { defineConfig, devices } from "@playwright/test";










const LOCAL_API_URL = process.env.LOCAL_API_URL ?? "http://127.0.0.1:8000";

export default defineConfig({
	testDir: "./e2e",
	timeout: 30000,
	fullyParallel: false,
	reporter: "html",
	
	
	retries: 1,
	use: {
		baseURL: "http://localhost:5173",
		trace: "on-first-retry",
		screenshot: "only-on-failure",
	},
	projects: [
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"] },
		},
	],
	webServer: {
		command: "npm run dev",
		url: "http://localhost:5173",
		
		
		
		reuseExistingServer: !process.env.CI,
		timeout: 30000,
		env: {
			VITE_API_URL: LOCAL_API_URL,
			VITE_BACKEND_URL: LOCAL_API_URL,
		},
	},
});
