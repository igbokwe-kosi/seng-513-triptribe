import styles from './LandingPage.module.css';

export default function LandingPage() {
    return (
        <main className={styles.hero}>
            <div className={styles.logoContainer}>
                <img src="/triptribelogo.png" alt="TripTribe Logo" className={styles.logo} />
            </div>

            <div className={styles.textContainer}>
                <div className={styles.bubble}>
                    <h1>TripTribe</h1>
                    <p>Plan all trip activities, accommodations, and more all in one place together.</p>
                    <a href="/signup" className={styles.ctaButton}>Start Planning Now</a>
                </div>
            </div>
        </main>
    );
}