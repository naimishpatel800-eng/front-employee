import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

interface Department {
  id: number;
  deptName: string;
}

const BASE_URL = "http://localhost:8080/students";

function StudentForm() {
  const [name, setName] = useState("");
  const [age, setAge] = useState<number | "">("");
  const [deptName, setDeptName] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);

  const [originalData, setOriginalData] = useState({
    name: "",
    age: "",
    deptName: "",
  });

  const [errors, setErrors] = useState<{
    name?: string;
    age?: string;
    deptName?: string;
  }>({});

  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const hasFetched = useRef(false);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchDepartments();

      if (id) {
        fetchStudentById();
      }
    }
  }, [id]);

  const fetchDepartments = async () => {
    try {
      const res = await axios.get<Department[]>(`${BASE_URL}/department`);
      setDepartments(res.data);
    } catch {
      toast.error("Failed to load departments");
    }
  };

  const fetchStudentById = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/student/${id}`);
      const student = res.data;

      setName(student.name);
      setAge(student.age);
      setDeptName(student.department.deptName);

      setOriginalData({
        name: student.name,
        age: student.age,
        deptName: student.department.deptName,
      });
    } catch {
      toast.error("Failed to load Employee data");
    }
  };

  const validate = () => {
    const newErrors: { name?: string; age?: string; deptName?: string } = {};

    if (!name.trim()) {
      newErrors.name = "Name is required";
      toast.error("Name is required");
    } else if (name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
      toast.error("Name must be at least 3 characters");
    }

    if (age === "" || Number(age) <= 0 || Number(age) > 99) {
      newErrors.age = "Please enter valid age (1-99)";
      toast.error("Please enter valid age (1-99)");
    }

    if (!deptName) {
      newErrors.deptName = "Please select a department";
      toast.error("Please select a department");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const selectedDept = departments.find((d) => d.deptName === deptName);

    if (!selectedDept) {
      toast.error("Invalid department selected");
      return;
    }

    // Prevent update without changes
    if (
      id &&
      name.trim() === originalData.name &&
      Number(age) === Number(originalData.age) &&
      deptName === originalData.deptName
    ) {
      toast.error("No changes detected. Please modify student details.");
      return;
    }

    const studentData = {
      name: name.trim(),
      age,
      department: selectedDept,
    };

    try {
      if (id) {
        await axios.put(`${BASE_URL}/updateStudent/${id}`, studentData);
        toast.success("Employee updated successfully!");
      } else {
        await axios.post(`${BASE_URL}/studentsaveByDeptName`, studentData);
        toast.success("Employee added successfully!");
      }

      navigate("/students");
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Save failed. Please try again."
      );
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
      <h1 style={{textAlign:"center",color:"#1976d2"}}>{id ? "Edit Employee" : "Add Employee"}</h1>

      <div>
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: "100%", padding: "8px", borderRadius: "4px" }}
        />
        {errors.name && <div style={{ color: "red" }}>{errors.name}</div>}
      </div>
      <br />

      <div>
       
        <input
          type="number"
          placeholder="Age"
          value={age}
          onChange={(e) =>
            setAge(e.target.value === "" ? "" : Number(e.target.value))
          }
          style={{ width: "100%", padding: "8px", borderRadius: "4px" }}
        />
        {errors.age && <div style={{ color: "red" }}>{errors.age}</div>}
      </div>
      <br />

      <div>
        <select
          value={deptName}
          onChange={(e) => setDeptName(e.target.value)}
          style={{ width: "103%", padding: "8px", borderRadius: "4px" }}
        >
          <option value="">Select Department</option>
          {departments.map((d) => (
            <option key={d.id} value={d.deptName}>
              {d.deptName}
            </option>
          ))}
        </select>
        {errors.deptName && (
          <div style={{ color: "red" }}>{errors.deptName}</div>
        )}
      </div>
      <br />

      <button
        onClick={handleSave}
        style={{
          background: "rgba(17, 177, 70, 0.72)",
          color: "white",
          border: "none",
          padding: "8px 14px",
          borderRadius: "6px",
        }}
      >
        {id ? "Update Student" : "Save Student"}
      </button>

      <button
        onClick={() => navigate("/students")}
        style={{
          marginLeft: 10,
          background: "rgba(226, 14, 14, 0.61)",
          color: "white",
          border: "none",
          padding: "8px 14px",
          borderRadius: "6px",
        }}
      >
        Cancel
      </button>
    </div>
  );
}

export default StudentForm;
