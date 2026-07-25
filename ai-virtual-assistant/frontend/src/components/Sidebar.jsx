import { useState } from "react";
import {
  HiOutlinePlus,
  HiOutlineChatBubbleLeftRight,
  HiOutlineTrash,
  HiOutlinePencil,
  HiOutlineCheck,
  HiOutlineXMark,
  HiOutlineUserCircle,
  HiOutlineArrowRightOnRectangle,
  HiOutlineBars3,
} from "react-icons/hi2";
import { Link, useNavigate } from "react-router-dom";
import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

const Sidebar = ({ isOpen, onClose }) => {
  const { chats, activeChat, openChat, createNewChat, deleteChat, renameChat } = useChat();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleNewChat = async () => {
    await createNewChat();
    onClose?.();
  };

  const handleSelectChat = async (chatId) => {
    await openChat(chatId);
    onClose?.();
  };

  const startEditing = (e, chat) => {
    e.stopPropagation();
    setEditingId(chat._id);
    setEditValue(chat.title);
  };

  const confirmEdit = async (e, chatId) => {
    e.stopPropagation();
    if (editValue.trim()) {
      await renameChat(chatId, editValue.trim());
    }
    setEditingId(null);
  };

  const cancelEdit = (e) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleDelete = async (e, chatId) => {
    e.stopPropagation();
    if (confirmDeleteId === chatId) {
      await deleteChat(chatId);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(chatId);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-zinc-200 bg-zinc-50 transition-transform duration-200 dark:border-zinc-800 dark:bg-zinc-900 md:static md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 p-3">
          <button
            onClick={handleNewChat}
            className="flex flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <HiOutlinePlus className="h-4 w-4" />
            New chat
          </button>
          <button
            onClick={onClose}
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 md:hidden"
          >
            <HiOutlineBars3 className="h-5 w-5" />
          </button>
        </div>

        {/* Chat list */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-2 py-1">
          {chats.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-zinc-400 dark:text-zinc-600">
              No conversations yet
            </p>
          ) : (
            <ul className="space-y-0.5">
              {chats.map((chat) => (
                <li key={chat._id}>
                  <button
                    onClick={() => handleSelectChat(chat._id)}
                    className={`group flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                      activeChat?._id === chat._id
                        ? "bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300"
                        : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <HiOutlineChatBubbleLeftRight className="h-4 w-4 flex-shrink-0 opacity-70" />

                    {editingId === chat._id ? (
                      <input
                        autoFocus
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") confirmEdit(e, chat._id);
                          if (e.key === "Escape") cancelEdit(e);
                        }}
                        className="min-w-0 flex-1 rounded border border-primary-300 bg-white px-1.5 py-0.5 text-sm outline-none dark:bg-zinc-800"
                      />
                    ) : (
                      <span className="min-w-0 flex-1 truncate">{chat.title}</span>
                    )}

                    {editingId === chat._id ? (
                      <span className="flex flex-shrink-0 gap-1">
                        <span
                          onClick={(e) => confirmEdit(e, chat._id)}
                          className="rounded p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                        >
                          <HiOutlineCheck className="h-3.5 w-3.5" />
                        </span>
                        <span
                          onClick={cancelEdit}
                          className="rounded p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                        >
                          <HiOutlineXMark className="h-3.5 w-3.5" />
                        </span>
                      </span>
                    ) : (
                      <span className="flex flex-shrink-0 gap-1 opacity-0 group-hover:opacity-100">
                        <span
                          onClick={(e) => startEditing(e, chat)}
                          className="rounded p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                          title="Rename"
                        >
                          <HiOutlinePencil className="h-3.5 w-3.5" />
                        </span>
                        <span
                          onClick={(e) => handleDelete(e, chat._id)}
                          className={`rounded p-1 hover:bg-red-100 dark:hover:bg-red-900/40 ${
                            confirmDeleteId === chat._id ? "text-red-600" : ""
                          }`}
                          title={confirmDeleteId === chat._id ? "Click again to confirm" : "Delete"}
                        >
                          <HiOutlineTrash className="h-3.5 w-3.5" />
                        </span>
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer: user + theme + logout */}
        <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
          <div className="flex items-center gap-2 rounded-lg px-2 py-2">
            <Link
              to="/profile"
              onClick={onClose}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-1 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <HiOutlineUserCircle className="h-7 w-7 flex-shrink-0 text-zinc-400" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-700 dark:text-zinc-200">
                {user?.name || "Profile"}
              </span>
            </Link>
            <ThemeToggle />
            <button
              onClick={handleLogout}
              title="Log out"
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-red-400"
            >
              <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
