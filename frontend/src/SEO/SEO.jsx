import React from "react";
import { Helmet } from "react-helmet-async";
import SEOConfig from "./SEOConfig";

function SEO({
    title,
    description,
    url,
    image,
    lang,
    type = "website",
    noIndex = false
}) {
    const finalTitle = title || SEOConfig.defaultTitle;

    const finalDescription =
        description || SEOConfig.defaultDescription;

    const finalLanguage =
        lang || SEOConfig.defaultLanguage;

 const finalImage = new URL(
  image || SEOConfig.defaultImage,
  SEOConfig.siteUrl
).href;

    // Convert relative URLs into absolute URLs
    const canonicalUrl = url
        ? new URL(url, SEOConfig.siteUrl).href
        : SEOConfig.siteUrl;

    return (
        <Helmet>
            {/* General SEO */}
            <html lang={finalLanguage} />

            <title>{finalTitle}</title>

            <meta
                name="description"
                content={finalDescription}
            />

            <meta
                name="author"
                content={SEOConfig.author}
            />

            <meta
                name="robots"
                content={
                    noIndex
                        ? "noindex, nofollow"
                        : "index, follow"
                }
            />

            <link
                rel="canonical"
                href={canonicalUrl}
            />

            {/* Open Graph */}
            <meta property="og:site_name" content={SEOConfig.siteName} />
            <meta property="og:type" content={type} />
            <meta property="og:title" content={finalTitle} />
            <meta property="og:description" content={finalDescription} />
            <meta property="og:url" content={canonicalUrl} />
            <meta property="og:image" content={finalImage} />

            {/* Twitter */}
            <meta
                name="twitter:card"
                content={SEOConfig.twitterCard}
            />

            <meta
                name="twitter:title"
                content={finalTitle}
            />

            <meta
                name="twitter:description"
                content={finalDescription}
            />

            <meta
                name="twitter:image"
                content={finalImage}
            />

        </Helmet>
    );
}

export default SEO;
