import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import HomePage from "./Pages/HomePage/HomePage";
import CollectionsPage from "./Pages/Categorie/CategoriePage";
import ItemPage from "./Pages/Item/ItemPage";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/ItemsPage" element={<CollectionsPage />} />
          <Route path="/item/:pieceIndex" element={<ItemPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
