/* Contact page */
export const metadata = {
    title: "Contact Us | TripTribe",
};

export default function ContactUsPage() {
    return (
        <main className="contactUsContainer">
            <h1 className="text-3xl font-semibold text-center mb-8">
                Contact Us
            </h1>

            <div className="contactWrapper">

                {/* LEFT SIDE */}
                <div className="contactInfo">
                    <h2 className="text-xl font-semibold mb-4">Get in touch</h2>

                    <p><span className="font-medium">Email:</span> TripTribeSupport@gmail.com</p>
                    <p><span className="font-medium">Phone:</span> (+1) 403-608-8747</p>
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
                    <form className="formBox">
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