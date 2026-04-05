import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [rawInput, setRawInput] = useState("");
  const [drawTitle, setDrawTitle] = useState("");
  const [results, setResults] = useState(null);
  const [availableDraws, setAvailableDraws] = useState([]);

  // Fetch the list of draws on load so we can delete them if needed
  const fetchDrawList = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/draw-list');
      setAvailableDraws(response.data);
    } catch (err) {
      console.error("Error fetching draws:", err);
    }
  };

  useEffect(() => {
    fetchDrawList();
  }, []);

  const handleCheck = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/check-wins');
      setResults(response.data);
    } catch (err) {
      console.error("Error checking wins:", err);
    }
  };

  const handleAddWinners = async () => {
    if (!drawTitle || !rawInput) return alert("Enter a Draw Title (e.g. Jan 2026) and paste numbers.");

    try {
      const response = await axios.post('http://localhost:3000/api/winners', {
        title: drawTitle,
        rawText: rawInput
      });
      alert(response.data);
      setRawInput(""); 
      setDrawTitle("");
      fetchDrawList(); 
    } catch (err) {
      console.error("Error adding winners:", err);
    }
  };

  const handleAddMyBonds = async () => {
    if (!rawInput) return alert("Paste your bond numbers first.");

    try {
      const response = await axios.post('http://localhost:3000/api/my-bonds', {
        rawText: rawInput
      });
      alert(response.data);
      setRawInput("");
    } catch (err) {
      console.error("Error syncing bonds:", err);
    }
  };

  const handleDeleteDraw = async (title) => {
    if (!window.confirm(`Delete ${title}?`)) return;

    try {
      await axios.delete(`http://localhost:3000/api/winners/${title}`);
      alert("Deleted successfully");
      fetchDrawList(); 
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="p-8 bg-zinc-900 text-zinc-100 min-h-screen font-mono">
      <h1 className="text-xl mb-6 border-b border-zinc-700 pb-2">Bond Checker v1.0</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Side */}
        <div className="space-y-4">
          <input 
            type="text"
            placeholder="Draw Title (e.g. 114th Draw)"
            className="w-full bg-zinc-800 border border-zinc-700 p-2 rounded focus:outline-none focus:border-blue-500"
            value={drawTitle}
            onChange={(e) => setDrawTitle(e.target.value)}
          />
          <textarea
            className="w-full h-60 bg-zinc-800 border border-zinc-700 p-2 rounded focus:outline-none focus:border-blue-500"
            placeholder="Paste raw numbers here (spaces or commas)..."
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddWinners}
              className="flex-1 bg-zinc-700 px-4 py-2 hover:bg-zinc-600 border border-zinc-600">Add Results</button>
            <button
              onClick={handleAddMyBonds}
              className="flex-1 bg-zinc-700 px-4 py-2 hover:bg-zinc-600 border border-zinc-600">Add My Bonds</button>
          </div>
        </div>

        {/* Action/Output Side */}
        <div className="bg-zinc-800 p-4 border border-zinc-700 rounded flex flex-col">
          <button
            onClick={handleCheck}
            className="w-full bg-blue-600 py-3 mb-4 hover:bg-blue-500 font-bold uppercase tracking-wider"
          >
            Run Comparison
          </button>

          <div className="flex-1 overflow-y-auto">
            <h3 className="text-zinc-400 mb-2 underline text-sm">Output Log:</h3>
            {results && (
              <div className="mt-2 p-4 bg-zinc-900 border border-zinc-700 rounded">
                <p className="text-zinc-500 text-xs mb-2">Bonds in Database: {results.total_bonds_checked}</p>

                {results.wins.length > 0 ? (
                  results.wins.map((win, index) => (
                    <div key={index} className="text-green-400 font-bold mt-2 border-l-2 border-green-500 pl-2">
                      MATCH in {win.draw}: {win.matchingNumbers.join(", ")}
                    </div>
                  ))
                ) : (
                  <p className="text-red-400 mt-2">Checked all draws. No matches.</p>
                )}
              </div>
            )}
          </div>

          {/* Delete Section */}
          <div className="mt-10 pt-4 border-t border-zinc-700">
             <p className="text-xs text-zinc-500 mb-2 italic text-center">Manage History</p>
             <div className="flex flex-wrap gap-2 justify-center">
               {availableDraws.map(title => (
                 <button 
                  key={title}
                  onClick={() => handleDeleteDraw(title)}
                  className="text-[10px] bg-red-900/20 text-red-400 border border-red-900/50 px-2 py-1 hover:bg-red-900/40"
                 >
                   Delete {title}
                 </button>
               ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;