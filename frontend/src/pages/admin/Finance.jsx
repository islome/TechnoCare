import { useEffect, useState } from "react";
import "../../styles/Finance.css"
import { Link } from "react-router-dom";

const Finance = () => {
  const [financeData, setFinanceData] = useState({ weekly: [], monthly: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFinance = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:4000/api/finance", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Failed to fetch finance data");
        const data = await response.json();
        setFinanceData(data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchFinance();
  }, []);

  return (
    <>
      <Link to="/admin" className="back-link">
        &#8592; Back to Panel
      </Link>
      <div className="admin-page">
        <h2>Finance Incomes</h2>
        {error && <p className="error">{error}</p>}
        <h3>Weekly Incomes</h3>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Total Income</th>
            </tr>
          </thead>
          <tbody>
            {financeData.weekly.map((item, idx) => (
              <tr key={idx}>
                <td>{item.product_name}</td>
                <td>${item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Monthly Incomes</h3>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Total Income</th>
            </tr>
          </thead>
          <tbody>
            {financeData.monthly.map((item, idx) => (
              <tr key={idx}>
                <td>{item.product_name}</td>
                <td>${item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default Finance;
