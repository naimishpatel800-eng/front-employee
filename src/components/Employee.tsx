import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { sliderClasses } from "@mui/material";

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

const BASE_URL = "http://localhost:8080/students";

function StudentList() {  
  const [students, setStudents] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);

  const navigate = useNavigate();
  const hasFetched = useRef(false); 

  // --- fetch students with server-side pagination ---
  // const fetchStudents = async () => {
  //   setLoading(true);
  //   try {
  //     const res = await axios.get(BASE_URL, {
  //       params: {
  //         page,
  //         size,
  //       },
  //     });
  //     setStudents(res.data.content); // Spring Page<Employee>
  //     setTotalPages(res.data.totalPages);
  //   } catch (error) {
  //     toast.error("Failed to load Employee");
  //   }
  //   setLoading(false);
  // };

  // // useEffect(() => {
  // //   if (!hasFetched.current) {
  // //     hasFetched.current = true;
  // //     fetchStudents();
  // //   }
  // // }, []);

  // useEffect(() => {
  //   fetchStudents();
  // }, [page, size]);

const fetchStudents = async (signal?: AbortSignal) => {
  setLoading(true);
  try {
    const res = await axios.get(BASE_URL, {
      params: { page, size },
      signal, // optional
    });
    setStudents(res.data.content);
    setTotalPages(res.data.totalPages);
  } catch (error: any) {
    if (error.name !== "CanceledError") {
      toast.error("Failed to load Employee");
    }
  }
  setLoading(false);
};

useEffect(() => {
  const controller = new AbortController();

  fetchStudents(controller.signal);

  return () => {
    controller.abort();
  };
}, [page, size]);

  const confirmDelete = (id: number) => {
    setDeleteId(id);
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await axios.delete(`${BASE_URL}/delete/${deleteId}`);
      toast.success("Employee deleted successfully");
      fetchStudents();
    } catch (err) {
      toast.error("Failed to delete Employee");
    }
    setShowModal(false);
    setDeleteId(null);
  };

  const cancelDelete = () => {
    setShowModal(false);
    setDeleteId(null);
  };

  // --- server-side pagination: just use backend content ---
  const currentStudents = students;

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link to="/" style={{ textDecoration: "none", color: "#1976d2", fontWeight: "bold" }}>
          ← Back to Dashboard
        </Link>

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
          onClick={() => navigate("/add")}
        >
          ➕ Add Employee
        </button>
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
          marginTop: 10,
        }}
        onClick={async () => {
          try {
            const res = await axios.get(`${BASE_URL}/downloadEmployee`, { responseType: "blob" });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "employeesList.xlsx");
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

      <h1 style={{ backgroundColor: "rgba(220, 238, 226, 0.81)", textAlign: "center", color: "#1976d2", margin: "20px 0" }}>
        Employee List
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
            backgroundColor: "rgba(169, 184, 174, 0.81)",
            outline: "none",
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

      <hr style={{ margin: "15px 0" }} />

      {loading ? (
        <p style={{ textAlign: "center" }}>Loading...</p>
      ) : (
        <>
          <table
            border={1}
            cellPadding={10}
            style={{
              width: "100%",
              tableLayout: "fixed",
              marginTop: "15px",
              borderCollapse: "collapse",
              fontFamily: "Arial, sans-serif",
              boxShadow: "0 0 10px rgba(16, 163, 60, 0.81)",
            }}
          >
            <thead style={{ backgroundColor: "rgba(111, 219, 143, 0.81)" }}>
              <tr>
                <th style={{ padding: "12px 10px" }}>Name</th>
                <th style={{ padding: "12px 10px" }}>Age</th>
                <th style={{ padding: "12px 10px" }}>Department</th>
                <th style={{ padding: "12px 10px" }}>Action</th>
              </tr>
            </thead>

            <tbody style={{ backgroundColor: "rgba(95, 172, 114, 0.14)" }}>
              {currentStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: "20px" }}>
                    No Employees found
                  </td>
                </tr>
              ) : (
                currentStudents.map((stu) => (
                  <tr key={stu.id} style={{ textAlign: "center" }}>
                    <td style={{ padding: "12px 10px" }}>{stu.name}</td>
                    <td style={{ padding: "12px 10px" }}>{stu.age}</td>
                    <td style={{ padding: "12px 10px" }}>{stu.department?.deptName}</td>
                    <td style={{ padding: "12px 10px" }}>
                      <button
                        onClick={() => navigate(`/edit/${stu.id}`)}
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
                        onClick={() => confirmDelete(stu.id)}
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
                border: "1px solid #ddd",
                backgroundColor: "rgba(169, 184, 174, 0.81)",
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
            zIndex: 1000,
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
              Are you sure want to delete this Employee?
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
                  color: "black",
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

export default StudentList;


// old codd hande paginaction for front sliderClasses

// import { useEffect, useState, useRef } from "react";
// import axios from "axios";
// import { Link, useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";

// interface Department {
//   id: number;
//   deptName: string;
// }

// interface Employee {
//   id: number;
//   name: string;
//   age: number;
//   department: Department;
// }

// type SortField = "name" | "age" | "department";
// type SortOrder = "asc" | "desc";

// const BASE_URL = "http://localhost:8080/students";

// function StudentList() {
//   const [students, setStudents] = useState<Employee[]>([]);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(0);
//   const [size, setSize] = useState(5);
//   const [loading, setLoading] = useState(true);

//   const [sortField, setSortField] = useState<SortField>("name");
//   const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

//   const [deleteId, setDeleteId] = useState<number | null>(null);
//   const [showModal, setShowModal] = useState(false);

//   const navigate = useNavigate();
//   const hasFetched = useRef(false); 

//   const fetchStudents = async () => {
//     setLoading(true);
//     try {
//       const res = await axios.get(`${BASE_URL}`);
//       setStudents(res.data);
//     } catch (error) {
//       toast.error("Failed to load Employee");
//     }
//     setLoading(false);
//   };

//   useEffect(() => {
//     if (!hasFetched.current) {
//       hasFetched.current = true;
//       fetchStudents();
//     }
//   }, []);

//   const confirmDelete = (id: number) => {
//     setDeleteId(id);
//     setShowModal(true);
//   };

//   const handleDelete = async () => {
//     if (deleteId === null) return;
//     try {
//       await axios.delete(`${BASE_URL}/delete/${deleteId}`);
//       toast.success("Employee deleted successfully");
//       fetchStudents();
//     } catch (err) {
//       toast.error("Failed to delete Employee");
//     }
//     setShowModal(false);
//     setDeleteId(null);
//   };

//   const cancelDelete = () => {
//     setShowModal(false);
//     setDeleteId(null);
//   };

//   const filteredStudents = students.filter((stu) => {
//     const text = search.toLowerCase();
//     return (
//       stu.name.toLowerCase().includes(text) ||
//       stu.age.toString().includes(text) ||
//       stu.department?.deptName.toLowerCase().includes(text)
//     );
//   });

//   const sortedStudents = [...filteredStudents].sort((a, b) => {
//     if (sortField === "name") {
//       return sortOrder === "asc"
//         ? a.name.localeCompare(b.name)
//         : b.name.localeCompare(a.name);
//     }

//     if (sortField === "age") {
//       return sortOrder === "asc" ? a.age - b.age : b.age - a.age;
//     }

//     if (sortField === "department") {
//       return sortOrder === "asc"
//         ? a.department?.deptName.localeCompare(b.department?.deptName)
//         : b.department?.deptName.localeCompare(a.department?.deptName);
//     }

//     return 0;
//   });

//   useEffect(() => {
//     setPage(0);
//   }, [search, size]);

//   const totalPages = Math.ceil(sortedStudents.length / size);

//   const currentStudents = sortedStudents.slice(
//     page * size,
//     page * size + size
//   );

//   const handleSort = (field: SortField) => {
//     if (sortField === field) {
//       setSortOrder(sortOrder === "asc" ? "desc" : "asc");
//     } else {
//       setSortField(field);
//       setSortOrder("asc");
//     }
//   };

//   return (
//     <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
//       <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//         <Link to="/" style={{ textDecoration: "none", color: "#1976d2", fontWeight: "bold" }}>
//           ← Back to Dashboard
//         </Link>

//         <button
//           style={{
//             color: "black",
//              backgroundColor: " rgba(111, 219, 143, 0.81)",
//             border: "none",
//             padding: "10px 16px",
//             borderRadius: "8px",
//             fontWeight: "bold",
//             cursor: "pointer",
//             fontSize: "14px",
//           }}
//           onClick={() => navigate("/add")}
//         >
//           ➕ Add  Employee
//         </button>
        
//       </div>
//           <button
//       style={{
//         color: "black",
//         backgroundColor: "rgba(111, 219, 143, 0.81)",
//         border: "none",
//         padding: "10px 16px",
//         borderRadius: "8px",
//         fontWeight: "bold",
//         cursor: "pointer",
//         fontSize: "14px",
//       }}
//       onClick={async () => {
//         try {
//           const res = await axios.get("http://localhost:8080/students/downloadEmployee", {
//             responseType: "blob",
//           });
//           const url = window.URL.createObjectURL(new Blob([res.data]));
//           const link = document.createElement("a");
//           link.href = url;
//           link.setAttribute("download", "employeesList.xlsx");
//           document.body.appendChild(link);
//           link.click();
//           link.remove();
//         } catch (error) {
//           toast.error("Failed to download Excel file");
//         }
//       }}
//     >
//       📥 Download Excel
//     </button>



//       <h1 style={{    backgroundColor:"rgba(220, 238, 226, 0.81)", textAlign: "center", color: "#1976d2", margin: "20px 0" }}>
//         Employee List
//       </h1>

//       <div style={{ display: "flex", justifyContent: "space-between", gap: "20px", marginBottom: "15px" }}>
//         <input
//           type="text"
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           placeholder="Search entire table..."
//           style={{
//             padding: "10px 12px",
//             width: "300px",
//             borderRadius: "8px",
//             border: "1px solid #ddd",
//              backgroundColor:"rgba(169, 184, 174, 0.81) ",  
//             outline: "none",
//           }}
//         />
//         <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
//           <label style={{ fontWeight: "bold" }}>Show:</label>
//           <select
//             value={size}
//             onChange={(e) => setSize(Number(e.target.value))}
//             style={{
//               padding: "8px 10px",
//               borderRadius: "8px",
//               border: "1px solid #ddd",
//               outline: "none",
//                backgroundColor:"rgba(169, 184, 174, 0.81) "
//             }}
//           >
//             <option value={5}>5</option>
//             <option value={10}>10</option>
//             <option value={15}>15</option>
//           </select>
//           <span>entries</span>
//         </div>
//       </div>

//       <hr style={{ margin: "15px 0" }} />

//       {loading ? (
//         <p style={{ textAlign: "center" }}>Loading...</p>
//       ) : (
//         <>
//           <table
//             border={1}
//             cellPadding={10}
//             style={{
//               width: "100%",
//                tableLayout: "fixed",
//               marginTop: "15px",
//               borderCollapse: "collapse",
//               fontFamily: "Arial, sans-serif",

//               boxShadow: "0 0 10px rgba(16, 163, 60, 0.81)",
//             }}
//           >
//             <thead style={{ backgroundColor: " rgba(111, 219, 143, 0.81)  " }}>
//               <tr>
//                 <th style={{ cursor: "pointer", padding: "12px 10px" }} onClick={() => handleSort("name")}>
//                   Name {sortField === "name" ? (sortOrder === "asc" ?  "▲" :  "▼") : "🡹🡻"}
//                 </th>

//                 <th style={{ cursor: "pointer", padding: "12px 10px" }} onClick={() => handleSort("age")}>
//                   Age {sortField === "age" ? (sortOrder === "asc" ?  "▲" :  "▼") : "🡹🡻"}
//                 </th>

//                 <th style={{ cursor: "pointer", padding: "12px 10px" }} onClick={() => handleSort("department")}>
//                   Department {sortField === "department" ? (sortOrder === "asc" ?  "▲":  "▼") : "🡹🡻"}
//                 </th>

//                 <th style={{ padding: "12px 10px" }}>Action</th>
//               </tr>
//             </thead>

//             <tbody style={{backgroundColor:"rgba(95, 172, 114, 0.14)"}}>
//               {currentStudents.length === 0 ? (
//                 <tr>
//                   <td colSpan={4} style={{ textAlign: "center", padding: "20px" }}>
//                     No Employees found
//                   </td>
//                 </tr>
//               ) : (
//                 currentStudents.map((stu) => (
//                   <tr key={stu.id} style={{ textAlign: "center" }}>
//                     <td style={{ padding: "12px 10px" }}>{stu.name}</td>
//                     <td style={{ padding: "12px 10px" }}>{stu.age}</td>
//                     <td style={{ padding: "12px 10px" }}>{stu.department?.deptName}</td>
//                     <td style={{ padding: "12px 10px" }}>
//                       <button
//                         onClick={() => navigate(`/edit/${stu.id}`)}
//                         style={{
//                           backgroundColor: "rgba(17, 177, 70, 0.72)",
//                           color: "white",
//                           border: "none",
//                           padding: "8px 12px",
//                           borderRadius: "8px",
//                           cursor: "pointer",
//                           fontSize: "14px",
//                           marginRight: "8px",
//                         }}
//                       >
//                         Edit
//                       </button>
//                       <button
//                         onClick={() => confirmDelete(stu.id)}
//                         style={{
//                           backgroundColor: "rgba(226, 14, 14, 0.61)",
//                           color: "white",
//                           border: "none",
//                           padding: "8px 12px",
//                           borderRadius: "8px",
//                           cursor: "pointer",
//                           fontSize: "14px",
//                         }}
//                       >
//                         Delete
//                       </button>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>

//           <div
//             style={{
//               marginTop: "20px",
//               display: "flex",
//               justifyContent: "center",
//               alignItems: "center",
//               gap: "12px",
//             }}
//           >
//             <button
//               onClick={() => setPage((prev) => prev - 1)}
//               disabled={page === 0}
//               style={{
//                 padding: "8px 12px",
//                 borderRadius: "8px",
//                 border: "1px solid #ddd",
//                 backgroundColor:"rgba(169, 184, 174, 0.81)",
//                 cursor: page === 0 ? "not-allowed" : "pointer",
//               }}
//             >
//               ⬅ Previous
//             </button>

//             <span style={{color: "#1976d2"}} >
//               Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
//             </span>

//             <button
//               onClick={() => setPage((prev) => prev + 1)}
//               disabled={page >= totalPages - 1}
//               style={{
//                 padding: "8px 12px",
//                 borderRadius: "8px",
//                 border: "1px solid #ddd",
//                 backgroundColor:"rgba(169, 184, 174, 0.81)",
//                 cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
//               }}
//             >
//               Next ➡
//             </button>
//           </div>
//         </>
//       )}

//       {showModal && (
//         <div
//           style={{
//             position: "fixed",
//             top: 0,
//             left: 0,
//             width: "100vw",
//             height: "100vh",
//             backgroundColor: "rgba(0,0,0,0.6)",
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "center",
//             zIndex: 1000,
//           }}
//         >
//           <div
//             style={{
//               backgroundColor: "white",
//               padding: "25px 30px",
//               borderRadius: "12px",
//               textAlign: "center",
//               minWidth: "320px",
//               boxShadow: "0 0 15px rgba(0,0,0,0.2)",
//             }}
//           >
//             <p style={{ fontSize: "16px", fontWeight: "bold" }}>
//               Are you sure want to delete this Employee?
//             </p>
//             <div style={{ marginTop: "20px" }}>
//               <button
//                 onClick={handleDelete}
//                 style={{
//                   backgroundColor: "rgba(226, 14, 14, 0.61)",
//                   color: "white",
//                   border: "none",
//                   padding: "10px 16px",
//                   borderRadius: "8px",
//                   marginRight: "12px",
//                   cursor: "pointer",
//                   fontWeight: "bold",
//                 }}
//               >
//                 YES
//               </button>
//               <button
//                 onClick={cancelDelete}
//                 style={{
//                   backgroundColor: "#ddd",
//                   color: "black",
//                   border: "none",
//                   padding: "10px 16px",
//                   borderRadius: "8px",
//                   cursor: "pointer",
//                   fontWeight: "bold",
//                 }}
//               >
//                 NO
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default StudentList;
