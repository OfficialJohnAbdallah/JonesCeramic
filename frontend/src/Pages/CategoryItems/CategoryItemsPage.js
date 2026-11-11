import API from "../../apiConfig.js";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import Header from "../../components/Header/Header";
import PageHolder from "../../components/PageHolder/PageHolder";
import SideBar from "../../components/SideBar/Sidebar.js"
import Item from "../../components/Item/ItemComp";
import Reveal from "../../components/Reveal/Reveal";
import Footer from "../../components/Footer/Footer";
import "../Categorie/CategoriePage.css";
import "./CategoryItemsPage.css";

const PAGE_SIZE = 8;


function CategoryItemsPage() {
  const { categoryId } = useParams();

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* Back to the first page whenever a different category is opened on an
     already-mounted route. */
  useEffect(() => {
    setPage(1);
  }, [categoryId]);

  /* Fetch the current page of items whenever the category or page changes. */
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    API.get(`/item/category/${categoryId}/page/${page}/limit/${PAGE_SIZE}`)
      .then((res) => {
        if (cancelled) return;
        setItems(res.data.items || []);
        setTotalPages(res.data.totalPages || 1);
        setTotalItems(res.data.totalItems || 0);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Error fetching category items:", err);
        setError("We could not load the pieces for this category.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoryId, page]);

  const goToPage = (target) => {
    const next = Math.min(Math.max(1, target), totalPages);
    if (next === page) return;
    setPage(next);
    window.scrollTo(0, 0);
  };

  const prevDisabled = loading || page <= 1;
  const nextDisabled = loading || page >= totalPages;

  return (
    <>
      <Header />
      <PageHolder>
        <div className="items-page">
          <SideBar />

          <Reveal className="items-page-head">
            <p className="items-page-eyebrow">Category</p>
            <h1 className="items-page-title">The pieces</h1>
            <p className="items-page-sub">
              {loading
                ? "Loading this category…"
                : `${totalItems} ${totalItems === 1 ? "piece" : "pieces"} in this category`}
            </p>
          </Reveal>

          <div className="items-page-grid">
            {loading && <p className="cat-status">Loading pieces…</p>}
            {error && <p className="cat-status cat-status-error">{error}</p>}
            {!loading && !error && items.length === 0 && (
              <p className="cat-status">No pieces in this category yet.</p>
            )}

            {items.map((piece, index) => (
              <Reveal
                key={piece.id ?? index}
                className="items-page-cell"
                delay={(index % 4) * 90}
              >
                <Item
                  src={piece.logo_url}
                  name={piece.name}
                  desc={piece.description}
                  price={piece.price}
                  index={piece.id}
                />
              </Reveal>
            ))}
          </div>

          {/* Prev / next arrows: re-fetch the adjacent page */}
          {(totalPages > 1 || loading) && (
            <nav className="pager" aria-label="Pagination">
              <button
                type="button"
                className="pager-btn"
                onClick={() => goToPage(page - 1)}
                disabled={prevDisabled}
                aria-label="Previous page"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                <span className="pager-btn-label">Prev</span>
              </button>

              <span className="pager-status" aria-live="polite">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                className="pager-btn"
                onClick={() => goToPage(page + 1)}
                disabled={nextDisabled}
                aria-label="Next page"
              >
                <span className="pager-btn-label">Next</span>
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
            </nav>
          )}
        </div>

        <Footer />
      </PageHolder>
    </>
  );
}

export default CategoryItemsPage;
