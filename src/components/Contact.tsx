"use client";
import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import {
  IconPhone,
  IconMail,
  IconMapPin,
  IconBrandWhatsapp,
  IconBrandLinkedin,
} from "@tabler/icons-react";
import {
  doc,
  getDoc,
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import toast from "react-hot-toast";

interface ContactData {
  email: string;
  phoneNumber: string;
  whatsappNumber: string;
  whatsappMessage: string;
  linkedin: string;
}

function Contact() {
  const [data, setData] = useState<ContactData | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    message: "",
  });

  const adminUid =
    process.env.NEXT_PUBLIC_ADMIN_UID || "ti9ursaKFjgjH5l4cr2SxZrM1pH2";

  useEffect(() => {
    const fetchContactData = async () => {
      try {
        const docRef = doc(db, "users", adminUid, "contact", "content");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setData(docSnap.data() as ContactData);
        }
      } catch (error) {
        console.error("Error fetching contact data:", error);
      }
    };
    fetchContactData();
  }, [adminUid]);

  // Handle Form Submission to Firestore
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const loadingToast = toast.loading("Sending message...");

    try {
      const messagesRef = collection(db, "users", adminUid, "messages");
      await addDoc(messagesRef, {
        ...formData,
        createdAt: serverTimestamp(),
        status: "unread",
      });

      toast.success("Message sent successfully!", { id: loadingToast });
      setFormData({ firstname: "", lastname: "", email: "", message: "" });
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message. Please try again.", {
        id: loadingToast,
      });
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const emailAddress = data?.email || "piyushsrivastava122@gmail.com";
  const phoneNumber = data?.phoneNumber;
  const waNumber = data?.whatsappNumber;
  const waMessage = encodeURIComponent(
    data?.whatsappMessage || "Hi Khushi, I'd like to talk about a project!",
  );
  const linkedInUrl = data?.linkedin || "https://linkedin.com";

  const mailSubject = encodeURIComponent("Freelance Project Inquiry");
  const mailBody = encodeURIComponent(
    "Hi Khushi,\n\nI would like to discuss a project with you.\n\nBest regards,",
  );

  return (
    <section className="contact-wrapper">
      <div className="contact-container">
        {/* Left Side: Contact Information */}
        <div className="contact-info">
          <h2 className="contact-title">
            Let's work <span className="hero-gradient">together</span>
          </h2>
          <p className="contact-subtitle">
            Have a project in mind, looking for a collaboration, or just want to
            say hi? I'd love to hear from you. Drop me a message and I'll get
            back to you as soon as possible.
          </p>

          <div className="space-y-6 mb-8 md:mb-10">
            <div className="contact-item">
              <div className="contact-icon-box">
                <IconMail className="w-5 h-5 md:w-6 md:h-6 text-purple-400" />
              </div>
              <span className="contact-text">{emailAddress}</span>
            </div>

            <div className="contact-item">
              <div className="contact-icon-box">
                <IconMapPin className="w-5 h-5 md:w-6 md:h-6 text-cyan-400" />
              </div>
              <span className="contact-text">Kanpur, Uttar Pradesh, India</span>
            </div>
          </div>

          {/* 4 Specific Social Links & Direct Actions */}
          <div className="contact-socials">
            <SocialIcon
              Icon={IconBrandWhatsapp}
              href={`https://wa.me/${waNumber}?text=${waMessage}`}
            />
            <SocialIcon Icon={IconPhone} href={`tel:+${phoneNumber}`} />
            <SocialIcon
              Icon={IconMail}
              href={`mailto:${emailAddress}?subject=${mailSubject}&body=${mailBody}`}
            />
            <SocialIcon Icon={IconBrandLinkedin} href={linkedInUrl} />
          </div>
        </div>

        {/* Right Side: Contact Form */}
        <div className="contact-form-wrapper">
          <div className="contact-form-card">
            <h3 className="contact-form-title">Send a Message</h3>

            <form onSubmit={handleSubmit}>
              <div className="mb-4 flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
                <LabelInputContainer>
                  <Label htmlFor="firstname">First name</Label>
                  <Input
                    id="firstname"
                    value={formData.firstname}
                    onChange={handleInputChange}
                    placeholder="First"
                    type="text"
                    required
                  />
                </LabelInputContainer>
                <LabelInputContainer>
                  <Label htmlFor="lastname">Last name</Label>
                  <Input
                    id="lastname"
                    value={formData.lastname}
                    onChange={handleInputChange}
                    placeholder="Last"
                    type="text"
                    required
                  />
                </LabelInputContainer>
              </div>

              <LabelInputContainer className="mb-4">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="email@example.com"
                  type="email"
                  required
                />
              </LabelInputContainer>

              <LabelInputContainer className="mb-8">
                <Label htmlFor="message">Your Message</Label>
                <textarea
                  id="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Tell me about your project..."
                  rows={4}
                  required
                  className="contact-textarea"
                />
              </LabelInputContainer>

              <button className="group/btn contact-submit-btn" type="submit">
                Send Message
                <BottomGradient />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

const SocialIcon = ({ Icon, href }: { Icon: any; href: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="p-2.5 md:p-3 bg-white/5 border border-white/10 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-all hover:-translate-y-1">
    <Icon className="w-4 h-4 md:w-5 md:h-5" />
  </a>
);

const BottomGradient = () => (
  <>
    <span className="absolute inset-x-0 -bottom-px block h-px w-full bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 transition duration-500 group-hover/btn:opacity-100" />
    <span className="absolute inset-x-10 -bottom-px mx-auto block h-px w-1/2 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-0 blur-sm transition duration-500 group-hover/btn:opacity-100" />
  </>
);

const LabelInputContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("flex w-full flex-col space-y-2", className)}>
    {children}
  </div>
);

export default Contact;
