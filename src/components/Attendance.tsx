import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

interface Department {
  id: number;
  deptName: string;
}

interface Employee {
  id: number;
  name: string;
  age: number;
  department: Department;
}

interface Attendance {
  id: number;
  employee: Employee;
  date: string; 
  time: string;
  inOut: "IN" | "OUT";
}

interface WorkingHour {
  id: number;
  employee: Employee;
  date: string;
  inTime: string;
  outTime: string;
  hoursWorked: number;
}

function AttendanceList() {
  const [attendanceList, setAttendanceList] = useState<Attendance[]>([]);
  const [workingHours, setWorkingHours] = useState<WorkingHour[]>([]);
  const [loading, setLoading] = useState(true);
  const hasFetched = useRef(false);

  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [sortColumn, setSortColumn] = useState<"student" | "department" | "date" | "hoursWorked" | "">("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    fetch("http://localhost:8080/attendance/all")
      .then((res) => res.json())
      .then((data: Attendance[]) => {
        setAttendanceList(data);
        calculateWorkingHours(data);
        setLoading(false);
      })
      .catch(() => {
        alert("Failed to load attendance");
        setLoading(false);
      });
  }, []);

  const calculateWorkingHours = (data: Attendance[]) => {
    const grouped: { [key: string]: Attendance[] } = {};
    data.forEach((att) => {
      const key = `${att.employee.id}_${att.date}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(att);
    });

    const result: WorkingHour[] = [];
    Object.values(grouped).forEach((attList) => {
      attList.sort((a, b) => a.time.localeCompare(b.time));
      let i = 0;
      while (i < attList.length) {
        const inEntry = attList[i].inOut === "IN" ? attList[i] : null;
        let outEntry: Attendance | null = null;
        for (let j = i + 1; j < attList.length; j++) {
          if (attList[j].inOut === "OUT") {
            outEntry = attList[j];
            i = j;
            break;
          }
        }
        if (inEntry && outEntry) {
          const inTime = new Date(`${inEntry.date}T${inEntry.time}`);
          const outTime = new Date(`${outEntry.date}T${outEntry.time}`);
          const hoursWorked = (outTime.getTime() - inTime.getTime()) / 1000 / 3600;
          result.push({
            id: outEntry.id,
            employee: inEntry.employee,
            date: inEntry.date,
            inTime: inEntry.time,
            outTime: outEntry.time,
            hoursWorked: parseFloat(hoursWorked.toFixed(2)),
          });
        }
        i++;
      }
    });
    setWorkingHours(result);
  };

  const confirmDelete = (id: number) => {
    setDeleteId(id);
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      const response = await fetch(`http://localhost:8080/attendance/delete/${deleteId}`, { method: "DELETE" });
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        alert(error?.message || "Failed to delete attendance");
        return;
      }
      setWorkingHours((prev) => prev.filter((wh) => wh.id !== deleteId));
      setShowModal(false);
      setDeleteId(null);
    } catch {
      alert("Server error while deleting");
    }
  };

  const handleSort = (column: "student" | "department" | "date" | "hoursWorked") => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const filteredData = workingHours.filter((wh) => {
    const dateFormatted = formatDate(wh.date);
    return `${wh.employee.name} ${wh.employee.department.deptName} ${dateFormatted}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortColumn) return 0;

    let valA: string | number = "";
    let valB: string | number = "";

    switch (sortColumn) {
      case "student":
        valA = a.employee.name.toLowerCase();
        valB = b.employee.name.toLowerCase(); 
        break;
      case "department":
        valA = a.employee.department.deptName.toLowerCase();
        valB = b.employee.department.deptName.toLowerCase();
        break;
      case "date":
        valA = a.date;
        valB = b.date;
        break;
      case "hoursWorked":
        valA = a.hoursWorked;
        valB = b.hoursWorked;
        break;
    }

    if (typeof valA === "string") return sortDirection === "asc" ? valA.localeCompare(valB as string) : (valB as string).localeCompare(valA);
    if (typeof valA === "number") return sortDirection === "asc" ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    return 0;
  });

  const totalPages = Math.ceil(sortedData.length / size);
  const currentPageData = sortedData.slice(page * size, page * size + size);

  const getSortIcon = (column: "student" | "department" | "date" | "hoursWorked") => {
    return sortColumn === column
      ? sortDirection === "asc"
        ? "▲"
        : "▼"
      : "🡹🡻";
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
        <Link to="/" style={{ textDecoration: "none", color: "#1976d2", fontWeight: "bold" }}>← Back to Dashboard</Link>
        <Link to="/add-attendance">
          <button style={{ color: "black", backgroundColor: "rgba(111, 219, 143, 0.81)", border: "none", padding: "10px 16px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}>Add Attendance</button>
          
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
          const res = await axios.get("http://localhost:8080/attendance/downloadAttendance", {
            responseType: "blob",
          });
          const url = window.URL.createObjectURL(new Blob([res.data]));
          const link = document.createElement("a");
          link.href = url;
          link.setAttribute("download", "attendanceList.xlsx");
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

      <h1 style={{ textAlign: "center", color: "#1976d2", marginBottom: "20px", backgroundColor: "rgba(220, 238, 226, 0.81)" }}>Attendance List</h1>

      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
        <input
          type="text"
          placeholder="Search by name, department, or date..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          style={{
            padding: "10px 12px",
            width: "300px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            outline: "none",
            backgroundColor: "rgba(169, 184, 174, 0.81)"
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
              backgroundColor: "rgba(169, 184, 174, 0.81)"
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
          </select>
          <span>entries</span>
        </div>
      </div>

      {loading ? <p>Loading attendance...</p> : currentPageData.length === 0 ? <p>No attendance found</p> : (
        <table border={1} cellPadding={10} width="100%" style={{ borderCollapse: "collapse", tableLayout: "fixed", marginTop: "15px", boxShadow: "0 0 10px rgba(16, 163, 60, 0.81)", textAlign: "center" }}>
          <thead style={{ backgroundColor: "rgba(111,219,143,0.81)" }}>
            <tr>
              <th style={{ cursor: "pointer" }} onClick={() => handleSort("student")}>Name {getSortIcon("student")}</th>
              <th style={{ cursor: "pointer" }} onClick={() => handleSort("department")}>Department {getSortIcon("department")}</th>
              <th style={{ cursor: "pointer" }} onClick={() => handleSort("date")}>Date {getSortIcon("date")}</th>
              <th>In Time</th>
              <th>Out Time</th>
              <th style={{ cursor: "pointer" }} onClick={() => handleSort("hoursWorked")}>Working Hours {getSortIcon("hoursWorked")}</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody style={{ backgroundColor: "rgba(128, 180, 156, 0.3)" }}>
            {currentPageData.map((wh) => (
              <tr key={wh.id}>
                <td>{wh.employee.name}</td>
                <td>{wh.employee.department.deptName}</td>
                <td>{formatDate(wh.date)}</td>
                <td>{formatTime12(wh.inTime)}</td>
                <td>{formatTime12(wh.outTime)}</td>
                <td>{formatHours(wh.hoursWorked)}</td>
                <td>
                  <button onClick={() => confirmDelete(wh.id)} style={{ backgroundColor: "rgba(226,14,14,0.61)", color: "white", border: "none", padding: "8px 12px", borderRadius: "8px", cursor: "pointer" }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      
      <div style={{ marginTop: "20px", display: "flex", justifyContent: "center", alignItems: "center", gap: "12px" }}>
        <button
          onClick={() => setPage((prev) => prev - 1)}
          disabled={page === 0}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            backgroundColor: "rgba(169, 184, 174, 0.81)",
            cursor: page === 0 ? "not-allowed" : "pointer",
          }}
        >
          ⬅ Previous
        </button>

        <span style={{ color: "#1976d2" }}>
          Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
        </span>

        <button
          onClick={() => setPage((prev) => prev + 1)}
          disabled={page >= totalPages - 1}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            backgroundColor: "rgba(169, 184, 174, 0.81)",
            border: "1px solid #ddd",
            cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
          }}
        >
          Next ➡
        </button>
      </div>

      {showModal && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ backgroundColor: "white", padding: "25px 30px", borderRadius: "12px", textAlign: "center", minWidth: "320px" }}>
            <p style={{ fontWeight: "bold" }}>Are you sure want to delete this attendance?</p>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button onClick={handleDelete} style={{ backgroundColor: "rgba(226,14,14,0.61)", color: "white", border: "none", padding: "10px 16px", borderRadius: "8px", cursor: "pointer" }}>YES</button>
              <button onClick={() => { setShowModal(false); setDeleteId(null); }} style={{ backgroundColor: "#ddd", border: "none", padding: "10px 16px", borderRadius: "8px", cursor: "pointer" }}>NO</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const formatHours = (decimalHours: number) => {
  const totalMinutes = Math.round(decimalHours * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const formatTime12 = (timeStr: string) => {
  const [hours, minutes, seconds] = timeStr.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, seconds || 0);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true });
};

export default AttendanceList;
