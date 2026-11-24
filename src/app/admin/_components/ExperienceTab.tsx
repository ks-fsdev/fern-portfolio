"use client";
import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

interface TimelineEntry {
  period: string;
  role: string;
  duration: string;
  description: string;
  images: string[];
  videos: string[];
}

export default function ExperienceTab() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      const docSnap = await getDoc(
        doc(db, "users", user.uid, "experience", "content"),
      );
      if (docSnap.exists() && docSnap.data().timeline) {
        setTimeline(docSnap.data().timeline);
      } else {
        setTimeline([
          {
            period: "",
            role: "",
            duration: "",
            description: "",
            images: [],
            videos: [],
          },
        ]);
      }
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const addEntry = () => {
    setTimeline([
      {
        period: "",
        role: "",
        duration: "",
        description: "",
        images: [],
        videos: [],
      },
      ...timeline,
    ]);
  };

  const removeEntry = (indexToRemove: number) => {
    setTimeline(timeline.filter((_, index) => index !== indexToRemove));
  };

  const updateEntry = (
    index: number,
    field: keyof TimelineEntry,
    value: string,
  ) => {
    const newTimeline = [...timeline];
    newTimeline[index] = { ...newTimeline[index], [field]: value };
    setTimeline(newTimeline);
  };

  // Handles Multi-Image Uploads
  const handleImageUpload = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const files = Array.from(e.target.files);
    const loadingToast = toast.loading(`Uploading ${files.length} image(s)...`);

    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "portfolio_preset");

        const res = await fetch(
          `https://api.cloudinary.com/v1_1/dnnanwvxe/image/upload`,
          { method: "POST", body: formData },
        );
        const data = await res.json();
        if (data.secure_url) return data.secure_url;
        throw new Error("Upload failed");
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      const newTimeline = [...timeline];
      newTimeline[index].images = [
        ...(newTimeline[index].images || []),
        ...uploadedUrls,
      ];
      setTimeline(newTimeline);
      toast.success("Images uploaded!", { id: loadingToast });
    } catch (error) {
      console.error(error);
      toast.error("Error uploading images", { id: loadingToast });
    }
  };

  // Handles Multi-Video Uploads (Uses /video/upload)
  const handleVideoUpload = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const files = Array.from(e.target.files);
    const loadingToast = toast.loading(
      `Uploading ${files.length} video(s)... this may take a moment.`,
    );

    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "portfolio_preset");

        const res = await fetch(
          `https://api.cloudinary.com/v1_1/dnnanwvxe/video/upload`,
          { method: "POST", body: formData },
        );
        const data = await res.json();
        if (data.secure_url) return data.secure_url;
        throw new Error("Upload failed");
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      const newTimeline = [...timeline];
      newTimeline[index].videos = [
        ...(newTimeline[index].videos || []),
        ...uploadedUrls,
      ];
      setTimeline(newTimeline);
      toast.success("Videos uploaded!", { id: loadingToast });
    } catch (error) {
      console.error(error);
      toast.error("Error uploading videos", { id: loadingToast });
    }
  };

  const removeMedia = (
    entryIndex: number,
    mediaIndexToRemove: number,
    type: "images" | "videos",
  ) => {
    const newTimeline = [...timeline];
    newTimeline[entryIndex][type] = newTimeline[entryIndex][type].filter(
      (_, idx) => idx !== mediaIndexToRemove,
    );
    setTimeline(newTimeline);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const loadingToast = toast.loading("Saving timeline...");
    try {
      await setDoc(
        doc(db, "users", user.uid, "experience", "content"),
        { timeline },
        { merge: true },
      );
      toast.success("Timeline saved successfully!", { id: loadingToast });
    } catch (error) {
      console.error(error);
      toast.error("Error saving timeline", { id: loadingToast });
    }
  };

  if (loading)
    return (
      <div className="text-white text-center mt-10">Loading timeline...</div>
    );

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col gap-6 max-w-4xl mx-auto p-4 text-white pb-32">
      <div className="flex justify-between items-center border-b border-zinc-700 pb-2">
        <h2 className="text-2xl font-semibold">Experience Timeline</h2>
        <button
          type="button"
          onClick={addEntry}
          className="bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded-md text-sm font-bold transition-colors">
          + Add New Experience
        </button>
      </div>

      <div className="flex flex-col gap-8">
        {timeline.map((entry, index) => (
          <div
            key={index}
            className="bg-zinc-900/80 p-6 rounded-xl border border-zinc-800 relative shadow-lg">
            <button
              type="button"
              onClick={() => removeEntry(index)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-red-400 bg-zinc-800 hover:bg-red-400/10 h-8 w-8 rounded-full flex items-center justify-center transition-all">
              ✕
            </button>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="flex flex-col gap-1 md:col-span-1">
                <label className="text-xs text-zinc-400">
                  Timeline Header (e.g. 2024)
                </label>
                <input
                  value={entry.period}
                  onChange={(e) => updateEntry(index, "period", e.target.value)}
                  className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-purple-500 outline-none text-sm"
                  placeholder="2024 or Late 2023"
                  required
                />
              </div>
              <div className="flex flex-col gap-1 md:col-span-2">
                <label className="text-xs text-zinc-400">Role | Company</label>
                <input
                  value={entry.role}
                  onChange={(e) => updateEntry(index, "role", e.target.value)}
                  className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-purple-500 outline-none text-sm font-semibold"
                  placeholder="Graphics Artist | JMD NEWS"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1 mb-4">
              <label className="text-xs text-zinc-400">Exact Duration</label>
              <input
                value={entry.duration}
                onChange={(e) => updateEntry(index, "duration", e.target.value)}
                className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-purple-500 outline-none text-sm"
                placeholder="July 2024 - Present"
                required
              />
            </div>

            <div className="flex flex-col gap-1 mb-6">
              <label className="text-xs text-zinc-400">Job Description</label>
              <textarea
                value={entry.description}
                onChange={(e) =>
                  updateEntry(index, "description", e.target.value)
                }
                className="p-3 bg-zinc-800 rounded border border-zinc-700 focus:border-purple-500 outline-none text-sm h-28 resize-none leading-relaxed"
                required
              />
            </div>

            {/* Media Uploaders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Images */}
              <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-sm font-medium text-zinc-300">
                    Images
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleImageUpload(index, e)}
                    className="text-xs text-zinc-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-300 hover:file:bg-zinc-700 cursor-pointer"
                  />
                </div>
                {entry.images && entry.images.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {entry.images.map((url, idx) => (
                      <div
                        key={idx}
                        className="relative group aspect-video rounded overflow-hidden bg-zinc-800">
                        <img
                          src={url}
                          alt={`img-${idx}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeMedia(index, idx, "images")}
                          className="absolute inset-0 bg-red-500/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs font-bold">
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-600">No images</p>
                )}
              </div>

              {/* Videos */}
              <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-sm font-medium text-zinc-300">
                    Videos
                  </label>
                  <input
                    type="file"
                    accept="video/*"
                    multiple
                    onChange={(e) => handleVideoUpload(index, e)}
                    className="text-xs text-zinc-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-300 hover:file:bg-zinc-700 cursor-pointer"
                  />
                </div>
                {entry.videos && entry.videos.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {entry.videos.map((url, idx) => (
                      <div
                        key={idx}
                        className="relative group aspect-video rounded overflow-hidden bg-zinc-800">
                        <video
                          src={url}
                          className="w-full h-full object-cover"
                          muted
                        />
                        <button
                          type="button"
                          onClick={() => removeMedia(index, idx, "videos")}
                          className="absolute inset-0 bg-red-500/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs font-bold z-10">
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-600">No videos</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-zinc-950/80 backdrop-blur-md border-t border-zinc-800 flex justify-center z-50">
        <button
          type="submit"
          className="w-full max-w-4xl bg-cyan-600 text-white py-3 rounded-lg font-bold hover:bg-cyan-500 transition-colors shadow-lg shadow-cyan-500/20">
          Save Timeline Data
        </button>
      </div>
    </form>
  );
}
