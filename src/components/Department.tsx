import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

interface Department {
  id: number;
  deptName: string;
}

function Department() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);

  const [sortColumn, setSortColumn] = useState<keyof Department | "">("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);

  const navigate = useNavigate();
  const hasFetched = useRef(false); 

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/students/department");
      setDepartments(res.data);
    } catch (error) {
      toast.error("Failed to load departments");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchDepartments();
    }
  }, []);

  useEffect(() => {
    setPage(0);
  }, [search, size]);

  const confirmDelete = (id: number) => {
    setDeleteId(id);
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await axios.delete(
        `http://localhost:8080/students/deleteDepartment/${deleteId}`
      );
      toast.success("Department deleted successfully ✅");
      fetchDepartments();
    } catch (err: any) {
      toast.error(
        err.response?.data?.message ||
          "Cannot delete department. It may be linked to students."
      );
    }
    setShowModal(false);
    setDeleteId(null);
  };

  const cancelDelete = () => {
    setShowModal(false);
    setDeleteId(null);
  };

  const handleSort = (column: keyof Department) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const filteredDepartments = departments.filter((dept) =>
    Object.values(dept)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const sortedDepartments = [...filteredDepartments].sort((a, b) => {
    if (!sortColumn) return 0;

    const valueA = a[sortColumn];
    const valueB = b[sortColumn];

    if (typeof valueA === "string" && typeof valueB === "string") {
      return sortDirection === "asc"
        ? valueA.localeCompare(valueB)
        : valueB.localeCompare(valueA);
    }

    if (typeof valueA === "number" && typeof valueB === "number") {
      return sortDirection === "asc"
        ? valueA - valueB
        : valueB - valueA;
    }

    return 0;
  });

  const totalPages = Math.ceil(sortedDepartments.length / size);

  const currentDepartments = sortedDepartments.slice(
    page * size,
    page * size + size
  );

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link to="/" style={{ textDecoration: "none", color: "#1976d2", fontWeight: "bold" }}>
          ← Back to Dashboard
        </Link>

        <Link to="/department/add">
          <button
            style={{
              color: "black",
               backgroundColor: " rgba(111, 219, 143, 0.81)",
              border: "none",
              padding: "10px 16px",
              borderRadius: "8px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            ➕ Add Department
          </button>
          
        </Link>
        
      </div>
    <button
      style={{
        color: "black",
        backgroundColor: "rgba(111, 219, 143, 0.81)",
        border: "none",
        padding: "10px 16px",
        borderRadius: "8px",
        fontWeight: "bold",
        cursor: "pointer",
        fontSize: "14px",
      }}
      onClick={async () => {
        try {
          const res = await axios.get("http://localhost:8080/students/downloadDepartment", {
            responseType: "blob",
          });
          const url = window.URL.createObjectURL(new Blob([res.data]));
          const link = document.createElement("a");
          link.href = url;
          link.setAttribute("download", "departmentList.xlsx");
          document.body.appendChild(link);
          link.click();
          link.remove();
        } catch (error) {
          toast.error("Failed to download Excel file");
        }
      }}
    >
      📥 Download Excel
    </button>

      <h1
        style={{
          textAlign: "center",
          color: "#1976d2",
          marginBottom: "20px",
          backgroundColor:"rgba(220, 238, 226, 0.81)",  
        }}
      >
        Department List
      </h1>

      <div style={{ display: "flex", justifyContent: "space-between", gap: "20px", marginBottom: "15px" }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search entire table..."
          style={{
            padding: "10px 12px",
            width: "300px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            outline: "none",
            backgroundColor:"rgba(169, 184, 174, 0.81) "
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <label style={{ fontWeight: "bold" }}>Show:</label>
          <select
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            style={{
              padding: "8px 10px",
              borderRadius: "8px",
              border: "1px solid #ddd",
              outline: "none",
               backgroundColor:"rgba(169, 184, 174, 0.81) "
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
          </select>
          <span>entries</span>
        </div>
      </div>

      <hr style={{ margin: "15px 0" }} />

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
              marginTop: "15px",
               tableLayout: "fixed",
              boxShadow: "0 0 10px rgba(16, 163, 60, 0.81)",
            }}
          >
            <thead style={{ backgroundColor: " rgba(111, 219, 143, 0.81)" }}>
              <tr>
                <th
                  style={{ cursor: "pointer", padding: "12px 10px" }}
                  onClick={() => handleSort("id")}
                >
                  ID{" "}
                  {sortColumn === "id"
                    ? sortDirection === "asc"
                      ? "▲"
                      : "▼"
                    : "🡹🡻"}
                </th>

                <th
                  style={{ cursor: "pointer", padding: "12px 10px" }}
                  onClick={() => handleSort("deptName")}
                >
                  Department Name{" "}
                  {sortColumn === "deptName"
                    ? sortDirection === "asc"
                      ? "▲"
                      : "▼"
                    : "🡹🡻"}
                </th>

                <th style={{ padding: "12px 10px" }}>Action</th>
              </tr>
            </thead>

            <tbody style={{backgroundColor:"rgba(128, 180, 156, 0.39)"}}>
              {currentDepartments.length > 0 ? (
                currentDepartments.map((dept) => (
                  <tr key={dept.id} style={{ textAlign: "center" }}>
                    <td style={{ padding: "12px 10px" }}>{dept.id}</td>
                    <td style={{ padding: "12px 10px" }}>{dept.deptName}</td>
                    <td style={{ padding: "12px 10px" }}>
                      <button
                        onClick={() =>
                          navigate(`/updateDepartment/edit/${dept.id}`)
                        }
                        style={{
                          backgroundColor: "rgba(17, 177, 70, 0.72)",
                          color: "white",
                          border: "none",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontSize: "14px",
                          marginRight: "8px",
                        }}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => confirmDelete(dept.id)}
                        style={{
                          backgroundColor: "rgba(226, 14, 14, 0.61)",
                          color: "white",
                          border: "none",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontSize: "14px",
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} style={{ textAlign: "center", padding: "20px" }}>
                    No Departments Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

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
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #ddd",
                backgroundColor:"rgba(169, 184, 174, 0.81)",
                cursor: page === 0 ? "not-allowed" : "pointer",
              }}
            >
              ⬅ Previous
            </button>

            <span style={{color: "#1976d2"}}  >
              Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
            </span>

            <button
              onClick={() => setPage((prev) => prev + 1)}
              disabled={page >= totalPages - 1}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                backgroundColor:"rgba(169, 184, 174, 0.81)",

                border: "1px solid #ddd",
                cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
              }}
            >
              Next ➡
            </button>
          </div>
        </>
      )}

      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              padding: "25px 30px",
              borderRadius: "12px",
              textAlign: "center",
              minWidth: "320px",
              boxShadow: "0 0 15px rgba(0,0,0,0.2)",
            }}
          >
            <p style={{ fontSize: "16px", fontWeight: "bold" }}>
              Are you sure want to delete this department?
            </p>

            <div style={{ marginTop: "20px" }}>
              <button
                onClick={handleDelete}
                style={{
                  backgroundColor: "rgba(226, 14, 14, 0.61)",
                  color: "white",
                  border: "none",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  marginRight: "12px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                YES
              </button>

              <button
                onClick={cancelDelete}
                style={{
                  backgroundColor: "#ddd",
                  border: "none",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                NO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Department;
