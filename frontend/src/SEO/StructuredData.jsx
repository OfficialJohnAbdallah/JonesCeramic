import React from "react";
import { Helmet } from "react-helmet-async";

function StructuredData({ data }) {

    if (!data) return null;

    const schemas = Array.isArray(data) ? data : [data];

    return (
        <Helmet>
            {schemas.map((schema, index) => (
                <script
                    key={index}
                    type="application/ld+json"
                >
                    {JSON.stringify(schema).replace(/</g, "\\u003c")}
                </script>
            ))}
        </Helmet>
    );
}

export default StructuredData;

