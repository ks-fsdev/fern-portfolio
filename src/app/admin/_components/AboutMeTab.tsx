"use client";
import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase"; 
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import Image from "next/image";

export default function AboutMeTab() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null); // New state for Resume
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const [formData, setFormData] = useState({
    name: "",
    title: "",
    bioParagraph1: "",
    bioParagraph2: "",
    skills: "",
    education: [{ degree: "", institution: "", years: "" }],
    profileImageUrl: "",
    resumeUrl: "", // New state in form data
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      const docSnap = await getDoc(
        doc(db, "users", user.uid, "about", "content"),
      );
      if (docSnap.exists()) {
        const data = docSnap.data();
        setFormData({
          name: data.name || "",
          title: data.title || "",
          bioParagraph1: data.bio?.[0] || "",
          bioParagraph2: data.bio?.[1] || "",
          skills: data.skills ? data.skills.join(", ") : "",
          education: data.education || [
            { degree: "", institution: "", years: "" },
          ],
          profileImageUrl: data.profileImageUrl || "",
          resumeUrl: data.resumeUrl || "", // Fetch existing resume URL
        });
        setPreviewUrl(data.profileImageUrl || "");
      }
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const addEducation = () => {
    setFormData({
      ...formData,
      education: [
        ...formData.education,
        { degree: "", institution: "", years: "" },
      ],
    });
  };

  const removeEducation = (indexToRemove: number) => {
    setFormData({
      ...formData,
      education: formData.education.filter((_, index) => index !== indexToRemove),
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file)); 
    }
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const loadingToast = toast.loading("Saving changes...");
    try {
      let currentImageUrl = formData.profileImageUrl;
      let currentResumeUrl = formData.resumeUrl;
      const cloudName = "dnnanwvxe"; 

      // 1. Handle Cloudinary Image Upload
      if (imageFile) {
        toast.loading("Uploading image...", { id: loadingToast });
        const cloudData = new FormData();
        cloudData.append("file", imageFile);
        cloudData.append("upload_preset", "portfolio_preset"); 
        
        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          { method: "POST", body: cloudData }
        );

        const uploadedImage = await uploadRes.json();
        if (uploadedImage.secure_url) {
          currentImageUrl = uploadedImage.secure_url;
        } else {
          throw new Error("Failed to upload image");
        }
      }

      // 2. Handle Cloudinary Resume (PDF) Upload
      if (resumeFile) {
        toast.loading("Uploading resume...", { id: loadingToast });
        const resumeData = new FormData();
        resumeData.append("file", resumeFile);
        resumeData.append("upload_preset", "portfolio_preset"); 
        
        // Note: We use /raw/upload for PDFs and documents
        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`,
          { method: "POST", body: resumeData }
        );

        const uploadedResume = await uploadRes.json();
        if (uploadedResume.secure_url) {
          currentResumeUrl = uploadedResume.secure_url;
        } else {
          throw new Error("Failed to upload resume");
        }
      }

      toast.loading("Saving to database...", { id: loadingToast });
      
      // 3. Save everything to Firestore
      await setDoc(
        doc(db, "users", user.uid, "about", "content"),
        {
          name: formData.name,
          title: formData.title,
          bio: [formData.bioParagraph1, formData.bioParagraph2],
          skills: formData.skills.split(",").map((s) => s.trim()).filter(Boolean),
          education: formData.education,
          profileImageUrl: currentImageUrl,
          resumeUrl: currentResumeUrl, // Save the document link
        },
        { merge: true },
      );

      toast.success("Saved successfully!", { id: loadingToast });
      setImageFile(null); 
      setResumeFile(null);
    } catch (error) {
      console.error(error);
      toast.error("Error saving data", { id: loadingToast });
    }
  };

  if (loading) return <div className="text-white text-center">Loading...</div>;

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col gap-6 max-w-2xl mx-auto p-4 text-white">
      <h2 className="text-2xl font-semibold border-b border-zinc-700 pb-2">About Me</h2>

      {/* Image Upload */}
      <div className="flex items-center gap-6 bg-zinc-900 p-4 rounded border border-zinc-800">
        {previewUrl ? (
          <Image src={previewUrl} alt="Profile Preview" width={80} height={80} className="w-20 h-20 object-cover rounded-xl" />
        ) : (
          <div className="w-20 h-20 bg-zinc-800 rounded-xl flex items-center justify-center text-xs text-zinc-500 text-center p-2 border border-dashed border-zinc-600">No Image</div>
        )}
        <div className="flex flex-col gap-2 w-full">
          <label className="text-sm text-zinc-400">Profile Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="text-sm text-zinc-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-500/10 file:text-cyan-400 hover:file:bg-cyan-500/20"
          />
        </div>
      </div>

      {/* Resume Upload */}
      <div className="flex flex-col gap-2 bg-zinc-900 p-4 rounded border border-zinc-800">
        <label className="text-sm text-zinc-400">Resume Document (PDF)</label>
        <div className="flex items-center gap-4">
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleResumeChange}
            className="text-sm text-zinc-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-500/10 file:text-purple-400 hover:file:bg-purple-500/20"
          />
          {formData.resumeUrl && !resumeFile && (
            <span className="text-xs text-green-400">Current Resume Linked ✓</span>
          )}
          {resumeFile && (
            <span className="text-xs text-cyan-400">New File Ready to Save</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-400">Full Name</label>
          <input
            name="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-cyan-500 outline-none"
            placeholder="Piyush Srivastava"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-400">Job Title</label>
          <input
            name="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-cyan-500 outline-none"
            placeholder="Motion Graphic Artist"
          />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <label className="text-sm text-zinc-400">Biography (Strictly 2 Paragraphs)</label>
        <div className="flex flex-col gap-1">
          <textarea
            name="bioParagraph1"
            value={formData.bioParagraph1}
            maxLength={250}
            onChange={(e) => setFormData({ ...formData, bioParagraph1: e.target.value })}
            className="p-3 bg-zinc-800 rounded border border-zinc-700 focus:border-cyan-500 outline-none h-24 resize-none"
            placeholder="Paragraph 1 (~200 characters)..."
          />
          <span className="text-xs text-zinc-500 self-end">{formData.bioParagraph1.length}/250</span>
        </div>
        <div className="flex flex-col gap-1">
          <textarea
            name="bioParagraph2"
            value={formData.bioParagraph2}
            maxLength={250}
            onChange={(e) => setFormData({ ...formData, bioParagraph2: e.target.value })}
            className="p-3 bg-zinc-800 rounded border border-zinc-700 focus:border-cyan-500 outline-none h-24 resize-none"
            placeholder="Paragraph 2 (~200 characters)..."
          />
          <span className="text-xs text-zinc-500 self-end">{formData.bioParagraph2.length}/250</span>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm text-zinc-400">Skills</label>
        <input
          name="skills"
          value={formData.skills}
          onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
          className="p-2 bg-zinc-800 rounded border border-zinc-700 focus:border-cyan-500 outline-none"
          placeholder="After Effects, Premiere Pro, Photoshop..."
        />
      </div>

      <div className="space-y-4 pt-4 border-t border-zinc-800">
        <div className="flex justify-between items-center">
          <label className="text-zinc-400 text-sm font-medium">Education Background</label>
          <button
            type="button"
            onClick={addEducation}
            className="text-xs bg-zinc-700 hover:bg-zinc-600 px-3 py-1.5 rounded text-white transition-colors">
            + Add Entry
          </button>
        </div>

        {formData.education.map((edu, idx) => (
          <div
            key={idx}
            className="flex flex-col gap-3 p-4 bg-zinc-900/50 rounded-lg border border-zinc-800 relative">
            <button
              type="button"
              onClick={() => removeEducation(idx)}
              className="absolute top-2 right-2 text-zinc-500 hover:text-red-400 text-xs font-bold px-2 py-1">
              ✕
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
              <input
                placeholder="Degree (e.g. Diploma in Motion Graphics)"
                value={edu.degree}
                onChange={(e) => {
                  const newEd = [...formData.education];
                  newEd[idx].degree = e.target.value;
                  setFormData({ ...formData, education: newEd });
                }}
                className="p-2 bg-zinc-800 rounded w-full border border-zinc-700 text-sm"
              />
              <input
                placeholder="Institution (e.g. Arena Animation)"
                value={edu.institution}
                onChange={(e) => {
                  const newEd = [...formData.education];
                  newEd[idx].institution = e.target.value;
                  setFormData({ ...formData, education: newEd });
                }}
                className="p-2 bg-zinc-800 rounded w-full border border-zinc-700 text-sm"
              />
            </div>
            <input
              placeholder="Years (e.g. 2021 - 2023)"
              value={edu.years}
              onChange={(e) => {
                const newEd = [...formData.education];
                newEd[idx].years = e.target.value;
                setFormData({ ...formData, education: newEd });
              }}
              className="p-2 bg-zinc-800 rounded w-full sm:w-1/2 border border-zinc-700 text-sm"
            />
          </div>
        ))}
      </div>

      <button
        type="submit"
        className="mt-6 bg-cyan-600 text-white py-3 rounded-lg font-bold hover:bg-cyan-500 transition-colors shadow-lg shadow-cyan-500/20">
        Save All Changes
      </button>
    </form>
  );
}