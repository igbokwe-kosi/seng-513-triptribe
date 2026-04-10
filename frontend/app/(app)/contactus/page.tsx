'use client';

import { useState } from 'react';
import { useToast } from '@/lib/useToast';
import { ToastContainer } from '@/components/Toast';

type ProfileEmail = {
  email: string;
};

export default function ContactUsPage() {
    const [profileEmail, setProfileEmail] = useState<ProfileEmail | null>(null);
    const { toasts, showToast, dismissToast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const subject = (document.getElementById("subject") as HTMLInputElement).value;
        const message = (document.getElementById("message") as HTMLTextAreaElement).value;

        // Fetch profile email first
        try {
            const resProfile = await fetch('${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile/', {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
                },
            });

            if (!resProfile.ok) throw new Error('Failed to fetch profile');
            const data = await resProfile.json();
            setProfileEmail({ email: data.email });

            // Send contact message
            const resContact = await fetch("${process.env.NEXT_PUBLIC_API_URL}/api/users/contact/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    subject,
                    message,
                    email: data.email, // use fetched email here
                }),
            });

            if (resContact.ok) {
                showToast("Message sent!");
            } else {
                showToast("Failed to send message.", "error");
            }
        } catch (err) {
            console.error(err);
            showToast("An error occurred while sending the message.", "error");
        }
    };

    return (
        <main className="contactUsContainer">
            <ToastContainer toasts={toasts} onDismiss={dismissToast} />
            <h1 className="text-3xl font-semibold text-center mb-8">
                Contact Us
            </h1>

            <div className="contactWrapper">

                {/* LEFT SIDE */}
                <div className="contactInfo">
                    <h2 className="text-xl font-semibold mb-4">Get in touch</h2>

                    <p><span className="font-medium">Email:</span> TripTribeSupport@gmail.com</p>
                    <p><span className="font-medium">Phone:</span> (+1) 825-994-7440</p>
                    <p>
                        <span className="font-medium">LinkedIn:</span>{' '}
                            <a
                                href="https://www.linkedin.com/in/trip-tribe-90a710401/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#00c8b3] hover:underline"
                            >
                                Trip Tribe
                            </a>
                    </p>
                    <p>
                        <span className="font-medium">Instagram:</span>{' '}
                            <a
                                href="https://www.instagram.com/triptribetravel/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#00c8b3] hover:underline"
                            >
                                TripTribeTravel
                            </a>
                    </p>
                    <p>
                        <span className="font-medium">X:</span>{' '}
                            <a
                                href="https://x.com/TripTribe_App"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#00c8b3] hover:underline"
                            >
                                TripTribe_App
                            </a>
                    </p>
                </div>

                {/* RIGHT SIDE */}
                <div className="contactForm">
                    <form className="formBox" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="subject">Subject</label>
                            <input id="subject" type="text" required />
                        </div>

                        <div>
                            <label htmlFor="message">Message</label>
                            <textarea id="message" required />
                        </div>

                        <button type="submit">Send Message</button>
                    </form>
                </div>

            </div>
        </main>
    );
}