"use client";
import React, { useState, useEffect } from "react";
import { Timeline } from "./ui/timeline";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useReportReady } from "@/context/PageLoadContext";
import { optimizeCloudinaryUrl } from "@/lib/utils";
import { VisibleVideo } from "./ui/visible-video";

// Define the exact shape of your Firebase data
interface TimelineEntry {
  period: string;
  role: string;
  duration: string;
  description: string;
  images: string[];
  videos: string[];
}

function TimelineSection() {
  const [timelineData, setTimelineData] = useState<TimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);
  useReportReady("experience", !loading);

  // Hardcoded fallback data so your site never looks empty
  const defaultData: TimelineEntry[] = [
    {
      period: "2026",
      role: "Software Engineer | Vanilla Internet",
      duration: "March 2026 - Present",
      description:
        "I engineered and maintained scalable full-stack web applications using the MERN stack and Next.js , notably spearheading the infrastructure migration of core applications from Flutter. During this process, I built dynamic UI components populated by complex data structures extracted from Firebase databases and deployed robust serverless backend logic using Firebase Cloud Functions. Operating in an agile environment, I delivered continuous feature updates and rapid UI modifications driven by stakeholder requests , while successfully structuring programmatic content and contextual data pipelines for multi-industry marketplace workflows.",
      images: [],
      videos: [],
    },
  ];

  useEffect(() => {
    const fetchTimelineData = async () => {
      try {
        const adminUid =
          process.env.NEXT_PUBLIC_ADMIN_UID || "ti9ursaKFjgjH5l4cr2SxZrM1pH2";

        const docRef = doc(db, "users", adminUid, "experience", "content");
        const docSnap = await getDoc(docRef);

        if (
          docSnap.exists() &&
          docSnap.data().timeline &&
          docSnap.data().timeline.length > 0
        ) {
          setTimelineData(docSnap.data().timeline);
        } else {
          setTimelineData(defaultData);
        }
      } catch (error) {
        console.error("Error fetching timeline data:", error);
        setTimelineData(defaultData);
      } finally {
        setLoading(false);
      }
    };

    fetchTimelineData();
  }, []);

  const formattedData = timelineData.map((item, index) => ({
    title: item.period,
    content: (
      <div key={index}>
        <h4 className="timeline-title">{item.role}</h4>
        <p className="timeline-date">{item.duration}</p>
        <p className="timeline-desc">{item.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {item.images &&
            item.images.map((imgUrl, imgIdx) => (
              <img
                key={`img-${imgIdx}`}
                src={optimizeCloudinaryUrl(imgUrl)}
                alt={`${item.role} snapshot ${imgIdx + 1}`}
                loading="lazy"
                decoding="async"
                className="timeline-img object-cover w-full h-full rounded-lg shadow-lg"
              />
            ))}
          {item.videos &&
            item.videos.map((vidUrl, vidIdx) => (
              <VisibleVideo
                key={`vid-${vidIdx}`}
                src={optimizeCloudinaryUrl(vidUrl)}
                className="timeline-img object-cover w-full h-full rounded-lg shadow-lg"
              />
            ))}
        </div>
      </div>
    ),
  }));

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center text-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p>Loading Experience Timeline...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden">
      <Timeline data={formattedData} />
    </div>
  );
}

export default TimelineSection;
