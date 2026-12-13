import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

const StudentsTable = ({ readOnly = false }) => {
  const [students, setStudents] = useState([]);
  const [logins, setLogins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [resettingId, setResettingId] = useState(null);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("studentData");
  const [showForm, setShowForm] = useState(!readOnly); // Toggle between form and table view

  const [form, setForm] = useState({
    enrollment_number: "",
    name: "",
    email: "",
    mobile_number: "",
    semester: "",
    fees: "",
    branch: "CSE",
    section: "",
  });

  // Fetch students
  const fetchStudents = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("students").select("*");
    if (error) {
      console.error("Error fetching students:", error);
      setLoading(false);
    } else {
      setStudents(data);
      setLoading(false);
    }
  };

  // Fetch student login records (omit plaintext passwords when in read-only Guest Mode)
  const fetchLogins = async () => {
    const cols = readOnly ? "enrollment_number, must_reset, created_at" : "*";
    const { data, error } = await supabase.from("student_auth").select(cols);
    if (error) {
      console.error("Error fetching logins:", error);
    } else if (data) {
      setLogins(data);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchLogins();
  }, [readOnly]);

  // Save new or updated student
  const saveStudent = async (e) => {
    e.preventDefault();
    if (readOnly) return;
    const enrollment = String(form.enrollment_number || "").trim();
    const name = String(form.name || "").trim();
    const email = String(form.email || "").trim();
    const semesterNum = Number(form.semester);
    if (!enrollment || !/^[A-Za-z0-9_-]{1,64}$/.test(enrollment)) {
      alert("Enrollment number must be 1-64 alphanumeric/underscore/hyphen characters.");
      return;
    }
    if (!name || name.length > 120) {
      alert("Student name is required (max 120 characters).");
      return;
    }
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      alert("Enter a valid email address.");
      return;
    }
    if (!Number.isInteger(semesterNum) || semesterNum < 1 || semesterNum > 8) {
      alert("Semester must be an integer between 1 and 8.");
      return;
    }
    const payload = {
      ...form,
      enrollment_number: enrollment,
      name,
      email,
      semester: semesterNum,
      branch: String(form.branch || "CSE").trim().toUpperCase(),
      section: String(form.section || "").trim().toUpperCase(),
    };

    if (editingId) {
      const { error } = await supabase
        .from("students")
        .update(payload)
        .eq("enrollment_number", editingId);

      if (!error) {
        setEditingId(null);
        resetForm();
        fetchStudents();
        alert("Student updated successfully!");
      } else {
        alert("Update failed: " + error.message);
      }
    } else {
      const { error } = await supabase.from("students").insert([payload]);
      if (!error) {
        await supabase.from("student_auth").insert([
          {
            enrollment_number: enrollment,
            password: "svvv@123",
            must_reset: true,
          },
        ]);
        resetForm();
        fetchStudents();
        fetchLogins();
        alert("Student added successfully!");
      } else {
        alert("Insert failed: " + error.message);
      }
    }
  };

  // Delete student
  const deleteStudent = async (id) => {
    if (readOnly) return;
    if (window.confirm("Are you sure you want to delete this student?")) {
      const { error } = await supabase
        .from("students")
        .delete()
        .eq("enrollment_number", id);
      if (!error) {
        fetchStudents();
        fetchLogins();
        alert("Student deleted successfully!");
      } else {
        alert("Delete failed: " + error.message);
      }
    }
  };

  const resetForm = () => {
    setForm({
      enrollment_number: "",
      name: "",
      email: "",
      mobile_number: "",
      semester: "",
      fees: "",
      branch: "CSE",
      section: "",
    });
  };

  const startEdit = (student) => {
    if (readOnly) return;
    setEditingId(student.enrollment_number);
    setForm({ ...student });
    setShowForm(true); // Switch to form view when editing
  };

  // Reset password
  const resetPassword = async (enrollment_number) => {
    if (readOnly) return;
    setResettingId(enrollment_number);
    const { error } = await supabase
      .from("student_auth")
      .upsert(
        { enrollment_number, password: "svvv@123", must_reset: true },
        { onConflict: "enrollment_number" }
      );

    setResettingId(null);

    if (error) {
      alert("Password reset failed: " + error.message);
    } else {
      fetchLogins();
      alert("Password reset successfully!");
    }
  };

  return (
    <div className="p-2 md:p-6 bg-gray-50 min-h-screen flex justify-center">
      <div className="w-full max-w-screen-lg">
        
        {/* Tab Navigation */}
        <div className="flex border-b border-gray-300 mb-6">
          <button
            onClick={() => {
              setActiveTab("studentData");
              setShowForm(true);
            }}
            className={`px-4 md:px-6 py-2 md:py-3 text-sm md:text-base font-medium transition ${
              activeTab === "studentData"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-blue-600"
            }`}
          >
            Student Data
          </button>
          <button
            onClick={() => {
              setActiveTab("loginCredentials");
              setShowForm(true);
            }}
            className={`px-4 md:px-6 py-2 md:py-3 text-sm md:text-base font-medium transition ${
              activeTab === "loginCredentials"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-blue-600"
            }`}
          >
            Login Credentials
          </button>
        </div>

        {/* Student Data Tab */}
        {activeTab === "studentData" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
              <h2 className="text-xl md:text-2xl font-bold text-blue-600">
                Student Management
              </h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowForm(true)}
                  className={`px-3 md:px-4 py-2 text-sm md:text-base rounded-lg transition ${
                    showForm
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  Add Student
                </button>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    resetForm();
                  }}
                  className={`px-3 md:px-4 py-2 text-sm md:text-base rounded-lg transition ${
                    !showForm
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  Show Data
                </button>
              </div>
            </div>

            {/* Student Form */}
            {showForm && (
              <form
                onSubmit={saveStudent}
                className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 mb-6 md:mb-8 bg-white p-4 md:p-8 rounded-lg shadow-md"
              >
                <input
                  type="text"
                  placeholder="Enrollment Number"
                  value={form.enrollment_number}
                  onChange={(e) =>
                    setForm({ ...form, enrollment_number: e.target.value })
                  }
                  className="border border-blue-300 rounded px-2 md:px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 break-words"
                  required
                  disabled={!!editingId}
                />
                <input
                  type="text"
                  placeholder="Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="border border-blue-300 rounded px-2 md:px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 break-words"
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="border border-blue-300 rounded px-2 md:px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 break-words"
                  required
                />
                <input
                  type="text"
                  placeholder="Mobile Number"
                  value={form.mobile_number}
                  onChange={(e) =>
                    setForm({ ...form, mobile_number: e.target.value })
                  }
                  className="border border-blue-300 rounded px-2 md:px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 break-words"
                />
                <input
                  type="number"
                  placeholder="Semester"
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                  className="border border-blue-300 rounded px-2 md:px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 break-words"
                  required
                />
                <input
                  type="number"
                  placeholder="Fees"
                  value={form.fees}
                  onChange={(e) => setForm({ ...form, fees: e.target.value })}
                  className="border border-blue-300 rounded px-2 md:px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 break-words"
                />
                <select
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                  className="border border-blue-300 rounded px-2 md:px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="CSE">CSE</option>
                  <option value="ECE">ECE</option>
                  <option value="EEE">EEE</option>
                  <option value="MECH">MECH</option>
                  <option value="CIVIL">CIVIL</option>
                </select>
                <input
                  type="text"
                  placeholder="Section"
                  value={form.section}
                  onChange={(e) => setForm({ ...form, section: e.target.value })}
                  className="border border-blue-300 rounded px-2 md:px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 break-words"
                />
                <div className="flex space-x-2 md:space-x-3 mt-2 md:col-span-2">
                  <button
                    type="submit"
                    disabled={readOnly}
                    title={readOnly ? "Disabled in Guest Mode" : undefined}
                    className={`${
                      editingId
                        ? "bg-yellow-500 hover:bg-yellow-600"
                        : "bg-blue-600 hover:bg-blue-700"
                    } text-white px-3 md:px-5 py-2 rounded-lg shadow transition ${
                      readOnly ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {editingId ? "Update Student" : "Add Student"}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        resetForm();
                      }}
                      className="bg-gray-500 hover:bg-gray-600 text-white px-3 md:px-5 py-2 rounded-lg shadow transition"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* Students Table */}
            {!showForm && (
              <>
                {loading ? (
                  <p className="text-center py-8">Loading...</p>
                ) : (
                  <div className="bg-white rounded-lg shadow-md overflow-x-auto">
                    <table className="min-w-full text-xs md:text-sm">
                      <thead className="bg-blue-600 text-white">
                        <tr>
                          <th className="p-2 md:p-4 text-left">Enrollment</th>
                          <th className="p-2 md:p-4 text-left">Name</th>
                          <th className="p-2 md:p-4 text-left">Email</th>
                          <th className="p-2 md:p-4 text-left">Mobile</th>
                          <th className="p-2 md:p-4 text-left">Semester</th>
                          <th className="p-2 md:p-4 text-left">Fees</th>
                          <th className="p-2 md:p-4 text-left">Branch</th>
                          <th className="p-2 md:p-4 text-left">Section</th>
                          <th className="p-2 md:p-4 text-left">Created At</th>
                          <th className="p-2 md:p-4 text-left">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white text-gray-800">
                        {students.map((s, idx) => (
                          <tr
                            key={s.enrollment_number}
                            className={`border-b ${
                              idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                            }`}
                          >
                            <td className="p-2 md:p-4 break-words">
                              {s.enrollment_number}
                            </td>
                            <td className="p-2 md:p-4 break-words">{s.name}</td>
                            <td className="p-2 md:p-4 break-words">{s.email}</td>
                            <td className="p-2 md:p-4 break-words">
                              {s.mobile_number}
                            </td>
                            <td className="p-2 md:p-4">{s.semester}</td>
                            <td className="p-2 md:p-4">{s.fees}</td>
                            <td className="p-2 md:p-4">{s.branch}</td>
                            <td className="p-2 md:p-4">{s.section}</td>
                            <td className="p-2 md:p-4">
                              {new Date(s.created_at).toLocaleString()}
                            </td>
                            <td className="p-2 md:p-4">
                              <div className="flex flex-col md:flex-row space-y-1 md:space-y-0 md:space-x-2">
                                <button
                                  onClick={() => startEdit(s)}
                                  disabled={readOnly}
                                  title={readOnly ? "Disabled in Guest Mode" : undefined}
                                  className={`bg-blue-600 hover:bg-blue-700 text-white px-2 md:px-4 py-1 rounded-lg shadow transition ${
                                    readOnly ? "opacity-50 cursor-not-allowed" : ""
                                  }`}
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => deleteStudent(s.enrollment_number)}
                                  disabled={readOnly}
                                  title={readOnly ? "Disabled in Guest Mode" : undefined}
                                  className={`bg-red-600 hover:bg-red-700 text-white px-2 md:px-4 py-1 rounded-lg shadow transition ${
                                    readOnly ? "opacity-50 cursor-not-allowed" : ""
                                  }`}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Login Credentials Tab */}
        {activeTab === "loginCredentials" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
              <h2 className="text-xl md:text-2xl font-bold text-blue-600">
                Student Login Credentials
              </h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowForm(true)}
                  className={`px-3 md:px-4 py-2 text-sm md:text-base rounded-lg transition ${
                    showForm
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  Search
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className={`px-3 md:px-4 py-2 text-sm md:text-base rounded-lg transition ${
                    !showForm
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  Show Data
                </button>
              </div>
            </div>

            {/* Search Form */}
            {showForm && (
              <div className="mb-4 md:mb-6 bg-white p-4 md:p-6 rounded-lg shadow-md">
                <input
                  type="text"
                  placeholder="Search by Enrollment Number"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="border border-blue-400 rounded px-2 md:px-4 py-2 w-full md:w-1/3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            )}

            {/* Login Credentials Table */}
            {!showForm && (
              <>
                {loading ? (
                  <p className="text-center py-8">Loading...</p>
                ) : (
                  <div className="bg-white rounded-lg shadow-md overflow-x-auto">
                    <table className="min-w-full text-xs md:text-sm">
                      <thead className="bg-blue-600 text-white">
                        <tr>
                          <th className="p-2 md:p-4 text-left">Enrollment</th>
                          <th className="p-2 md:p-4 text-left">Name</th>
                          <th className="p-2 md:p-4 text-left">Password</th>
                          <th className="p-2 md:p-4 text-left">Must Reset?</th>
                          <th className="p-2 md:p-4 text-left">Created At</th>
                          <th className="p-2 md:p-4 text-left">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white text-gray-800">
                        {students
                          .filter((s) =>
                            !search
                              ? true
                              : s.enrollment_number
                                  .toLowerCase()
                                  .includes(search.toLowerCase())
                          )
                          .map((s, idx) => {
                            const login = logins.find(
                              (l) => l.enrollment_number === s.enrollment_number
                            );
                            return (
                              <tr
                                key={s.enrollment_number}
                                className={`border-b ${
                                  idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                                }`}
                              >
                                <td className="p-2 md:p-4 break-words">
                                  {s.enrollment_number}
                                </td>
                                <td className="p-2 md:p-4 break-words">{s.name}</td>
                                <td className="p-2 md:p-4 break-words">
                                  {readOnly ? "•••••••• (Hidden)" : login?.password || "svvv@123"}
                                </td>
                                <td className="p-2 md:p-4">
                                  {login ? (login.must_reset ? "Yes" : "No") : "-"}
                                </td>
                                <td className="p-2 md:p-4">
                                  {login
                                    ? new Date(login.created_at).toLocaleString()
                                    : "-"}
                                </td>
                                <td className="p-2 md:p-4">
                                  <div className="flex flex-col md:flex-row space-y-1 md:space-y-0 md:space-x-2">
                                    <button
                                      onClick={() => resetPassword(s.enrollment_number)}
                                      disabled={readOnly || resettingId === s.enrollment_number}
                                      title={readOnly ? "Disabled in Guest Mode" : undefined}
                                      className={`bg-blue-600 hover:bg-blue-700 text-white px-2 md:px-4 py-1 rounded-lg shadow transition ${
                                        readOnly || resettingId === s.enrollment_number
                                          ? "opacity-50 cursor-not-allowed"
                                          : ""
                                      }`}
                                    >
                                      {readOnly
                                        ? "Locked (Guest)"
                                        : resettingId === s.enrollment_number
                                        ? "Resetting..."
                                        : "Reset Password"}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentsTable;