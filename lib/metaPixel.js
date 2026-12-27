export const trackMetaEvent = (eventName, parameters = {}) => {
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
        window.fbq("track", eventName, parameters);
    }
};