import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

export default function GeneralTab() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    tabTitle: "",
    eyebrow: "",
    title: "",
    roles: "",
  });

  useEffect(() => {
    const fetchExistingData = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, "users", user.uid, "general", "content");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setFormData({
            tabTitle: data.tabTitle || "",
            eyebrow: data.eyebrow || "",
            title: data.title || "",
            roles: data.roles ? data.roles.join(", ") : "",
          });
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load existing data.");
      } finally {
        setLoading(false);
      }
    };

    fetchExistingData();
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const loadingToast = toast.loading("Saving changes...");

    try {
      const rolesArray = formData.roles
        .split(",")
        .map((role) => role.trim())
        .filter(Boolean);

      const docRef = doc(db, "users", user.uid, "general", "content");
      await setDoc(
        docRef,
        {
          ...formData,
          roles: rolesArray,
        },
        { merge: true },
      );

      toast.success("General settings saved!", { id: loadingToast });
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error("Failed to save settings.", { id: loadingToast });
    }
  };

  if (loading) {
    return (
      <div className="text-zinc-400 animate-pulse text-center py-10">
        Loading your settings...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col gap-4 max-w-xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">General Settings</h2>

      <label className="flex flex-col gap-1">
        <span className="text-zinc-400 text-sm">Browser Tab Title</span>
        <input
          name="tabTitle"
          value={formData.tabTitle}
          onChange={handleChange}
          className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:outline-none focus:border-white"
          placeholder="Piyush Srivastava | Portfolio"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-zinc-400 text-sm">Hero Eyebrow</span>
        <input
          name="eyebrow"
          value={formData.eyebrow}
          onChange={handleChange}
          className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:outline-none focus:border-white"
          placeholder="Hi, I'm Piyush"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-zinc-400 text-sm">Main Title</span>
        <input
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:outline-none focus:border-white"
          placeholder="Bringing Ideas to Motion"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-zinc-400 text-sm">Roles (Comma separated)</span>
        <input
          name="roles"
          value={formData.roles}
          onChange={handleChange}
          className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:outline-none focus:border-white"
          placeholder="Motion Graphic Artist, Video Editor"
        />
      </label>

      <button
        type="submit"
        className="mt-4 bg-zinc-500 text-zinc-200 font-semibold py-2 rounded hover:bg-zinc-600 transition-colors">
        Save Changes
      </button>
    </form>
  );
}
