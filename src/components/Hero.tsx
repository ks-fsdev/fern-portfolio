"use client";
import { useState, useEffect } from "react";
import { WavyBackground } from "./ui/wavy-background";
import { motion } from "framer-motion";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { usePageLoad, useReportReady } from "@/context/PageLoadContext";
import React from "react";

export default function Hero() {
  const [data, setData] = useState({
    eyebrow: "Hi, I'm Khushi",
    title: "Bringing Ideas to Life",
    roles: ["Full Stack Developer"],
  });
  const [loading, setLoading] = useState(true);
  useReportReady("hero", !loading);
  const { revealed } = usePageLoad();

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        const docRef = doc(
          db,
          "users",
          "ti9ursaKFjgjH5l4cr2SxZrM1pH2",
          "general",
          "content",
        );
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const fetched = docSnap.data();
          setData({
            eyebrow: fetched.eyebrow || data.eyebrow,
            title: fetched.title || data.title,
            roles: fetched.roles?.length ? fetched.roles : data.roles,
          });
        }
      } catch (error) {
        console.error("Error fetching hero data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHeroData();
  }, []);

  // Smooth Scroll Handler
  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  const titleWords = data.title.split(" ");
  const lastWord = titleWords.pop();
  const restOfTitle = titleWords.join(" ");


  return (
    <WavyBackground className="hero-wrapper">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={revealed ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="hero-content">
        <p className="hero-eyebrow">{data.eyebrow}</p>

        <h1 className="hero-title">
          {restOfTitle} <span className="hero-gradient">{lastWord}</span>
        </h1>

        <div className="hero-roles">
          {data.roles.map((role: string, index: number) => (
            <React.Fragment key={index}>
              <span>{role}</span>
              {index < data.roles.length - 1 && (
                <span className="hero-bullet"> • </span>
              )}
            </React.Fragment>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={revealed ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="hero-actions">
          <button
            onClick={() => scrollToSection("experience")}
            className="btn-primary">
            View Work
          </button>
          <button
            onClick={() => scrollToSection("contact")}
            className="btn-secondary">
            Get in Touch
          </button>
        </motion.div>
      </motion.div>
    </WavyBackground>
  );
}
