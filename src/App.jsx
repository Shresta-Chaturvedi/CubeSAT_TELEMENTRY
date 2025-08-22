import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import './App.css';

// ⚠️ Put your actual Supabase project URL and anon key here:
const SUPABASE_URL = "https://YOUR_SUPABASE_URL";
const SUPABASE_KEY = "YOUR_SUPABASE_ANON_KEY";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch initial data
  async function fetchData() {
    setLoading(true);
    const { data, error } = await supabase
      .from("sensordata")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
      return;
    }

    setData(data);
    setLoading(false);
  }

  useEffect(() => {
    fetchData();

    // Subscribe to real-time changes in sensordata table
    const channel = supabase
      .channel("realtime:sensordata")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "sensordata" },
        (payload) => {
          // Add new data to the top of the list, limit to 20 items
          setData((prev) => [payload.new, ...prev].slice(0, 20));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">🚀 ESP32 Sensor Dashboard</h1>

      {loading ? (
        <p className="loading">Loading data...</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Entry #</th>
              <th>🌡️ Temp (°C)</th>
              <th>💧 Humidity (%)</th>
              <th>📍 Latitude</th>
              <th>📍 Longitude</th>
              <th>📏 Distance (cm)</th>
              <th>🔑 RFID</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                <td>{row.temperature}</td>
                <td>{row.humidity}</td>
                <td>{row.latitude}</td>
                <td>{row.longitude}</td>
                <td>{row.distance}</td>
                <td>{row.rfid}</td>
                <td>{new Date(row.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="refresh-container">
        <button className="refresh-button" onClick={fetchData}>🔄 Refresh</button>
      </div>
    </div>
  );
}
