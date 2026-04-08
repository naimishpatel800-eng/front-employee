import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

interface Department {
  id: number;
  deptName: string;
}

interface Employee {
  id: number;
  name: string;
  department: Department;
}

interface Account {
  id: number;
  employee: Employee;
  price: number;
  effectiveDate: string;
}

function AccountList() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ Pagination States
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);

  // ✅ Sorting States (ADDED)
  const [sortField, setSortField] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [showModal, setShowModal] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);

  const navigate = useNavigate();
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;

    fetch("http://localhost:8080/api/accounts/getAll")
      .then(res => res.json())
      .then((data: Account[]) => {
        setAccounts(data);
        setLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load accounts");
        setLoading(false);
      });
  }, []);

  // ✅ Reset page when size changes
  useEffect(() => {
    setPage(0);
  }, [size]);

  // ✅ Sorting Function
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const openDeleteModal = (id: number) => {
    setSelectedAccountId(id);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedAccountId(null);
    setShowModal(false);
  };

  const handleDelete = async () => {
    if (!selectedAccountId) return;

    try {
      const response = await fetch(
        `http://localhost:8080/api/accounts/deleteAccount/${selectedAccountId}`,
        { method: "DELETE" }
      );

      if (!response.ok) throw new Error();

      setAccounts(prev => prev.filter(a => a.id !== selectedAccountId));
      toast.success("Account deleted successfully");
      closeModal();
    } catch {
      toast.error("Failed to delete account");
      closeModal();
    }
  };

  // ✅ Sorting Logic
  const sortedAccounts = [...accounts].sort((a: any, b: any) => {
    if (!sortField) return 0;

    let aValue;
    let bValue;

    switch (sortField) {
      case "id":
        aValue = a.id;
        bValue = b.id;
        break;
      case "employee":
        aValue = a.employee.name.toLowerCase();
        bValue = b.employee.name.toLowerCase();
        break;
      case "department":
        aValue = a.employee.department.deptName.toLowerCase();
        bValue = b.employee.department.deptName.toLowerCase();
        break;
      case "price":
        aValue = a.price;
        bValue = b.price;
        break;
      case "effectiveDate":
        aValue = new Date(a.effectiveDate).getTime();
        bValue = new Date(b.effectiveDate).getTime();
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  // ✅ Pagination After Sorting
  const totalPages = Math.ceil(sortedAccounts.length / size);

  const currentAccounts = sortedAccounts.slice(
    page * size,
    page * size + size
  );

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <Link
          to="/"
          style={{
            textDecoration: "none",
            color: "#1976d2",
            fontWeight: "bold"
          }}
        >
          ← Back to Dashboard
        </Link>

        <Link to="/add-account">
          <button
            style={{
              color: "black",
              backgroundColor: "rgba(111, 219, 143, 0.81)",
              border: "none",
              padding: "10px 16px",
              borderRadius: "8px",
              fontWeight: "bold",
              cursor: "pointer"
            }}
          >
            ➕ Add Account
          </button>
        </Link>
        
      </div>
      
           {/* <button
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
          const res = await axios.get("http://localhost:8080/api/accounts/downloadAccount", {
            responseType: "blob",
          });
          const url = window.URL.createObjectURL(new Blob([res.data]));
          const link = document.createElement("a");
          link.href = url;
          link.setAttribute("download", "accountlist.xlsx");
          document.body.appendChild(link);
          link.click();
          link.remove();
        } catch (error) {
          toast.error("Failed to download Excel file");
        }
      }}
    >
      📥 Download Excel
    </button> */}

      

      <h1
        style={{
          textAlign: "center",
          color: "#1976d2",
          marginBottom: "20px",
          backgroundColor: "rgba(220, 238, 226, 0.81)"
        }}
      >
        Account List
      </h1>

      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <label style={{ fontWeight: "bold" }}>Show:</label>
        <select
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
          style={{
            padding: "8px 10px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            backgroundColor: "rgba(169, 184, 174, 0.81)"
          }}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={15}>15</option>
        </select>
        <span>entries</span>
      </div>

      <hr style={{ margin: "15px 0" }} />

      {loading ? (
        <p>Loading accounts...</p>
      ) : (
        <>
          <table
            border={1}
            cellPadding={10}
            width="100%"
            style={{
              borderCollapse: "collapse",
              tableLayout: "fixed",
              marginTop: "15px",
              boxShadow: "0 0 10px rgba(16, 163, 60, 0.81)",
              textAlign: "center"
            }}
          >
            <thead style={{ backgroundColor: "rgba(111,219,143,0.81)" }}>
              <tr>
                <th onClick={() => handleSort("id")} style={{ cursor: "pointer" }}>
                  ID {sortField === "id" ? (sortOrder === "asc" ? "▲" : "▼") : "🡹🡻"}
                </th>

                <th onClick={() => handleSort("employee")} style={{ cursor: "pointer" }}>
                  Employee {sortField === "employee" ? (sortOrder === "asc" ? "▲" : "▼") : "🡹🡻"}
                </th>

                <th onClick={() => handleSort("department")} style={{ cursor: "pointer" }}>
                  Department {sortField === "department" ? (sortOrder === "asc" ? "▲" : "▼") : "🡹🡻"}
                </th>

                <th onClick={() => handleSort("price")} style={{ cursor: "pointer" }}>
                  Price {sortField === "price" ? (sortOrder === "asc" ? "▲" : "▼") : "🡹🡻"}
                </th>

                <th onClick={() => handleSort("effectiveDate")} style={{ cursor: "pointer" }}>
                  Effective Date {sortField === "effectiveDate" ? (sortOrder === "asc" ? "▲" : "▼") : "🡹🡻"}
                </th>

                <th>Action</th>
              </tr>
            </thead>

            <tbody style={{ backgroundColor: "rgba(128, 180, 156, 0.3)" }}>
              {currentAccounts.map(account => (
                <tr key={account.id}>
                  <td>{account.id}</td>
                  <td>{account.employee.name}</td>
                  <td>{account.employee.department.deptName}</td>
                  <td>{account.price}</td>
                  <td>{formatDate(account.effectiveDate)}</td>
                  <td>
                    <button
                      onClick={() => navigate(`/edit-account/${account.id}`)}
                      style={{
                        backgroundColor: "rgba(17,177,70,0.72)",
                        color: "white",
                        border: "none",
                        padding: "6px 12px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        marginRight: "6px"
                      }}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => openDeleteModal(account.id)}
                      style={{
                        backgroundColor: "rgba(226,14,14,0.61)",
                        color: "white",
                        border: "none",
                        padding: "6px 12px",
                        borderRadius: "8px",
                        cursor: "pointer"
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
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

            <span style={{color:"#1976d2"}}  >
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
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ background: "white", padding: "20px", borderRadius: "8px", width: "300px", textAlign: "center" }}>
            <p>Are you sure you want to delete this account?</p>
            <button onClick={handleDelete}>Yes</button>
            <button onClick={closeModal}>Cancel</button>
          </div>
        </div>
      )}
    
    </div>
   
  );
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

export default AccountList;