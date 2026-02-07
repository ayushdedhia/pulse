import { invoke } from "@tauri-apps/api/core";
import type { Chat } from "../types";

export const chatService = {
  getChats: (): Promise<Chat[]> => {
    return invoke<Chat[]>("get_chats");
  },

  createChat: (userId: string): Promise<Chat> => {
    return invoke<Chat>("create_chat", { input: { user_id: userId } });
  },

  createGroupChat: (
    name: string,
    participantIds: string[],
    avatarUrl?: string,
  ): Promise<Chat> => {
    return invoke<Chat>("create_group_chat", {
      input: {
        name,
        participant_ids: participantIds,
        avatar_url: avatarUrl,
      },
    });
  },
};
