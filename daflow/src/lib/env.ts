/** localhost callback/webhook URLs: allowed in development, or explicitly for local e2e runs against a production build. */
export const allowLocalUrls = () => process.env.NODE_ENV !== "production" || process.env.ALLOW_LOCALHOST_URLS === "true";
