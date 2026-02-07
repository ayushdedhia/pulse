import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e-real",
  timeout: 30000,
  retries: 0,
  workers: 1, // Run sequentially to avoid database locking issues
  use: {
    // We don't launch a browser, we connect to an existing one
    // But we need to define a 'browserName' for internal logic usually, though 'connect' overrides it.
  },
  projects: [
    {
      name: "RealApp",
      use: {
        // Connect to the Tauri app via CDP
        // The port must match what you pass to the Tauri app: --remote-debugging-port=1422
        // We use a custom fixture to handle the connection, but we can also set it up here if supported.
        // Playwright's 'connect' option in config is mostly for Selenium Grid or ws endpoint.
        // For CDP, we handle it in the test fixture usually.
      },
    },
  ],
});
