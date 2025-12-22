import React, { useEffect, useState, useMemo, useCallback } from "react";
import countries from "../data/countries";
import currencySymbols from "../data/currencySymbols"; // Added import

function CurrencyConverter() {
  const [amount, setAmount] = useState("");
  const [fromCurrency, setFromCurrency] = useState("INR");
  const [toCurrency, setToCurrency] = useState("USD");
  const [result, setResult] = useState("");
  const [rates, setRates] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch live rates (base USD)
  useEffect(() => {
    fetch("https://api.exchangerate-api.com/v4/latest/USD")
      .then((res) => res.json())
      .then((data) => {
        setRates(data.rates);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load exchange rates");
        setLoading(false);
      });
  }, []);

  // Conversion function
  const convert = useCallback(
    (value, from, to) => {
      setAmount(value);
      if (rates[from] && rates[to]) {
        const usdValue = value / rates[from]; // Convert to USD
        const converted = usdValue * rates[to]; // Convert to target currency
        setResult(converted.toFixed(2));
      }
    },
    [rates]
  );

  // Swap from ↔ to
  const handleSwap = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
    convert(amount, toCurrency, temp);
  };

  // Filter countries for search
  const filteredCountries = useMemo(
    () =>
      countries.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase())
      ),
    [search]
  );

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-lg">
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">
          Multi-Currency Converter
        </h2>

        {loading && (
          <p className="text-center text-gray-500 text-lg">Loading rates...</p>
        )}
        {error && <p className="text-center text-red-500">{error}</p>}

        {!loading && !error && (
          <>
            {/* Search */}
            <input
              type="text"
              placeholder="Search country"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border-2 border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            {/* From Currency */}
            <select
              value={fromCurrency}
              onChange={(e) => {
                setFromCurrency(e.target.value);
                convert(amount, e.target.value, toCurrency);
              }}
              className="w-full border-2 border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              {filteredCountries.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name} ({item.code})
                </option>
              ))}
            </select>

            {/* Swap Button */}
            <div className="flex justify-center mb-4">
              <button
                onClick={handleSwap}
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-6 py-2 rounded-full transition duration-200"
              >
                ⇄ Swap
              </button>
            </div>

            {/* To Currency */}
            <select
              value={toCurrency}
              onChange={(e) => {
                setToCurrency(e.target.value);
                convert(amount, fromCurrency, e.target.value);
              }}
              className="w-full border-2 border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              {filteredCountries.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name} ({item.code})
                </option>
              ))}
            </select>

            {/* Amount */}
            <input
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) =>
                convert(e.target.value, fromCurrency, toCurrency)
              }
              className="w-full border-2 border-gray-300 p-3 rounded-lg mb-6 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            {/* Result with Currency Symbol */}
            <div className="bg-green-50 p-4 rounded-xl text-center shadow-inner">
              <p className="text-gray-600 mb-2">Converted Amount</p>
              <h3 className="text-3xl font-bold text-green-600">
                {currencySymbols[toCurrency]} {result}
              </h3>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CurrencyConverter;
