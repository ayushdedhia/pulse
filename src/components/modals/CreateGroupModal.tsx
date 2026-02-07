import { ArrowLeft, Check, Search, Users } from "lucide-react";
import { useEffect, useState } from "react";

import { userService } from "../../services";
import { useChatStore } from "../../store/chatStore";
import { useUIStore } from "../../store/uiStore";
import type { User } from "../../types";
import { Avatar } from "../common/Avatar";

export function CreateGroupModal() {
  const [contacts, setContacts] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [groupName, setGroupName] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [creating, setCreating] = useState(false);

  const setShowCreateGroup = useUIStore((state) => state.setShowCreateGroup);
  const createGroupChat = useChatStore((state) => state.createGroupChat);
  const setActiveChat = useChatStore((state) => state.setActiveChat);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const data = await userService.getContacts();
      setContacts(data);
    } catch (error) {
      console.error("Failed to load contacts:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (userId: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedIds(newSelected);
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedIds.size === 0) return;

    setCreating(true);
    try {
      const chat = await createGroupChat(
        groupName.trim(),
        Array.from(selectedIds),
      );
      setActiveChat(chat);
      setShowCreateGroup(false);
    } catch (error) {
      console.error("Failed to create group:", error);
    } finally {
      setCreating(false);
    }
  };

  const filteredContacts = search
    ? contacts.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase()),
      )
    : contacts;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => setShowCreateGroup(false)}
      />

      {/* Modal Panel */}
      <div className="relative w-[380px] h-full bg-[var(--bg-primary)] flex flex-col shadow-2xl animate-slide-in">
        {/* Header */}
        <header className="flex items-center gap-4 px-4 py-4 bg-[var(--bg-secondary)]">
          <button
            onClick={() => setShowCreateGroup(false)}
            className="text-[var(--text-primary)] hover:text-[var(--text-secondary)] transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-lg font-medium text-[var(--text-primary)]">
            New Group
          </h2>
        </header>

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Group Name Input */}
          <div className="p-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-3 bg-[var(--bg-secondary)] rounded-lg px-3 py-2">
              <div className="w-10 h-10 rounded-full bg-[var(--accent)] flex items-center justify-center">
                <Users size={20} className="text-white" />
              </div>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Group Name"
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none"
                autoFocus
              />
            </div>
          </div>

          {/* Search */}
          <div className="px-4 py-2 bg-[var(--bg-primary)]">
            <div className="flex items-center gap-3 bg-[var(--bg-secondary)] rounded-lg px-3 py-2">
              <Search size={18} className="text-[var(--text-secondary)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search contacts"
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none"
              />
            </div>
          </div>

          {/* Contacts List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-32 text-[var(--text-secondary)]">
                Loading contacts...
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-[var(--text-secondary)]">
                <p>No contacts found</p>
              </div>
            ) : (
              <>
                <div className="px-4 py-3 text-[var(--accent)] text-sm font-medium">
                  SELECT PARTICIPANTS
                </div>
                {filteredContacts.map((contact) => {
                  const isSelected = selectedIds.has(contact.id);
                  return (
                    <button
                      key={contact.id}
                      onClick={() => toggleSelection(contact.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-secondary)] transition-colors ${
                        isSelected ? "bg-[var(--bg-secondary)]" : ""
                      }`}
                    >
                      <div className="relative">
                        <Avatar
                          src={contact.avatar_url}
                          name={contact.name}
                          size={40}
                        />
                        {isSelected && (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[var(--accent)] rounded-full flex items-center justify-center border-2 border-[var(--bg-primary)]">
                            <Check size={12} className="text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-medium text-[var(--text-primary)]">
                          {contact.name}
                        </p>
                        <p className="text-sm text-[var(--text-secondary)] truncate">
                          {contact.about}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--border)] bg-[var(--bg-secondary)]">
          <button
            onClick={handleCreateGroup}
            disabled={!groupName.trim() || selectedIds.size === 0 || creating}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {creating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Check size={18} />
                Create Group ({selectedIds.size})
              </>
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}
