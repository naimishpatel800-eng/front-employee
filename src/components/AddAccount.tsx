import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { TextField, Box, Autocomplete } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";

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

function AddAccount() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [effectiveDate, setEffectiveDate] = useState<Dayjs | null>(dayjs());
  const [originalAccount, setOriginalAccount] = useState<Account | null>(null);

  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;

  const hasFetchedDepartments = useRef(false);
  const hasFetchedAccount = useRef(false);

  // ✅ Fetch Departments (only once)
  useEffect(() => {
    if (hasFetchedDepartments.current) return;
    hasFetchedDepartments.current = true;

    fetch("http://localhost:8080/attendance/departmentwithEmployee")
      .then(res => res.json())
      .then((data: Department[]) => setDepartments(data))
      .catch(() => toast.error("Failed to load departments"));
  }, []);

  // ✅ Fetch Account Data (Edit Mode)
  useEffect(() => {
    if (isEditMode && id && !hasFetchedAccount.current) {
      hasFetchedAccount.current = true;

      fetch(`http://localhost:8080/api/accounts/getById/${id}`)
        .then(res => {
          if (!res.ok) throw new Error();
          return res.json();
        })
        .then((data: Account) => {
          setOriginalAccount(data);
          setPrice(data.price.toString());
          setEffectiveDate(dayjs(data.effectiveDate));
          setSelectedDept(data.employee.department.deptName);
          setSelectedEmployeeId(data.employee.id.toString());

          handleDeptChange(
            data.employee.department.deptName,
            data.employee.id.toString()
          );
        })
        .catch(() => toast.error("Failed to load account data"));
    }
  }, [id, isEditMode]);

  // ✅ Fetch Employees by Department
  const handleDeptChange = (deptName: string, preselectEmployeeId?: string) => {
    setSelectedDept(deptName);

    fetch(`http://localhost:8080/students/department/name/${deptName}`)
      .then(res => res.json())
      .then((data: Employee[]) => {
        setEmployees(data);
        if (preselectEmployeeId) {
          setSelectedEmployeeId(preselectEmployeeId);
        } else {
          setSelectedEmployeeId("");
        }
      })
      .catch(() => toast.error("Failed to load employees"));
  };

  // ✅ Submit Handler (with no-change protection)
 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!selectedDept) { toast.error("Please select department"); return; }
  if (!selectedEmployeeId) { toast.error("Please select employee"); return; }
  if (!price) { toast.error("Please enter price"); return; }
  if (!effectiveDate) { toast.error("Please select effective date"); return; }

  const dateStr = effectiveDate.format("YYYY-MM-DD");

  // ✅ NO CHANGE DETECTION (ONLY FOR EDIT MODE)
  if (isEditMode && originalAccount) {

    const originalDate = dayjs(originalAccount.effectiveDate).format("YYYY-MM-DD");

    const isSame =
      String(originalAccount.employee.id) === String(selectedEmployeeId) &&
      Number(originalAccount.price) === Number(price) &&
      originalDate === dateStr;

    if (isSame) {
      toast.error("No changes detected. Please modify account details.");
      return; // 🚫 STOP API CALL
    }
  }

  try {

    // ✅ Separate Add & Update API
    const url = isEditMode
      ? `http://localhost:8080/api/accounts/updateAccount/${id}`
      : "http://localhost:8080/api/accounts/saveAccount";

    const method = isEditMode ? "PUT" : "POST";

    const response = await fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employee: { id: selectedEmployeeId },
        price: parseFloat(price),
        effectiveDate: dateStr
      })
    });

    if (!response.ok) {
      throw new Error();
    }

    toast.success(
      isEditMode
        ? "Account updated successfully"
        : "Account added successfully"
    );

    navigate("/account-list");

  } catch (error) {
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
      <h1 style={{ textAlign: "center", color: "#1976d2" }}>
        {isEditMode ? "Edit Account" : "Add Account"}
      </h1>

      <form onSubmit={handleSubmit}>

        {/* Department */}
        <label style={{ display: "block", fontWeight: "bold", color: "#1976d2", marginBottom: 20 }}>
          Department:
          <Autocomplete
            options={departments}
            getOptionLabel={option => option.deptName}
            value={departments.find(d => d.deptName === selectedDept) || null}
            onChange={(event, newValue) => {
              setSelectedDept(newValue ? newValue.deptName : "");
              if (newValue) handleDeptChange(newValue.deptName);
            }}
            renderInput={params => (
              <TextField {...params} fullWidth
                sx={{ mt: 1, width: "80%", backgroundColor: "white", borderRadius: 1 }} />
            )}
          />
        </label>

        {/* Employee */}
        <label style={{ display: "block", fontWeight: "bold", color: "#1976d2", marginBottom: 20 }}>
          Employee:
          <Autocomplete
            options={employees}
            getOptionLabel={option => option.name}
            value={employees.find(e => e.id.toString() === selectedEmployeeId) || null}
            onChange={(event, newValue) => {
              setSelectedEmployeeId(newValue ? newValue.id.toString() : "");
            }}
            renderInput={params => (
              <TextField {...params} fullWidth
                sx={{ mt: 1, width: "80%", backgroundColor: "white", borderRadius: 1 }} />
            )}
          />
        </label>

        {/* Price */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", fontWeight: "bold", color: "#1976d2", marginBottom: 5 }}>
            Price:
          </label>
          <TextField
            type="number"
            value={price}
            onChange={e => setPrice(e.target.value)}
            fullWidth
            sx={{ width: "80%", backgroundColor: "white", borderRadius: 1 }}
          />
        </div>

        {/* Effective Date */}
        <div style={{ marginBottom: 25 }}>
          <label style={{ display: "block", fontWeight: "bold", color: "#1976d2", marginBottom: 5 }}>
            Effective Date:
          </label>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              value={effectiveDate}
              onChange={newValue => setEffectiveDate(newValue)}
              format="DD/MM/YYYY"
              slotProps={{
                textField: {
                  fullWidth: true,
                  sx: { width: "80%", backgroundColor: "white", borderRadius: 1 }
                }
              }}
            />
          </LocalizationProvider>
        </div>

        <button type="submit"
          style={{
            background: "rgba(17, 177, 70, 0.72)",
            color: "white",
            border: "none",
            padding: "8px 14px",
            borderRadius: 6,
            cursor: "pointer"
          }}>
          {isEditMode ? "Update" : "Save"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/account-list")}
          style={{
            background: "rgba(226, 14, 14, 0.61)",
            color: "white",
            border: "none",
            padding: "8px 14px",
            borderRadius: 6,
            marginLeft: 10,
            cursor: "pointer"
          }}>
          Cancel
        </button>

      </form>
    </Box>
  );
}

export default AddAccount;
