/* Settings page */
export const metadata = {
    title: "Settings | TripTribe",
};

export default function SettingsPage() {
    return (
        <main className="settingsContainer">
            <div className="settings">
                <h1>Settings</h1>
                <p>Your Username:</p>
                <p>Insert Username Here</p>
                <button className="settingButton" type="submit">Change Username</button>
                <button className="settingButton" type="submit">Change Password</button>
                <p>Your Email:</p>
                <p>Insert Email Here</p>
                <button className="settingButton" type="submit">Change Email</button>
            </div>

            <div className="preferences">
                <h1>Preferences</h1>
                <p>Language:</p>
                <p>Insert Language Here</p>
                <button className="settingButton" type="submit">Change Language</button>
                <p>Time Zone:</p>
                <p>Insert Time Zone Here</p>
                <button className="settingButton" type="submit">Change Time Zone</button>
                <button className="settingButton" type="submit">Reset Account</button>
            </div>

            <div className="disclaimer">
                <h1>Usage Disclaimer</h1>
                <p>TripTribe is a planning and organizational tool designed to assist groups in coordinating trips and sharing travel information. All content, including suggested activities, locations, safety tips, and general guidance, is provided for informational purposes only and should not be relied upon as definitive or authoritative. Users are responsible for independently verifying all details, including local laws, regulations, travel restrictions, weather conditions, and health or safety requirements before acting on any information from TripTribe.<br /><br /> 
                TripTribe does not assume responsibility for personal injury, property damage, financial loss, or any other consequences that may arise from participation in activities, travel arrangements, or decisions made based on content provided within the application. Users should exercise their own judgment, follow official guidance, and consult relevant authorities or professional services as needed.<br /><br /> By using TripTribe, users acknowledge that the application does not replace official sources of travel information, emergency services, or legal advice. Users are encouraged to follow best practices for safety, maintain situational awareness, and ensure that all trip participants are informed and consenting. TripTribe, its developers, contributors, and associated parties disclaim all liability to the fullest extent permitted by law.</p>
            </div>
        </main>
    )
}
