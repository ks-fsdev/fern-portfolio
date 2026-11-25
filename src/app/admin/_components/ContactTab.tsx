"use client";
import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

export default function ContactTab() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    phoneNumber: "",
    whatsappNumber: "",
    whatsappMessage: "Hi Piyush, I'd like to talk about a project!",
    linkedin: "",
  });

  useEffect(() => {
    const fetchContactData = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, "users", user.uid, "contact", "content");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setFormData({ ...formData, ...docSnap.data() });
        }
      } catch (error) {
        console.error("Error fetching contact data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchContactData();
  }, [user]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const loadingToast = toast.loading("Saving contact details...");
    try {
      await setDoc(doc(db, "users", user.uid, "contact", "content"), formData, {
        merge: true,
      });
      toast.success("Contact details saved!", { id: loadingToast });
    } catch (error) {
      console.error(error);
      toast.error("Failed to save contact info", { id: loadingToast });
    }
  };

  if (loading)
    return (
      <div className="text-white text-center mt-10 animate-pulse">
        Loading contact settings...
      </div>
    );

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col gap-6 max-w-2xl mx-auto p-4 text-white pb-20">
      <div className="border-b border-zinc-700 pb-2">
        <h2 className="text-2xl font-semibold">Contact & Socials</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Manage where people can find you.
        </p>
      </div>

      <div className="bg-zinc-900/80 p-6 rounded-xl border border-zinc-800 flex flex-col gap-4 shadow-lg">
        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-400">Primary Email</label>
          <input
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-cyan-500 outline-none"
            placeholder="piyushsrivastava122@gmail.com"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">
              Calling Number (inc. Country Code)
            </label>
            <input
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-cyan-500 outline-none"
              placeholder="9190XXXXXXXX"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">WhatsApp Number</label>
            <input
              name="whatsappNumber"
              value={formData.whatsappNumber}
              onChange={handleChange}
              className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-cyan-500 outline-none"
              placeholder="9190XXXXXXXX"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-400">
            Default WhatsApp Message
          </label>
          <textarea
            name="whatsappMessage"
            value={formData.whatsappMessage}
            onChange={handleChange}
            className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-cyan-500 outline-none resize-none h-20"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-400">LinkedIn Profile URL</label>
          <input
            name="linkedin"
            value={formData.linkedin}
            onChange={handleChange}
            className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-cyan-500 outline-none"
            placeholder="https://linkedin.com/in/piyush..."
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-4 bg-cyan-600 text-white py-3 rounded-lg font-bold hover:bg-cyan-500 transition-colors shadow-lg shadow-cyan-500/20">
        Save Contact Details
      </button>
    </form>
  );
}
