// src/face-admin/StudentFaceAdmin.jsx
import React, { useState, useRef, useEffect } from "react";
import { Camera, Zap, X, Users, Play, Square, CheckCircle, AlertCircle } from "lucide-react";

const API_BASE = (import.meta.env.VITE_ATTENDANCE_API_URL || "").replace(/\/$/, "");
const buildApiHeaders = async (getToken) => {
  const headers = API_BASE.includes("ngrok") ? { "ngrok-skip-browser-warning": "true" } : {};
  if (typeof getToken === "function") {
    try {
      const token = await getToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
      /* ignore token fetch failure */
    }
  }
  return headers;
};

export default function StudentFaceAdmin({ dark = true, getToken }) {
  const [page, setPage] = useState("home"); // home | capture | recognition
  const [formData, setFormData] = useState({});
  const [capturedImages, setCapturedImages] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [notification, setNotification] = useState(null);
  const [videoReady, setVideoReady] = useState(false);
  const [showDataModal, setShowDataModal] = useState(false);
  const [students, setStudents] = useState([]);

  // Training states
  const [isTraining, setIsTraining] = useState(false);
  const [trainingResult, setTrainingResult] = useState(null);

  // Recognition states
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [recognitionResult, setRecognitionResult] = useState(null);
  const [teacherId, setTeacherId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [section, setSection] = useState("");
  const [semester, setSemester] = useState("");
  const [activeSession, setActiveSession] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const activeSessionRef = useRef(null);
  const recognitionIntervalRef = useRef(null);

  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (recognitionIntervalRef.current) {
        clearInterval(recognitionIntervalRef.current);
      }
    };
  }, []);

  const showNotification = (message, type = "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (recognitionIntervalRef.current) {
      clearInterval(recognitionIntervalRef.current);
      recognitionIntervalRef.current = null;
    }
    setIsCapturing(false);
    setIsRecognizing(false);
    setVideoReady(false);
  };

  const startCamera = async () => {
    try {
      setVideoReady(false);
      setIsCapturing(true);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      streamRef.current = mediaStream;
      await new Promise((resolve) => setTimeout(resolve, 100));

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        try {
          await videoRef.current.play();
        } catch {
          /* autoplay fallback */
        }
        setTimeout(() => {
          setVideoReady(true);
          showNotification("Camera started successfully", "success");
        }, 500);
      }
    } catch (err) {
      console.error("Camera error:", err);
      let errorMsg = "Camera error: ";
      if (err.name === "NotAllowedError") errorMsg += "Please allow camera permissions.";
      else if (err.name === "NotFoundError") errorMsg += "No camera found.";
      else if (err.name === "NotReadableError") errorMsg += "Camera is in use by another application.";
      else errorMsg += err.message || "Unknown error.";

      showNotification(errorMsg, "error");
      setIsCapturing(false);
      setVideoReady(false);
    }
  };

  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA && videoReady) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            setCapturedImages((prev) => {
              const next = [...prev, blob];
              showNotification(`Image ${next.length} captured`, "success");
              return next;
            });
          }
        },
        "image/jpeg",
        0.95
      );
    } else {
      showNotification("Video not ready. Please wait...", "error");
    }
  };

  const resetForm = () => {
    setFormData({});
    setCapturedImages([]);
    stopCamera();
  };

  const handleSubmitRegistration = async () => {
    if (!API_BASE) {
      showNotification("VITE_ATTENDANCE_API_URL is not configured.", "error");
      return;
    }
    if (capturedImages.length < 5) {
      showNotification("Please capture at least 5 images", "error");
      return;
    }
    if (!formData.name?.trim() || !formData.enrollNumber?.trim() || !formData.section?.trim() || !formData.year?.trim()) {
      showNotification("Fill Name, Enrollment Number, Section, and Semester", "error");
      return;
    }
    if (formData.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(formData.email.trim())) {
      showNotification("Enter a valid email address", "error");
      return;
    }

    const form = new FormData();
    form.append("name", formData.name.trim());
    form.append("enrollment_number", formData.enrollNumber.trim());
    form.append("section", formData.section.trim());
    form.append("year", formData.year.trim());
    form.append("branch", (formData.branch || "CSE").trim());

    if (formData.email) form.append("email", formData.email.trim());
    if (formData.mobile) form.append("mobile", formData.mobile.trim());
    if (formData.fees) form.append("fees", formData.fees);

    capturedImages.forEach((blob, idx) => {
      form.append("images", blob, `image_${idx}.jpg`);
    });

    try {
      showNotification("Registering... Please wait", "info");
      const response = await fetch(`${API_BASE}/register/student`, {
        method: "POST",
        headers: await buildApiHeaders(getToken),
        body: form,
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        showNotification("Student registered successfully!", "success");
        setTimeout(() => {
          setPage("home");
          resetForm();
        }, 1800);
      } else {
        showNotification(result.detail || "Registration failed", "error");
      }
    } catch (err) {
      console.error("Registration error:", err);
      showNotification("Network error. Please try again.", "error");
    }
  };

  const fetchStudents = async () => {
    if (!API_BASE) {
      showNotification("VITE_ATTENDANCE_API_URL is not configured.", "error");
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/debug/students`, {
        headers: await buildApiHeaders(getToken),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        showNotification(data.detail || "Debug endpoint unavailable on face backend", "error");
        return;
      }
      setStudents(data.students || []);
      setShowDataModal(true);
    } catch {
      showNotification("Failed to fetch students from face backend", "error");
    }
  };

  const handleTrainModel = async () => {
    if (!API_BASE) {
      showNotification("VITE_ATTENDANCE_API_URL is not configured.", "error");
      return;
    }
    if (!section || !semester) {
      showNotification("Please enter Section and Semester to train model", "error");
      return;
    }

    setIsTraining(true);
    setTrainingResult(null);
    showNotification("Training model... This may take a few minutes", "info");

    try {
      const form = new FormData();
      form.append("section", section);
      form.append("year", semester);

      const response = await fetch(`${API_BASE}/train`, {
        method: "POST",
        headers: await buildApiHeaders(getToken),
        body: form,
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok && result.success) {
        setTrainingResult(result);
        showNotification(`Model trained! ${result.students_trained || 0} students trained`, "success");
      } else {
        showNotification(result.detail || "Training failed", "error");
      }
    } catch (err) {
      console.error("Training error:", err);
      showNotification("Failed to train model", "error");
    } finally {
      setIsTraining(false);
    }
  };

  const drawFaceBox = (ctx, video, result) => {
    if (!result || !result.match) return;

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    const boxWidth = video.videoWidth * 0.4;
    const boxHeight = video.videoHeight * 0.5;
    const boxX = (video.videoWidth - boxWidth) / 2;
    const boxY = (video.videoHeight - boxHeight) / 2 - video.videoHeight * 0.05;

    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 4;
    ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);

    const labelHeight = 100;
    ctx.fillStyle = "rgba(16, 185, 129, 0.9)";
    ctx.fillRect(boxX, boxY - labelHeight, boxWidth, labelHeight);

    ctx.fillStyle = "white";
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "left";

    const textX = boxX + 10;
    ctx.fillText(result.name, textX, boxY - labelHeight + 25);
    ctx.font = "16px Arial";
    ctx.fillText(result.enrollment_number, textX, boxY - labelHeight + 50);
    ctx.fillText(`Confidence: ${(result.confidence * 100).toFixed(1)}%`, textX, boxY - labelHeight + 72);
    ctx.fillText(`Status: ${result.status}`, textX, boxY - labelHeight + 94);
  };

  const startRecognition = async () => {
    try {
      if (!isCapturing) {
        await startCamera();
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }

      setIsRecognizing(true);
      showNotification("Recognition started", "success");

      if (recognitionIntervalRef.current) {
        clearInterval(recognitionIntervalRef.current);
      }

      recognitionIntervalRef.current = setInterval(async () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA && activeSessionRef.current) {
          try {
            const captureCanvas = document.createElement("canvas");
            captureCanvas.width = video.videoWidth;
            captureCanvas.height = video.videoHeight;
            const captureCtx = captureCanvas.getContext("2d");
            captureCtx.drawImage(video, 0, 0);

            captureCanvas.toBlob(
              async (blob) => {
                if (blob) {
                  const form = new FormData();
                  form.append("image", blob, "test.jpg");
                  form.append("section", section);
                  form.append("year", semester);

                  try {
                    const response = await fetch(`${API_BASE}/attendance/recognize-and-mark`, {
                      method: "POST",
                      headers: await buildApiHeaders(getToken),
                      body: form,
                    });

                    if (response.ok) {
                      const result = await response.json();
                      if (result.success) {
                        const transformedResult = {
                          match: true,
                          name: result.recognition.name,
                          enrollment_number: result.recognition.id,
                          confidence: result.recognition.confidence,
                          status: result.status,
                        };
                        setRecognitionResult(transformedResult);

                        const overlayCanvas = canvasRef.current;
                        if (overlayCanvas) {
                          overlayCanvas.width = video.videoWidth;
                          overlayCanvas.height = video.videoHeight;
                          const ctx = overlayCanvas.getContext("2d");
                          drawFaceBox(ctx, video, transformedResult);
                        }

                        showNotification(`${transformedResult.name} marked ${transformedResult.status}`, "success");
                      }
                    }
                  } catch (err) {
                    console.error("Recognition request error:", err);
                  }
                }
              },
              "image/jpeg",
              0.8
            );
          } catch (err) {
            console.error("Canvas error:", err);
          }
        }
      }, 3000);
    } catch (error) {
      console.error("Recognition start error:", error);
      showNotification("Failed to start recognition", "error");
      setIsRecognizing(false);
    }
  };

  const startAttendanceSession = async () => {
    if (!API_BASE) {
      showNotification("VITE_ATTENDANCE_API_URL is not configured.", "error");
      return;
    }
    if (!teacherId || !subjectId || !section || !semester) {
      showNotification("Please fill Teacher ID, Subject ID, Section, and Semester", "error");
      return;
    }

    try {
      const form = new FormData();
      form.append("teacher_id", teacherId);
      form.append("subject_id", subjectId);
      form.append("section", section);
      form.append("semester", semester);
      form.append("class_name", `${section}-${semester}`);
      form.append("duration_minutes", "60");

      const response = await fetch(`${API_BASE}/attendance/start-session`, {
        method: "POST",
        headers: await buildApiHeaders(getToken),
        body: form,
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        activeSessionRef.current = result.session;
        setActiveSession(result.session);
        showNotification("Attendance session started!", "success");
        startRecognition();
      } else {
        showNotification(result.detail || "Failed to start session", "error");
      }
    } catch (err) {
      console.error("Start session error:", err);
      showNotification("Failed to start attendance session", "error");
    }
  };

  const stopRecognition = () => {
    if (recognitionIntervalRef.current) {
      clearInterval(recognitionIntervalRef.current);
      recognitionIntervalRef.current = null;
    }
    setIsRecognizing(false);
    setRecognitionResult(null);
    stopCamera();
    showNotification("Recognition stopped", "info");
  };

  const primaryBtn = dark
    ? "bg-[#338ced] hover:bg-[#4a9bf2] text-white"
    : "bg-slate-900 hover:bg-slate-800 text-white";

  const inputCls =
    "w-full rounded-2xl border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] px-4 py-2.5 text-sm text-[color:var(--tp-text)] placeholder:text-[color:var(--tp-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500/40";

  const NotificationBanner = () => {
    if (!notification) return null;
    const tone =
      notification.type === "success"
        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-500"
        : notification.type === "error"
        ? "border-red-500/30 bg-red-500/15 text-red-500"
        : "border-blue-500/30 bg-blue-500/15 text-[#338ced]";
    return (
      <div className={`mb-4 rounded-2xl border p-3.5 text-xs sm:text-sm font-medium flex items-center gap-2 ${tone}`}>
        {notification.type === "success" ? (
          <CheckCircle className="w-4 h-4 shrink-0" />
        ) : (
          <AlertCircle className="w-4 h-4 shrink-0" />
        )}
        <span>{notification.message}</span>
      </div>
    );
  };

  if (page === "home") {
    return (
      <div className="space-y-4">
        <div className="tp-glass tp-card rounded-3xl p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[color:var(--tp-text)]">Student Face Enrollment</h2>
              <p className="text-xs sm:text-sm text-[color:var(--tp-muted)]">
                Register students with multi-angle face captures &amp; test recognition
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setPage("capture");
                  startCamera();
                }}
                disabled={!formData.name || !formData.enrollNumber}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed ${primaryBtn}`}
              >
                Capture &amp; Enroll
              </button>
              <button
                type="button"
                onClick={fetchStudents}
                className="tp-chip tp-hover px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold text-[color:var(--tp-text)] transition flex items-center gap-1.5"
              >
                <Users className="w-4 h-4" />
                <span>Show Data</span>
              </button>
            </div>
          </div>

          <NotificationBanner />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">
                Enrollment Number *
              </label>
              <input
                type="text"
                value={formData.enrollNumber || ""}
                onChange={(e) => setFormData({ ...formData, enrollNumber: e.target.value })}
                placeholder="Enrollment Number"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">
                Name *
              </label>
              <input
                type="text"
                value={formData.name || ""}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Student Name"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={formData.email || ""}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Email"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">
                Mobile Number
              </label>
              <input
                type="tel"
                value={formData.mobile || ""}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                placeholder="Mobile Number"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">
                Semester *
              </label>
              <input
                type="text"
                value={formData.year || ""}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                placeholder="Semester (e.g., 5)"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">
                Fees
              </label>
              <input
                type="number"
                value={formData.fees || ""}
                onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                placeholder="Fees"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">
                Branch
              </label>
              <select
                value={formData.branch || "CSE"}
                onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                className={inputCls}
              >
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="ECE">ECE</option>
                <option value="ME">ME</option>
                <option value="CE">CE</option>
                <option value="EE">EE</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">
                Section *
              </label>
              <input
                type="text"
                value={formData.section || ""}
                onChange={(e) => setFormData({ ...formData, section: e.target.value.toUpperCase() })}
                placeholder="Section (e.g., A)"
                className={inputCls}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setPage("recognition")}
              className={`flex-1 h-11 rounded-2xl text-sm font-semibold transition flex items-center justify-center gap-2 ${primaryBtn}`}
            >
              <Camera className="w-4 h-4" />
              <span>Face Recognition &amp; Training</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData({})}
              className="tp-chip tp-hover h-11 px-6 rounded-2xl text-sm font-semibold text-[color:var(--tp-text)] transition"
            >
              Clear Form
            </button>
          </div>
        </div>

        {showDataModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <div className="tp-glass tp-card rounded-3xl max-w-4xl w-full max-h-[80vh] overflow-auto p-5 sm:p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg sm:text-xl font-bold text-[color:var(--tp-text)]">Registered Students ({students.length})</h3>
                <button
                  type="button"
                  onClick={() => setShowDataModal(false)}
                  className="tp-chip grid h-9 w-9 place-items-center rounded-full text-[color:var(--tp-text)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[color:var(--tp-edge)]">
                <table className="w-full text-xs sm:text-sm">
                  <thead>
                    <tr className="tp-inset border-b border-[color:var(--tp-edge)]">
                      <th className="p-3 text-left font-semibold text-[color:var(--tp-text)]">Enrollment</th>
                      <th className="p-3 text-left font-semibold text-[color:var(--tp-text)]">Name</th>
                      <th className="p-3 text-left font-semibold text-[color:var(--tp-text)]">Email</th>
                      <th className="p-3 text-left font-semibold text-[color:var(--tp-text)]">Section</th>
                      <th className="p-3 text-left font-semibold text-[color:var(--tp-text)]">Semester</th>
                      <th className="p-3 text-left font-semibold text-[color:var(--tp-text)]">Branch</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[color:var(--tp-edge)]">
                    {students.length > 0 ? (
                      students.map((student, idx) => (
                        <tr key={student.enrollment_number || idx} className="tp-hover">
                          <td className="p-3 font-medium text-[color:var(--tp-text)]">{student.enrollment_number}</td>
                          <td className="p-3 text-[color:var(--tp-text)]">{student.name}</td>
                          <td className="p-3 text-[color:var(--tp-muted)]">{student.email || "—"}</td>
                          <td className="p-3 text-[color:var(--tp-muted)]">{student.section || "—"}</td>
                          <td className="p-3 text-[color:var(--tp-muted)]">{student.semester || "—"}</td>
                          <td className="p-3 text-[color:var(--tp-muted)]">{student.branch || "—"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-[color:var(--tp-muted)]">
                          No students found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (page === "capture") {
    return (
      <div className="tp-glass tp-card rounded-3xl p-4 sm:p-6 max-w-3xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-bold text-[color:var(--tp-text)] mb-4">Capture Face Images</h2>
        <NotificationBanner />

        <div className="mb-5 relative bg-black rounded-2xl overflow-hidden aspect-video border border-[color:var(--tp-edge)]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            controls={false}
            className="w-full h-full object-cover"
            onLoadedData={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
          />
          <canvas ref={canvasRef} className="hidden" />

          {!videoReady && isCapturing && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <div className="text-center">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-white/30 border-t-white mx-auto mb-3" />
                <p className="text-white text-sm">Initializing camera...</p>
              </div>
            </div>
          )}
        </div>

        <div className="mb-4 text-center">
          <p className="text-sm sm:text-base font-semibold text-[color:var(--tp-text)]">
            Images Captured: <span className="text-[#338ced]">{capturedImages.length}</span> / 10{" "}
            <span className="text-xs text-[color:var(--tp-muted)]">(minimum 5 required)</span>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={captureImage}
            disabled={!isCapturing || !videoReady}
            className="h-11 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-sm font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Capture Image
          </button>

          <button
            type="button"
            onClick={handleSubmitRegistration}
            disabled={capturedImages.length < 5}
            className={`h-11 rounded-2xl text-sm font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed ${primaryBtn}`}
          >
            Submit Registration
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setPage("home");
            stopCamera();
            setCapturedImages([]);
          }}
          className="tp-chip tp-hover w-full mt-3 h-11 rounded-2xl text-sm font-semibold text-[color:var(--tp-text)] transition"
        >
          ← Back
        </button>
      </div>
    );
  }

  return (
    <div className="tp-glass tp-card rounded-3xl p-4 sm:p-6 max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[color:var(--tp-text)] flex items-center gap-2">
          <Camera className="w-6 h-6 text-[#338ced]" />
          <span>Face Recognition &amp; Training</span>
        </h2>
        <button
          type="button"
          onClick={() => {
            stopCamera();
            stopRecognition();
            setPage("home");
            setActiveSession(null);
          }}
          className="tp-chip tp-hover px-3.5 py-2 rounded-xl text-xs font-semibold text-[color:var(--tp-text)]"
        >
          ← Back
        </button>
      </div>

      <NotificationBanner />

      <div className="tp-chip rounded-2xl p-4 sm:p-5 space-y-4">
        <h3 className="text-base font-bold text-[color:var(--tp-text)] flex items-center gap-2">
          <Zap className="text-purple-400 w-5 h-5" />
          Train Model
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1">
              Section
            </label>
            <input
              type="text"
              value={section}
              onChange={(e) => setSection(e.target.value.toUpperCase())}
              className={inputCls}
              placeholder="e.g., A"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1">
              Semester
            </label>
            <input
              type="number"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className={inputCls}
              placeholder="e.g., 7"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleTrainModel}
          disabled={isTraining || !section || !semester}
          className="w-full h-11 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl text-sm font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Zap className="w-4 h-4" />
          <span>{isTraining ? "Training Model..." : "Train Model"}</span>
        </button>

        {trainingResult && (
          <div className="p-3.5 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl text-emerald-500 text-xs sm:text-sm">
            <p className="font-semibold">Training Completed</p>
            <p className="mt-0.5">Students trained: {trainingResult.students_trained || 0}</p>
          </div>
        )}
      </div>

      {!activeSession && (
        <div className="tp-chip rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="text-base font-bold text-[color:var(--tp-text)]">Start Attendance Session</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className={inputCls}
              placeholder="Teacher ID (e.g., T001)"
            />
            <input
              type="text"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className={inputCls}
              placeholder="Subject ID (e.g., 1)"
            />
            <input
              type="text"
              value={section}
              onChange={(e) => setSection(e.target.value.toUpperCase())}
              className={inputCls}
              placeholder="Section (e.g., A)"
            />
            <input
              type="number"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className={inputCls}
              placeholder="Semester (e.g., 7)"
            />
          </div>
        </div>
      )}

      {!isRecognizing ? (
        <button
          type="button"
          onClick={startAttendanceSession}
          disabled={!teacherId || !subjectId || !section || !semester}
          className={`w-full h-11 rounded-2xl text-sm font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${primaryBtn}`}
        >
          <Play className="w-4 h-4" />
          <span>Start Recognition</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={stopRecognition}
          className="w-full h-11 bg-red-600 hover:bg-red-700 text-white rounded-2xl text-sm font-semibold transition flex items-center justify-center gap-2"
        >
          <Square className="w-4 h-4" />
          <span>Stop Recognition</span>
        </button>
      )}

      {isCapturing ? (
        <div className="relative bg-black rounded-2xl overflow-hidden aspect-video border border-[color:var(--tp-edge)]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            controls={false}
            className="absolute inset-0 w-full h-full object-cover"
            onLoadedData={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
          />
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none object-cover" />
          {!videoReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-white/30 border-t-white" />
            </div>
          )}
          {isRecognizing && !recognitionResult && videoReady && (
            <div className="absolute top-3 left-3 right-3 rounded-xl bg-[#338ced]/90 px-4 py-2 text-center text-xs font-semibold text-white animate-pulse">
              Scanning for faces...
            </div>
          )}
        </div>
      ) : (
        <div className="tp-inset rounded-2xl border border-[color:var(--tp-edge)] p-10 text-center">
          <Camera className="w-12 h-12 mx-auto mb-3 text-[color:var(--tp-muted)] opacity-60" />
          <p className="text-sm font-semibold text-[color:var(--tp-text)]">Camera inactive</p>
          <p className="text-xs text-[color:var(--tp-muted)] mt-1">Click &quot;Start Recognition&quot; to begin</p>
        </div>
      )}
    </div>
  );
}
