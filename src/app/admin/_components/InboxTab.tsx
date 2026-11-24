"use client";
import { useState, useEffect } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import { IconTrash } from "@tabler/icons-react";

interface Message {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  message: string;
  createdAt: any; // Firebase Timestamp
  status: string;
}

export default function InboxTab() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Real-time listener for incoming messages
    const messagesRef = collection(db, "users", user.uid, "messages");
    const q = query(messagesRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedMessages = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Message[];

        setMessages(fetchedMessages);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching messages:", error);
        toast.error("Failed to load messages");
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user]);

  // Actual deletion logic
  const executeDelete = async (messageId: string) => {
    if (!user) return;
    const loadingToast = toast.loading("Deleting message...");
    try {
      await deleteDoc(doc(db, "users", user.uid, "messages", messageId));
      toast.success("Message deleted", { id: loadingToast });
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Failed to delete message", { id: loadingToast });
    }
  };

  const handleDeleteClick = (messageId: string) => {
    toast(
      (t) => (
        <div className="flex flex-col gap-3 min-w-[200px]">
          <p className="text-sm font-medium text-zinc-200">
            Delete this message?
          </p>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-3 py-1.5 text-xs font-semibold text-zinc-500 hover:bg-zinc-100 rounded transition-colors">
              Cancel
            </button>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                executeDelete(messageId);
              }}
              className="px-3 py-1.5 text-xs font-bold text-white bg-red-500 hover:bg-red-600 rounded transition-colors shadow-sm">
              Delete
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
        position: "top-center",
      },
    );
  };

  if (loading)
    return (
      <div className="text-white text-center mt-10 animate-pulse">
        Loading inbox...
      </div>
    );

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto p-4 text-white pb-20">
      <div className="border-b border-zinc-700 pb-2 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold">Messages Inbox</h2>
          <p className="text-sm text-zinc-400 mt-1">
            You have {messages.length}{" "}
            {messages.length === 1 ? "message" : "messages"}.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {messages.length === 0 ? (
          <div className="bg-zinc-900/50 p-10 rounded-xl border border-zinc-800 text-center text-zinc-500">
            Your inbox is empty.
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-zinc-900/80 p-6 rounded-xl border border-zinc-800 relative shadow-lg group">
              <button
                onClick={() => handleDeleteClick(msg.id)}
                className="absolute top-4 right-4 text-zinc-500 hover:text-red-400 bg-zinc-800/50 hover:bg-red-500/20 p-2 rounded-md transition-all opacity-0 group-hover:opacity-100"
                title="Delete Message">
                <IconTrash className="w-4 h-4" />
              </button>

              <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-4 border-b border-zinc-800 pb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-zinc-200">
                    {msg.firstname} {msg.lastname}
                  </h3>
                  <a
                    href={`mailto:${msg.email}`}
                    className="text-sm text-cyan-400 hover:underline">
                    {msg.email}
                  </a>
                </div>
                <div className="text-xs text-zinc-500 font-mono">
                  {msg.createdAt?.toDate
                    ? msg.createdAt.toDate().toLocaleString()
                    : "Just now"}
                </div>
              </div>

              <div className="text-zinc-300 text-sm whitespace-pre-wrap leading-relaxed">
                {msg.message}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
