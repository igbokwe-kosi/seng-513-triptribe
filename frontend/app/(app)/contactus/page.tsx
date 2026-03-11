/* Contact page */
export const metadata = {
    title: "Contact Us | TripTribe",
};

export default function ContactUsPage() {
    return (
        <main className="contactUsContainer">
            <h1>Contact Us</h1>
            <div className="contactUsText">
                <p>
                    <b>Email</b>   contact@triptribe.ca<br /><br />
                    <b>Phone Number</b>   (+1)-403-608-8747<br /><br />
                    <b>LinkedIn</b>   triptribe.linkedin.com<br /><br />
                    <b>Instagram</b>   triptribe
                </p>
                <div className="webContactForm">
                    <form>
                        <label htmlFor="formSubject">Subject</label>
                        <input id="formSubject" type="text" />
                        <br /><br />
                        <label htmlFor="formText">Comments</label>
                        <textarea id="formText" name="formText"/>
                    </form>
                    <button type="submit">Submit</button>
                </div>
            </div>
        </main>
    )
}
