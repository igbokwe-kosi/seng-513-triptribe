"use client";

import { useRouter } from "next/navigation";
import React from "react";
import styles from "./BackButton.module.css";

type BackButtonProps = {
    to: string;
    label?: string;
};

export default function BackButton({ to, label = "← Back" }: BackButtonProps) {
    const router = useRouter();

    return (
        <button
            onClick={() => router.push(to)}
            className={styles.backButton}
        >
            {label}
        </button>
    );
}