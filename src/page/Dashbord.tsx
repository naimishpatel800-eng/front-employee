import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import axios from "axios";

interface Report {
  employeeId: number;
  employeeName: string;
  department: string;
  monthYear: string;
  totalWorkingHours: string;
  receivable: number;
}

type SortField =
  | "employeeName"
  | "department"
  | "monthYear"
  | "totalWorkingHours"
  | "receivable";

type SortOrder = "asc" | "desc";

function Dashboard() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const hasFetched = useRef(false);

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);

  const [sortField, setSortField] =
    useState<SortField>("employeeName");
  const [sortOrder, setSortOrder] =
    useState<SortOrder>("asc");

  const [filters, setFilters] = useState({
    employeeName: "",
    department: "",
    monthYear: "",
    totalWorkingHours: "",
    receivable: "",
  });

  const [activeFilter, setActiveFilter] =
    useState<string | null>(null);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const fetchReports = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          "http://localhost:8080/api/accounts/month-report"
        );
        setReports(res.data);
      } catch (err) {
        console.error("Error fetching report:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  // Sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // Filter Change
  const handleFilterChange = (
    field: keyof typeof filters,
    value: string
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
    setPage(0);
  };

  // Apply Filtering
  const filteredReports = reports.filter((r) => {
    return (
      r.employeeName
        .toLowerCase()
        .includes(filters.employeeName.toLowerCase()) &&
      r.department
        .toLowerCase()
        .includes(filters.department.toLowerCase()) &&
      r.monthYear
        .toLowerCase()
        .includes(filters.monthYear.toLowerCase()) &&
      r.totalWorkingHours
        .toLowerCase()
        .includes(filters.totalWorkingHours.toLowerCase()) &&
      r.receivable.toString().includes(filters.receivable)
    );
  });

  const sortedReports = [...filteredReports].sort(
    (a, b) => {
      if (sortField === "employeeName") {
        return sortOrder === "asc"
          ? a.employeeName.localeCompare(
            b.employeeName
          )
          : b.employeeName.localeCompare(
            a.employeeName
          );
      }

      if (sortField === "department") {
        return sortOrder === "asc"
          ? a.department.localeCompare(
            b.department
          )
          : b.department.localeCompare(
            a.department
          );
      }

      if (sortField === "monthYear") {
        return sortOrder === "asc"
          ? a.monthYear.localeCompare(b.monthYear)
          : b.monthYear.localeCompare(a.monthYear);
      }

      if (sortField === "receivable") {
        return sortOrder === "asc"
          ? a.receivable - b.receivable
          : b.receivable - a.receivable;
      }

      if (sortField === "totalWorkingHours") {
        const convertToMinutes = (time: string) => {
          const parts = time.split(" ");
          const hours =
            parseInt(parts[0].replace("h", "")) || 0;
          const minutes =
            parseInt(parts[1]?.replace("m", "")) || 0;
          return hours * 60 + minutes;
        };

        return sortOrder === "asc"
          ? convertToMinutes(
            a.totalWorkingHours
          ) -
          convertToMinutes(
            b.totalWorkingHours
          )
          : convertToMinutes(
            b.totalWorkingHours
          ) -
          convertToMinutes(
            a.totalWorkingHours
          );
      }

      return 0;
    }
  );

  useEffect(() => {
    setPage(0);
  }, [size]);

  const totalPages = Math.ceil(
    sortedReports.length / size
  );

  const currentReports = sortedReports.slice(
    page * size,
    page * size + size
  );

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Dashboard</h1>

      <div style={styles.buttonGroup}>
        <button style={styles.button} onClick={() => navigate("/students")}>
          Manage Employee
        </button>
        <button style={styles.button} onClick={() => navigate("/department")}>
          Manage Departments
        </button>
        <button style={styles.button} onClick={() => navigate("/attendance-list")}>
          Manage Attendance
        </button>
        <button style={styles.button} onClick={() => navigate("/account-list")}>
          Manage Account
        </button>
      </div>

      <hr style={{ margin: "20px 0" }} />

      {loading ? (
        <p style={{ textAlign: "center" }}>Loading...</p>
      ) : (
        <>
          <table
            border={1}
            cellPadding={10}
            width="100%"
            style={{
              borderCollapse: "collapse",
              tableLayout: "fixed",
              boxShadow: "0 0 10px rgba(16, 163, 60, 0.81)",
            }}
          >
            <thead style={{ backgroundColor: "rgba(111, 219, 143, 0.81)" }}>
              <tr>
                {[
                  { label: "Employee Name", field: "employeeName" },
                  { label: "Department", field: "department" },
                  { label: "Month-Year", field: "monthYear" },
                  { label: "Working Hours", field: "totalWorkingHours" },
                  { label: "Receivable", field: "receivable" },
                ].map(({ label, field }) => (
                  <th
                    key={field}
                    style={{ cursor: "pointer", position: "relative" }}
                    onClick={() => handleSort(field as SortField)}
                  >
                    {label}{" "}
                    {sortField === field
                      ? sortOrder === "asc"
                        ? "▲"
                        : "▼"
                      : "🡹🡻"}

                    <span
                      style={{ marginLeft: "50px" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveFilter(
                          activeFilter === field ? null : field
                        );
                      }}
                    >
                      🔍
                    </span>

                    {/* Popup */}
                    {activeFilter === field && (
                      <div
                        style={{
                          position: "absolute",
                          bottom: "60%",
                          marginBottom: "5px",
                          left: "0",
                          backgroundColor: "white",
                          padding: "6px",
                          border: "1px solid #0f0b09",
                          zIndex: 1000,
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={
                            filters[field as keyof typeof filters]
                          }
                          onChange={(e) =>
                            handleFilterChange(
                              field as keyof typeof filters,
                              e.target.value
                            )
                          }
                          placeholder="Please Enter value....."
                        />
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody style={{ backgroundColor: "rgba(128, 180, 156, 0.39)" }}>
              {currentReports.length > 0 ? (
                currentReports.map((r, index) => (
                  <tr key={index} style={{ textAlign: "center" }}>
                    <td>{r.employeeName}</td>
                    <td>{r.department}</td>
                    <td>{r.monthYear}</td>
                    <td>{r.totalWorkingHours}</td>
                    <td>₹ {r.receivable.toFixed(2)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} style={{ padding: "20px" }}>
                    No Report Data Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Pagination stays SAME */}
          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <button
              onClick={() => setPage((prev) => prev - 1)}
              disabled={page === 0}
              style={paginationButtonStyle(page === 0)}
            >
              ⬅ Previous
            </button>

            <span style={{ color: "#1976d2" }}>
              Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
            </span>

            <button
              onClick={() => setPage((prev) => prev + 1)}
              disabled={page >= totalPages - 1}
              style={paginationButtonStyle(page >= totalPages - 1)}
            >
              Next ➡
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <label style={{ fontWeight: "bold" }}>Show:</label>
              <select
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                style={{
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "1px solid #ddd",
                  backgroundColor: "rgba(169, 184, 174, 0.81)",
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
              </select>
              <span>entries</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "40px",
    textAlign: "center" as const,
    fontFamily: "Arial, sans-serif",
  },
  heading: {
    color: "#1976d2",
    marginBottom: "30px",
  },
  buttonGroup: {
    display: "flex",
    justifyContent: "center",
    gap: "20px",
  },
  button: {
    padding: "12px 24px",
    backgroundColor: "rgba(220, 238, 226, 0.81)",
    color: "#1976d2",
    border: "2px solid #1c914998",
    borderRadius: "8px",
    boxShadow: "0 0 10px rgba(16, 163, 60, 0.81)",
    fontWeight: "bold",
    cursor: "pointer",
  },
};

const paginationButtonStyle = (disabled: boolean): React.CSSProperties => ({
  padding: "8px 12px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  backgroundColor: "rgba(169, 184, 174, 0.81)",
  cursor: disabled ? "not-allowed" : "pointer",
});

export default Dashboard;