
"use client";

import { useEffect, useState } from "react";
import SummaryCards from "./SummaryCards";
import Filters from "./Filters";
import DataTable from "./DataTable";
import ChartsView from "./ChartsView";

export default function Dashboard() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [billingData, setBillingData] = useState([]);
  const [filters, setFilters] = useState({});
  const [view, setView] = useState("table"); 
  // "table" | "chart" | "billing"

  useEffect(() => {
    const fetchData = async () => {
      const query = new URLSearchParams(filters).toString();

      //  Fetch Analytics
      const analyticsRes = await fetch(`/api/analytics?${query}`);
      const analyticsResult = await analyticsRes.json();
      setAnalyticsData(analyticsResult);

      // Fetch Billing
      const billingRes = await fetch(`/api/billing?${query}`);
      const billingResult = await billingRes.json();
      setBillingData(billingResult);
    };

    fetchData();
  }, [filters]);

  if (!analyticsData) return <div className="loading">Loading...</div>;

  return (
    <div className="container">

      {/* PAGE HEADING */}
      <h1 className="dashboard-title">
        Project Management and Billing Dashboard
      </h1>

      {/*  SUMMARY CARDS (Only for Analytics) */}
      {view !== "billing" && (
        <SummaryCards summary={analyticsData.summary} />
      )}

      {/* FILTERS */}
      <Filters setFilters={setFilters} />

      {/*  VIEW TOGGLE */}
      <div className="view-toggle">
        <button onClick={() => setView("table")}>
          Analytics Table
        </button>

        <button onClick={() => setView("chart")}>
          Visualize
        </button>

        <button onClick={() => setView("billing")}>
          Billing
        </button>
      </div>

      {/*  CONDITIONAL VIEWS */}
      {view === "table" && (
        <DataTable data={analyticsData.tableData} />
      )}

      {view === "chart" && (
        <ChartsView data={analyticsData.tableData} />
      )}

      {view === "billing" && (
        <BillingTable data={billingData} />
      )}
    </div>
  );
}


/* ============================= */
/*  BILLING TABLE COMPONENT */
/* ============================= */

function BillingTable({ data }) {
  return (
    <table className="dashboard-table">
      <thead>
        <tr>
          <th>Month</th>
          <th>Client</th>
          <th>Project</th>
          <th>No. of Tasks</th>
          <th>Total Segments</th>
          <th>Completed Segments</th>
          {/* <th>No. of Files</th> */}
          {/* <th>Completed Files</th> */}
        </tr>
      </thead>

      <tbody>
        {data.length === 0 ? (
          <tr>
            <td colSpan="8" style={{ textAlign: "center" }}>
              No Billing Data Found
            </td>
          </tr>
        ) : (
          data.map((row, index) => (
            <tr key={index}>
              <td>{row.month}</td>
              <td>{row.client}</td>
              <td>{row.project}</td>
              <td>{row.totalTasks}</td>
              <td>{row.totalSegments}</td>
              <td>{row.completedSegments}</td>
              {/* <td>{row.totalFiles}</td> */}
              {/* <td>{row.completedFiles}</td> */}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}







