"use client";

type Props = { label: string; iconSrc: string };

export default function TripButton({ label, iconSrc }: Props) {
    return (
        <button
            style={{
                border: "none",
                outline: "none",
                backgroundColor: "#cff3e7",
                color: "black",
                padding: "12px",
                borderRadius: "12px",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                minHeight: "120px", // Make sure all buttons have the same minimum height
                flex: "1", // Let the button take up equal space in the grid
                width: "100%", // Make sure the button is stretched in the grid container
            }}
        >
            <img
                src={iconSrc}
                alt={`${label} icon`}
                style={{
                    width: "32px",
                    height: "32px",
                    objectFit: "contain",
                }}
            />
            <span style={{ fontSize: "14px", textAlign: "center" }}>{label}</span>
        </button>
    );
}