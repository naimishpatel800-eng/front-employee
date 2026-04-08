
import Student from "./components/Employee";
import { Route, Routes } from "react-router-dom";

import Department from "./components/Department";
import Dashbord from "./page/Dashbord";
import StudentForm from "./components/EmployeeForm";
import AddDepartment from "./components/AddDepartment";
import { ToastContainer } from "react-toastify";
import Attendance from "./components/Attendance";
import AddAttendance from "./components/AddAttendance";
import AddAccount from "./components/AddAccount";
import AccountList from "./components/AccountList";

function App() {
  return (
    <div>
      {/* <Hello />
      <Student/> */}
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/" element={<Dashbord />} />
        <Route path="/students" element={<Student />} />
        <Route path="/department" element={<Department />} />
        <Route path="/add" element={<StudentForm />} />
        <Route path="/edit/:id" element={<StudentForm />} />
        <Route path="/updateDepartment/edit/:id" element={<AddDepartment />} />

        <Route path="/department/add" element={<AddDepartment />} />
        <Route path="/attendance-list" element={<Attendance />} />
        <Route path="/add-attendance" element={<AddAttendance />} />
        <Route path="/add-account" element={<AddAccount />} />
         <Route path="/edit-account/:id" element={<AddAccount />} />
        <Route path="/account-list" element={<AccountList />} />
      </Routes>
    </div>

  );
}

export default App;

