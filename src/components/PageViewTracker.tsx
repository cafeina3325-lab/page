"use client";

import { useEffect } from "react";

export default function PageViewTracker() {
    useEffect(() => {
        fetch("/api/pageviews", { method: "POST" }).catch(() => { });
    }, []);

    return null;
}
