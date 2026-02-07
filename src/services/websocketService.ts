import { invoke } from "@tauri-apps/api/core";
import { UrlPreview } from "../types";

export const websocketService = {
  /**
   * Connect the Tauri backend WebSocket client to the central server
   * Must be called before broadcastMessage, broadcastPresence, etc.
   */
  connect: (userId: string): Promise<void> => {
    return invoke<void>("connect_websocket", { userId });
  },

  /**
   * Gracefully disconnect from the central server
   * Called automatically on app close, but can be called manually
   */
  disconnect: (): Promise<void> => {
    return invoke<void>("disconnect_websocket");
  },

  broadcastMessage: (
    messageId: string,
    chatId: string,
    content: string,
    senderId: string,
    replyToId?: string,
    urlPreview?: UrlPreview,
  ): Promise<boolean> => {
    return invoke<boolean>("broadcast_message", {
      message_id: messageId,
      chat_id: chatId,
      content,
      sender_id: senderId,
      reply_to_id: replyToId,
      url_preview: urlPreview,
    });
  },

  getServerUrl: (): Promise<string> => {
    return invoke<string>("get_server_url");
  },

  /**
   * Get the WebSocket authentication token for this session
   */
  getAuthToken: (): Promise<string> => {
    return invoke<string>("get_ws_auth_token");
  },

  /**
   * Broadcast current user's online presence to all connected peers
   */
  broadcastPresence: (userId: string): Promise<void> => {
    return invoke<void>("broadcast_presence", { userId });
  },

  /**
   * Broadcast profile update to all connected peers
   */
  broadcastProfile: (
    userId: string,
    name: string,
    phone?: string,
    avatarUrl?: string,
    about?: string,
    avatarData?: string,
  ): Promise<void> => {
    return invoke<void>("broadcast_profile", {
      userId,
      name,
      phone,
      avatarUrl,
      about,
      avatarData,
    });
  },
};
