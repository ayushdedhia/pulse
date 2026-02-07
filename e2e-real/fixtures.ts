import { test as base, chromium } from "@playwright/test";

export const test = base.extend({
  page: async ({}, use) => {
    // Connect to the remote debugging port
    // We assume the app is running on port 1421 (CDP)
    let browser;
    try {
      browser = await chromium.connectOverCDP("http://localhost:1421");
    } catch (e) {
      console.error(
        "Failed to connect to CDP at port 1421. Make sure to run the app with: npm run tauri dev -- -- --remote-debugging-port=1421",
      );
      throw e;
    }
    const context = browser.contexts()[0];
    // If the app is already open, use the first page. Otherwise create one (unlikely for Tauri app, it always has a window)
    const page = context.pages()[0] || (await context.newPage());

    // Check if we need to reload to ensure clean state or just use as is
    // await page.reload();

    await use(page);
    await browser.close();
  },
});
export { expect } from "@playwright/test";
