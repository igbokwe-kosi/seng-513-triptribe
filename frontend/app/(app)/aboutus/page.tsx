/* About Us page */
export const metadata = {
    title: "About Us | TripTribe",
};

export default function AboutUsPage() {
    return (
        <main className="aboutUsContainer">
            <h1>About Us</h1>
            <div className="aboutUsText">
                <p>
                    <b>Who We Are</b><br /><br />TripTribe was created by a small group of students who know firsthand how challenging it can be to organize a group trip. We are a mix of developers, designers, and travel enthusiasts, united by a passion for making travel planning simple, fun, and stress-free. Our team brings together skills in web development, user experience design, and data management to create a platform that actually works for people planning real-life adventures.<br /><br />
                    <b>What TripTribe Is</b><br /><br />TripTribe is a web-based service that helps friends and family plan trips together. It combines shared itineraries, democratic activity voting, and quick access to emergency information so that planning is more collaborative and less chaotic. From the first idea to the final trip, TripTribe keeps everyone on the same page while reducing the friction of coordinating schedules, activities, and destinations.<br /><br />
                    <b>Why We Built It</b><br /><br />Travel is more enjoyable when shared, but coordinating everyone’s preferences can quickly become overwhelming. TripTribe exists to remove that friction and let people focus on the experience instead of logistics. By offering a centralized platform with reusable components and dynamic features, we hope to make group trips smoother, safer, and more memorable — whether it’s a weekend hockey tourney, a summer beach getaway, or an international adventure.<br /><br />
                </p>
            </div>
        </main>
    )
}
