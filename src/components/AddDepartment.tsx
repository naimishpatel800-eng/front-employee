import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

function AddDepartment() {
  const [deptName, setDeptName] = useState("");
  const [originalName, setOriginalName] = useState(""); 
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;

  const hasFetched = useRef(false);

  useEffect(() => {
    if (isEditMode && id && !hasFetched.current) {
      hasFetched.current = true;

      fetch(`http://localhost:8080/students/department/${id}`)
        .then(async (res) => {
          if (!res.ok) throw new Error("Fetch failed");
          return res.json();
        })
        .then((data) => {
          if (data?.deptName) {
            setDeptName(data.deptName);
            setOriginalName(data.deptName); 
          }
        })
        .catch(() => {
          toast.error("Failed to load department data.");
        });
    }
  }, [id, isEditMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = deptName.trim();

    if (!trimmedName) {
      toast.error("Department name is required");
      return;
    }

    if (trimmedName.length < 3) {
      toast.error("Department name must be at least 3 characters");
      return;
    }

    if (isEditMode && trimmedName === originalName) {
      toast.error("No changes detected. Please edit the department name.");
      return;
    }

    try {
      const response = await fetch(
        isEditMode
          ? `http://localhost:8080/students/updateDepartment/${id}`
          : "http://localhost:8080/students/studentDept",
        {
          method: isEditMode ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deptName: trimmedName }),
        }
      );

      if (!response.ok) {
        toast.error("Update failed. Department may already exist.");
        return;
      }

      toast.success(
        isEditMode
          ? "Department updated successfully!"
          : "Department added successfully!"
      );

      navigate("/department");
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div
      style={{
    maxWidth: "600px",
    margin: "30px auto",
    padding: "20px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontFamily: "Arial, sans-serif",
    backgroundColor: "rgba(128, 180, 156, 0.39)",
    boxShadow: "0 0 10px rgba(16, 163, 60, 0.81)",
      }}
    >
      <h1 style={{textAlign:"center",color: "#1976d2"}}>{isEditMode ? "Edit Department" : "Add Department"}</h1>

      <Link
        to="/department"
        style={{ textDecoration: "none", color: "#1976d2" }}
      >
        ← Back to Department List
      </Link>

      <form  onSubmit={handleSubmit}>
        <br />

        <label style={{ fontWeight: "bold" ,color: "#1976d2"}}>
          Department Name:
          <br />
          <input
            type="text"
            value={deptName}
            onChange={(e) => setDeptName(e.target.value)}
            style={{
              width: "80%",
              padding: "8px",
              marginTop: "5px",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          />
        </label>

        <br />
        <br />

        <button
          type="submit"
          style={{
            background:  "rgba(17, 177, 70, 0.72)",
            color: "white",
            border: "none",
            padding: "8px 14px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          {isEditMode ? "Update" : "Save"}
        </button>
      </form>
    </div>
  );
}

export default AddDepartment;
