import { useState, useEffect } from "react";
import axios from "axios";
import "./Search.css";

const API = "https://poornimatask3.pythonanywhere.com/api/search/";

export default function Search() {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔥 Filters
  const [category, setCategory] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  // 🔥 Pagination
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  // 🔥 History
  const [history, setHistory] = useState([]);

  // 🌙 Dark Mode
  const [darkMode, setDarkMode] = useState(false);

  // 🌙 Apply dark mode
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  }, [darkMode]);

  // 🕘 Load history
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("history")) || [];
    setHistory(saved);
  }, []);

  // 🔥 Debounce
  useEffect(() => {
    const delay = setTimeout(() => {
      fetchProducts();
    }, 400);

    return () => clearTimeout(delay);
  }, [query, category, min, max, page]);

  // 🔥 API CALL
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${API}?q=${query}&category=${category}&min=${min}&max=${max}&page=${page}`
      );

      if (page === 1) {
        setProducts(res.data.data);
      } else {
        setProducts((prev) => [...prev, ...res.data.data]);
      }

      setHasMore(res.data.has_more);
      setLoading(false);

      // 🕘 Save history
      if (query) {
        let newHistory = [query, ...history.filter((h) => h !== query)].slice(0, 5);
        setHistory(newHistory);
        localStorage.setItem("history", JSON.stringify(newHistory));
      }

    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  // 🎤 Voice Search (FIXED)
const startVoiceSearch = () => {
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.lang = "en-US";

  recognition.onresult = async (event) => {
    const text = event.results[0][0].transcript;

    const cleanText = text.replace(/[^\w\s]/gi, "").trim();

    // ✅ update UI
    setQuery(cleanText);
    setPage(1);

    // ✅ FORCE API CALL immediately
    try {
      setLoading(true);

      const res = await axios.get(
        `${API}?q=${cleanText}&category=${category}&min=${min}&max=${max}&page=1`
      );

      setProducts(res.data.data);
      setHasMore(res.data.has_more);

      setLoading(false);

    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  recognition.start();
};

  // 🔥 Highlight
  const highlight = (text) => {
    if (!query) return text;

    return text.replace(
      new RegExp(`(${query})`, "gi"),
      "<mark>$1</mark>"
    );
  };

  return (
    <div className="container">
      
      {/* 🌙 DARK MODE */}
      <button
        className="toggle"
        onClick={() => setDarkMode(!darkMode)}
      >
        {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
      </button>

      <h2>🔍 Smart Product Search</h2>

      {/* 🎤 Voice */}
      <button onClick={startVoiceSearch}>🎤 Voice Search</button>

      {/* 🕘 History */}
      <div>
        <h4>Recent Searches:</h4>
        {history.map((h, i) => (
          <span
            key={i}
            onClick={() => {
              setQuery(h);
              setPage(1);
            }}
          >
            🔎 {h}
          </span>
        ))}
      </div>

      {/* 🔥 Filters */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <select onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Footwear">Footwear</option>
          <option value="Furniture">Furniture</option>
          <option value="Clothing">Clothing</option>
        </select>

        <input
          type="number"
          placeholder="Min Price"
          onChange={(e) => { setMin(e.target.value); setPage(1); }}
        />

        <input
          type="number"
          placeholder="Max Price"
          onChange={(e) => { setMax(e.target.value); setPage(1); }}
        />
      </div>

      {/* 🔍 Search */}
      <input
        type="text"
        placeholder="Search products..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setPage(1);
        }}
      />

      {/* ⏳ Loader */}
      {loading && <p className="loader">🔄 Searching...</p>}

      {/* ❌ No result */}
      {products.length === 0 && query && !loading && (
        <p className="no-result">No products found</p>
      )}

      {/* 📦 Results */}
      <div className="results">
        {products.map((p) => (
          <div key={p.id} className="card">
            <h3 dangerouslySetInnerHTML={{ __html: highlight(p.name) }} />
            <p dangerouslySetInnerHTML={{ __html: highlight(p.description) }} />
            <p>🏷 <b>Brand:</b> {p.brand}</p>
            <p>📂 <b>Category:</b> {p.category}</p>
            <p>💰 <b>Price:</b> ₹{p.price}</p>
            <p>⭐ <b>Rating:</b> {p.rating}</p>
          </div>
        ))}
      </div>

      {/* 📄 Load More */}
      {hasMore && !loading && (
        <button onClick={() => setPage(page + 1)}>
          Load More
        </button>
      )}
    </div>
  );
}