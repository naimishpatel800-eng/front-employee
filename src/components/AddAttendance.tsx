  import React, { useEffect, useRef, useState } from "react";
  import { useNavigate } from "react-router-dom";
  import { toast } from "react-toastify";

  import { TextField, Box, Autocomplete } from "@mui/material";
  import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
  import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
  import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
  import dayjs, { Dayjs } from "dayjs";

  interface Department { id: number; deptName: string; }
  interface Student { id: number; name: string; age: number; department: Department; }
  interface Attendance { id: number; student: Student; date: string; time: string; inOut: "IN" | "OUT"; }

  function AddAttendance() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [selectedDept, setSelectedDept] = useState<string>("");
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
    const [selectedDateTime, setSelectedDateTime] = useState<Dayjs | null>(dayjs());

    const navigate = useNavigate();
    const hasFetchedDepartments = useRef(false);

    useEffect(() => {
      if (hasFetchedDepartments.current) return;
      hasFetchedDepartments.current = true;

      fetch("http://localhost:8080/attendance/departmentwithEmployee")
        .then(res => res.json())
        .then((data: Department[]) => setDepartments(data))
        .catch(() => toast.error("Failed to load departments"));
    }, []);

    const handleDeptChange = (deptName: string) => {
      setSelectedDept(deptName);
      fetch(`http://localhost:8080/students/department/name/${deptName}`)
        .then(res => res.json())
        .then((data: Student[]) => setStudents(data))
        .catch(() => toast.error("Failed to load students"));
      setSelectedEmployeeId("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

    if (!selectedDept) {
    toast.error("Please select a department");
    return;
  }

  if (!selectedEmployeeId) {
    toast.error("Please select a student");
    return;
  }

  if (!selectedDateTime) {
    toast.error("Please select date and time");
    return;
  }


      const dateStr = selectedDateTime.format("YYYY-MM-DD");
      const timeStr = selectedDateTime.format("HH:mm");

      try {
        const response = await fetch(
          `http://localhost:8080/attendance/mark/${selectedEmployeeId}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ date: dateStr, time: timeStr })
          }
        );

        const responseData = await response.json().catch(async () => {
          const text = await response.text();
          return { message: text };
        });

        if (!response.ok) {
          toast.error(responseData.message || "Something went wrong");
          return;
        }

        toast.success(`Attendance ${responseData.inOut} marked successfully`);
        navigate("/attendance-list");
      } catch { 
        toast.error("Server error. Please try again.");
      }
    };

    return (
      <Box
        sx={{
          maxWidth: 600,
          margin: "30px auto",
          padding: 3,
          border: "1px solid #ddd",
          borderRadius: 2,
          fontFamily: "Arial, sans-serif",
          backgroundColor: "rgba(128, 180, 156, 0.39)",
          boxShadow: "0 0 10px rgba(16, 163, 60, 0.81)"
        }}
      >
        <h1 style={{ textAlign: "center", color: "#1976d2" }}>Add Attendance</h1>

        <form onSubmit={handleSubmit}>
    <label style={{ display: "block", fontWeight: "bold", color: "#1976d2", marginBottom: 15 }}>
    Department:<br />
    <Autocomplete
      options={departments}                         
      getOptionLabel={(option) => option.deptName}  
      value={departments.find(d => d.deptName === selectedDept) || null} 
      onChange={(event, newValue) => {
        setSelectedDept(newValue ? newValue.deptName : "");
        if (newValue) handleDeptChange(newValue.deptName); 
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder="Search department..."
          variant="outlined"
          fullWidth
          sx={{ mt: 1, width: "80%", backgroundColor: "white", borderRadius: 1 }}
        />
      )}
      isOptionEqualToValue={(option, value) => option.id === value.id} 
    />
  </label>

      <label style={{ display: "block", fontWeight: "bold", color: "#1976d2", marginBottom: 15 }}>
    Employee:<br />
    <Autocomplete
      options={students}                     
      getOptionLabel={(option) => option.name}
      value={students.find(s => s.id.toString() === selectedEmployeeId) || null} 
      onChange={(event, newValue) => {
        setSelectedEmployeeId(newValue ? newValue.id.toString() : "");
      }}
      renderInput={(params) => (
        <TextField
          {...params}
        
          placeholder="Search Employee..."
          variant="outlined"
          fullWidth
          sx={{ mt: 1, width: "80%", backgroundColor: "white", borderRadius: 1 }}
        />
      )}
      isOptionEqualToValue={(option, value) => option.id === value.id} // Important for correct selection
    />
  </label>

          <label style={{ display: "block", fontWeight: "bold", color: "#1976d2", marginBottom: 25 }}>
            Date & Time:<br />
      <LocalizationProvider dateAdapter={AdapterDayjs}>
    <DateTimePicker
      value={selectedDateTime}
      onChange={(newValue) => setSelectedDateTime(newValue)}
      ampm={true} 
      format="DD/MM/YYYY hh:mm A" 
      slotProps={{
        textField: {
          fullWidth: true,
          sx: {
            mt: 1,
            width: "80%",
            backgroundColor: "white", 
            borderRadius: 1,          
          }
        }
      }}
    />
  </LocalizationProvider>



          </label>

          <button
            type="submit"
            style={{ background: "rgba(17, 177, 70, 0.72)", color: "white", border: "none", padding: "8px 14px", borderRadius: 6, cursor: "pointer" }}
          >
            Submit
          </button>

          <button
            type="button"
            onClick={() => navigate("/attendance-list ")}
            style={{ background: "rgba(226, 14, 14, 0.61)", color: "white", border: "none", padding: "8px 14px", borderRadius: 6, marginLeft: 10, cursor: "pointer" }}
          >
            Cancel
          </button>
        </form>
      </Box>
    );
  }

  export default AddAttendance;
