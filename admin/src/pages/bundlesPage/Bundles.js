import { useConfirmation } from "../../components/ConfirmationProvider";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import "./Bundles.css";

export default function Bundles() {
    const { confirm, notify } = useConfirmation();
    const navigate = useNavigate();
    const [bundles, setBundles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        api.get("/bundle/")
            .then((res) => setBundles(res.data || []))
            .catch((err) => {
                setError("Failed to load bundles.");
                console.error(err);
            })
            .finally(() => setLoading(false));
    }, []);

    const handleDeleteBundle = async (bundleId) => {
        if (!(await confirm("Are you sure you want to delete this bundle?", "Delete bundle"))) return;

        try {
            await api.delete(`/bundle/${bundleId}`);
            setBundles((prev) => prev.filter((bun) => bun.id !== bundleId));
        } catch (err) {
            notify("Failed to delete bundle.", "Delete failed");
            console.error(err);
        }
    };

    if (loading) return <div className="page__loader">Loading bundles...</div>;
    if (error) return <div className="page__error">{error}</div>;

    return (
        <div className="page">
            <div className="page__header">
                <div>
                    <h1 className="page__title">Bundles</h1>
                    <p className="page__subtitle">
                        Reference list of bundles.
                    </p>
                </div>
            </div>

            {bundles.length === 0 ? (
                <div className="page__empty">
                    <p className="page__empty-text">No bundles found.</p>
                </div>
            ) : (
                <div className="ref__table-wrap">
                    <table className="ref__table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Logo</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {bundles.map((bun) => (
                                <tr key={bun.id}>
                                    <td className="ref__table-id">
                                        #{bun.id}
                                    </td>

                                    <td className="ref__table-name">
                                        {bun.name || bun.title || "Unnamed"}
                                    </td>

                                    <td>
                                        {bun.logo_url ? (
                                            <img
                                                src={bun.logo_url}
                                                alt=""
                                                className="ref__logo"
                                            />
                                        ) : (
                                            <span className="ref__logo ref__logo--none">
                                                —
                                            </span>
                                        )}
                                    </td>

                                    <td>
                                        <button
                                            className="btn btn--outline btn--sm"
                                            onClick={() => handleDeleteBundle(bun.id)}
                                        >
                                            Delete
                                        </button>
                                        <button
                                            className="btn btn--outline btn--sm"
                                            onClick={() => navigate(`/bundles/edit/${bun.id}`)}
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
