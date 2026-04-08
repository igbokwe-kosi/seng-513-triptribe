"use client";
import React from "react";
import styles from "./LoadingPage.module.css";

export default function LoadingPage() {
    return (
        <div className={styles.container}>
            <h1>TripTribe</h1>
            <div className={styles.spinner}></div>
        </div>
    );
}