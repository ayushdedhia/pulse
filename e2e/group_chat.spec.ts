import { test, expect } from "@playwright/test";
import { OnboardingPage } from "./fixtures";

test.describe("Group Chat Feature", () => {
  test("should create a group chat successfully", async ({ browser }) => {
    // Create new context to ensure clean state
    const context = await browser.newContext();
    const page = await context.newPage();

    // 0. Mock Tauri invoke
    const mockTauri = () => {
      // Mock state
      const mockUser = {
        id: "user_A",
        name: "User A",
        phone: "1111111111",
        is_online: true,
        link_previews_enabled: true,
        about: "Hey there! I am using Pulse.",
        avatar_url: undefined,
      };

      const mockContacts: any[] = [];
      const mockChats: any[] = [];

      // @ts-ignore
      const invoke = async (cmd: string, args: any) => {
        console.log(`[Mock] invoke: ${cmd}`, JSON.stringify(args));

        if (cmd === "plugin:updater|check") return null;
        if (cmd === "get_server_url") return "ws://localhost:9001";
        if (cmd === "get_ws_auth_token") return "mock-token";
        if (cmd === "init_identity") {
          return {
            user_id: mockUser.id,
            public_key_hex: "mock_pubkey",
            is_new: true,
          };
        }
        if (cmd === "generate_keys") return "mock_pubkey";

        // User Service
        if (cmd === "get_current_user") return { ...mockUser };
        if (cmd === "set_phone_number") {
          mockUser.phone = args.phone;
          return { ...mockUser };
        }
        if (cmd === "get_contacts") return mockContacts;
        if (cmd === "add_contact") {
          const contact = {
            id: args.id,
            name: args.name || "Contact",
            phone: args.id,
            is_online: true,
            avatar_url: null,
            about: "Mock contact",
          };
          mockContacts.push(contact);
          return contact;
        }

        // Chat Service
        if (cmd === "get_chats") return mockChats;

        if (cmd === "create_group_chat") {
          const { name, participant_ids } = args.input;
          const newChat = {
            id: "group_" + Math.random(),
            chat_type: "group",
            name: name,
            avatar_url: null,
            participant: null,
            last_message: null,
            unread_count: 0,
            created_at: Date.now(),
            updated_at: Date.now(),
          };
          mockChats.unshift(newChat);
          return newChat;
        }

        if (cmd === "create_chat") {
          const userId = args.input.user_id;
          const newChat = {
            id: "chat_" + userId,
            chat_type: "individual",
            name: userId,
            participant: { id: userId, name: userId, is_online: true },
            created_at: Date.now(),
            updated_at: Date.now(),
            unread_count: 0,
            last_message: null,
          };
          mockChats.unshift(newChat);
          return newChat;
        }

        if (cmd === "connect_websocket") return true;
        if (cmd === "broadcast_presence") return true;
        if (cmd === "disconnect_websocket") return true;

        return null;
      };

      // Expose to window
      // @ts-ignore
      window.__TAURI_INTERNALS__ = { invoke };
      // @ts-ignore
      window.__TAURI__ = {
        core: { invoke },
        transformCallback: (fn: any) => fn,
        convertFileSrc: (url: string) => url,
        invoke, // fallback
      };
    };

    await page.addInitScript(mockTauri);

    // Navigate
    await page.goto("/?test=onboarding");

    // 1. Onboard User A
    const onboarding = new OnboardingPage(page);
    await onboarding.completeOnboarding();

    // Wait for Chats header
    await expect(page.locator('text="Chats"')).toBeVisible();

    // 2. Add a contact "User B"
    await page.getByLabel("New chat").click();
    await page.click('button:has-text("Add new contact")');
    await page.fill('input[placeholder*="Contact ID"]', "user_B");
    await page.fill('input[placeholder="Contact Name"]', "User B");
    await page.click('button:has-text("Add Contact")');

    // Close modal
    await page.keyboard.press("Escape");

    // 3. Create Group
    await page.getByLabel("New group").click();

    // Verify Modal Open
    await expect(page.locator('text="New Group"')).toBeVisible();
    await expect(page.locator('text="SELECT PARTICIPANTS"')).toBeVisible();

    // Select User B
    const userBRow = page.locator("button").filter({ hasText: "User B" });
    await userBRow.click();

    // Enter Group Name
    await page.fill('input[placeholder="Group Name"]', "Awesome Squad");

    // Click Create
    const createBtn = page.locator('button:has-text("Create Group")');
    await expect(createBtn).toBeEnabled();
    await createBtn.click();

    // 4. Verify Group in Chat List
    // Should see "Awesome Squad" in the list
    await expect(page.locator('text="Awesome Squad"')).toBeVisible();

    // Should be active chat -> Chat header should show "Awesome Squad"
    const header = page
      .locator("div.flex-1.flex.flex-col")
      .locator('text="Awesome Squad"')
      .first();
    await expect(header).toBeVisible();
  });
});
