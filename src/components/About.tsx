"use client";
import React, { useState, useEffect } from "react";
import { CardBody, CardContainer, CardItem } from "./ui/3d-card";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useReportReady } from "@/context/PageLoadContext";
import { optimizeCloudinaryUrl } from "@/lib/utils";

interface Education {
  degree: string;
  institution: string;
  years: string;
}

interface AboutData {
  name: string;
  title: string;
  bio: string[];
  skills: string[];
  education: Education[];
  profileImageUrl: string;
  resumeUrl: string;
}

function About() {
  const [data, setData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);
  useReportReady("about", !loading);

  const defaultSkills = [
    "Next.js",
    "React.js",
    "Tailwind CSS",
    "Firebase",
    "GitHub",
  ];

  const defaultBio = [
    "I am a results-oriented Full Stack Web Developer with a strong foundation in modern frontend and backend technologies. Proficient in the Next.js and React ecosystems, I transform complex data structures into dynamic, pixel-perfect visual components.",
    "Besides frontend proficiency, I engineer scalable full-stack solutions. As a self-taught developer passionate about clean code and robust data pipelines, I aim to deliver agile feature updates and highly innovative web experiences.",
  ];

  const defaultEducation = [
    {
      degree: "MERN Full Stack Development",
      institution: "CodeKaro",
      years: "2025",
    },
    {
      degree: "Bachelor’s in Science",
      institution: "Isabella Thoburn College",
      years: "2021",
    },
  ];

  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        const adminUid =
          process.env.NEXT_PUBLIC_ADMIN_UID || "ti9ursaKFjgjH5l4cr2SxZrM1pH2";

        const docRef = doc(db, "users", adminUid, "about", "content");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setData(docSnap.data() as AboutData);
        } else {
          console.warn("Document does not exist! Check your UID.");
        }
      } catch (error) {
        console.error("Error fetching about data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAboutData();
  }, []);

  const displayName = data?.name || "Khushi Srivastava";
  const displayTitle = data?.title || "Motion Graphic Artist";

  const displayImage = data?.profileImageUrl || "/pfp.jpeg";

  const displaySkills =
    data?.skills && data.skills.length > 0 ? data.skills : defaultSkills;
  const displayBio = data?.bio && data.bio.length === 2 ? data.bio : defaultBio;
  const displayEducation =
    data?.education && data.education.length > 0
      ? data.education
      : defaultEducation;

  const displayResume = data?.resumeUrl || "#";

  return (
    <section className="min-h-screen w-full py-20 px-8 md:px-12 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-16 max-w-6xl mx-auto">
      {/* Left Side: 3D Profile Card */}
      <div className="w-full lg:w-2/5 flex justify-center">
        <CardContainer className="inter-var">
          <CardBody className="bg-gray-50 relative group/card dark:hover:shadow-2xl dark:hover:shadow-cyan-500/[0.15] dark:bg-black/40 dark:border-white/[0.1] border-black/[0.1] w-auto sm:w-[24rem] h-auto rounded-xl p-6 border flex flex-col items-start">
            <CardItem
              translateZ="50"
              className="text-xl md:text-2xl font-bold text-neutral-600 dark:text-white mt-2">
              {displayName}
            </CardItem>

            <CardItem
              as="p"
              translateZ="60"
              className="text-neutral-500 text-xs md:text-sm mt-2 dark:text-neutral-400">
              {displayTitle}
            </CardItem>

            <CardItem translateZ="100" className="w-full mt-5 relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/50 to-purple-500/50 opacity-100 lg:opacity-0 lg:group-hover/card:opacity-100 transition-opacity duration-500 mix-blend-overlay rounded-xl z-10 pointer-events-none" />

              <img
                src={optimizeCloudinaryUrl(displayImage, 800)}
                decoding="async"
                className={`h-56 w-full object-cover rounded-xl transition-all duration-500 saturate-150 lg:saturate-[0.5] lg:group-hover/card:saturate-150 group-hover/card:shadow-2xl ${
                  loading ? "animate-pulse bg-zinc-800" : ""
                }`}
                alt={`${displayName} Profile`}
              />
            </CardItem>

            <CardItem
              translateZ="40"
              className="w-full my-5 border-t border-gray-200 dark:border-white/[0.1]"
            />

            <CardItem translateZ="30" className="w-full">
              <div className="flex flex-wrap gap-2">
                {displaySkills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-white/5 border border-gray-300 dark:border-white/[0.1] dark:text-gray-300 transition-colors hover:bg-white/10">
                    {skill}
                  </span>
                ))}
              </div>
            </CardItem>
          </CardBody>
        </CardContainer>
      </div>

      {/* Right Side: About Me Text */}
      <div className="w-full lg:w-3/5 flex flex-col justify-center">
        <h2 className="text-3xl md:text-5xl font-bold mb-5 text-white tracking-tight">
          About{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
            Me
          </span>
        </h2>

        <div className="space-y-3 text-gray-300 text-sm md:text-base leading-relaxed">
          {displayBio.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          <h3 className="text-lg font-semibold text-white">Education</h3>
          <div className="flex flex-col gap-3">
            {displayEducation.map((edu, index) => (
              <div
                key={index}
                className={`border-l-2 pl-4 ${index % 2 === 0 ? "border-cyan-500" : "border-purple-500"}`}>
                <h4 className="text-white font-medium text-base">
                  {edu.degree}
                </h4>
                <p className="text-xs text-gray-400">
                  {edu.institution} | {edu.years}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Resume Download Button */}
        <div className="mt-8">
          <a
            href={displayResume}
            target={displayResume !== "#" ? "_blank" : "_self"}
            rel="noopener noreferrer"
            download="Khushi_Srivastava_Resume.pdf"
            className="inline-block px-6 py-2.5 text-sm border border-gray-600 text-white font-medium rounded-full hover:bg-white hover:text-black hover:border-white hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:-translate-y-1 transition-all duration-300 ease-out cursor-pointer text-center">
            Download Resume
          </a>
        </div>
      </div>
    </section>
  );
}

export default About;
