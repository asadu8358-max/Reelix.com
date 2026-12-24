// Start completely empty so the user fills everything themselves
let experiences = [];
let educations = [];
let courses = [];
let skills = [];

// Step Wizard Order
const steps = [
  { id: "personal", label: "Profile" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "courses", label: "Courses & Certifications" },
  { id: "skills", label: "Skills" }
];
let currentStepIndex = 0;
let isFinished = false;

// DOM References
const workspace = document.querySelector(".workspace");
const previewPanel = document.getElementById("previewPanel");
const resumePaper = document.getElementById("resumePreview");

const fullNameInput = document.getElementById("fullName");
const jobTitleInput = document.getElementById("jobTitle");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const locationInput = document.getElementById("location");
const summaryInput = document.getElementById("summary");
const photoUpload = document.getElementById("photoUpload");

const experienceList = document.getElementById("experienceList");
const educationList = document.getElementById("educationList");
const courseList = document.getElementById("courseList");
const skillInput = document.getElementById("skillInput");
const skillTags = document.getElementById("skillTags");

const stepCountEl = document.getElementById("stepCount");
const stepTitleEl = document.getElementById("stepTitle");
const progressFillEl = document.getElementById("progressFill");
const prevStepBtn = document.getElementById("prevStepBtn");
const nextStepBtn = document.getElementById("nextStepBtn");
const finishStepBtn = document.getElementById("finishStepBtn");
const finishNotice = document.getElementById("finishNotice");
const downloadBtn = document.getElementById("downloadBtn");

const defaultPhotoSvg = document.getElementById("previewPhoto").src;

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Show specific step & sync Desktop Tabs + Mobile Stepper + Back/Next/Finish buttons
function goToStep(index) {
  currentStepIndex = Math.max(0, Math.min(index, steps.length - 1));
  const step = steps[currentStepIndex];

  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === step.id);
  });
  document.querySelectorAll(".tab-panel").forEach((p) => {
    p.classList.toggle("active", p.id === `tab-${step.id}`);
  });

  // Update mobile progress indicator
  stepCountEl.textContent = `Step ${currentStepIndex + 1} of ${steps.length}`;
  stepTitleEl.textContent = step.label;
  progressFillEl.style.width = `${((currentStepIndex + 1) / steps.length) * 100}%`;

  // Update navigation buttons
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === steps.length - 1;
  prevStepBtn.hidden = isFirst;
  nextStepBtn.hidden = isLast;
  finishStepBtn.hidden = !isLast;

  if (window.innerWidth <= 900) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

// Update Download PDF enabled/disabled state
function syncDownloadState() {
  downloadBtn.disabled = !isFinished;
  downloadBtn.title = isFinished
    ? "Download your resume as PDF"
    : "Complete all steps and click Finish to enable Download";
  finishNotice.hidden = !isFinished;
}

// Step button listeners
prevStepBtn.addEventListener("click", () => goToStep(currentStepIndex - 1));
nextStepBtn.addEventListener("click", () => goToStep(currentStepIndex + 1));

finishStepBtn.addEventListener("click", () => {
  isFinished = true;
  syncDownloadState();

  // On mobile, smoothly switch to Preview CV so the user sees their finished resume
  if (window.innerWidth <= 900) {
    switchMobileView("preview");
  }
});

// Desktop tab clicks also keep wizard state synced
document.querySelectorAll(".tab-btn").forEach((btn, idx) => {
  btn.addEventListener("click", () => goToStep(idx));
});

// Mobile Form / Preview Switcher
function switchMobileView(view) {
  document.querySelectorAll(".switch-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === view);
  });
  workspace.dataset.view = view;
  if (view === "preview") {
    window.scrollTo({ top: 0 });
    requestAnimationFrame(fitPreview);
  }
}

document.querySelectorAll(".switch-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchMobileView(btn.dataset.view));
});

// Scale A4 sheet to fit cleanly on both Desktop and Mobile (CamScanner / PDF look)
function fitPreview() {
  const rect = previewPanel.getBoundingClientRect();
  if (!rect.width) return;

  if (window.innerWidth <= 900) {
    const availW = rect.width - 16;
    const scale = Math.min(availW / 794, 1);
    resumePaper.style.transformOrigin = "top center";
    resumePaper.style.transform = `scale(${scale})`;
    resumePaper.style.marginBottom = `-${1060 * (1 - scale)}px`;
    return;
  }

  const availW = rect.width - 16;
  const availH = rect.height - 16;
  const scale = Math.min(availW / 794, availH / 1060, 1);
  resumePaper.style.transformOrigin = "center center";
  resumePaper.style.transform = `scale(${scale})`;
  resumePaper.style.marginBottom = "0px";
}

window.addEventListener("resize", fitPreview);

// Theme Swatches (Updates BOTH Form & CV)
document.querySelectorAll(".swatch").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
    document.documentElement.style.setProperty("--accent", btn.dataset.color);
    document.documentElement.style.setProperty("--accent-2", btn.dataset.color2);
    document.documentElement.style.setProperty("--accent-soft", btn.dataset.soft);
  });
});

// Live Basic Profile Sync with Placeholder Fallback
function setPreviewText(id, value, fallback, placeholderClass) {
  const el = document.getElementById(id);
  if (value.trim()) {
    el.textContent = value.trim();
    el.classList.remove(placeholderClass);
  } else {
    el.textContent = fallback;
    el.classList.add(placeholderClass);
  }
}

function syncProfile() {
  setPreviewText("previewName", fullNameInput.value, "Your Full Name", "placeholder-dark");
  setPreviewText("previewTitle", jobTitleInput.value, "Your Professional Title", "placeholder-dark");
  setPreviewText("previewEmail", emailInput.value, "Your Email", "placeholder-text");
  setPreviewText("previewPhone", phoneInput.value, "Your Phone", "placeholder-text");
  setPreviewText("previewLocation", locationInput.value, "Your Location", "placeholder-text");
  setPreviewText(
    "previewSummary",
    summaryInput.value,
    "Your professional summary will appear here as you type in the form.",
    "placeholder-dark"
  );
}

[fullNameInput, jobTitleInput, emailInput, phoneInput, locationInput, summaryInput].forEach((el) => {
  el.addEventListener("input", syncProfile);
});

// Photo Upload
photoUpload.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    document.getElementById("previewPhoto").src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

// Experience
function renderExperiencePreview() {
  const container = document.getElementById("previewExperience");
  if (!experiences.length) {
    container.innerHTML = `<p class="exp-desc placeholder-dark">Click "+ Add Entry" in the Experience step to add your work history.</p>`;
    return;
  }

  container.innerHTML = experiences.map((exp) => `
    <div class="exp-entry">
      <div class="exp-top">
        <span class="exp-role">${escapeHtml(exp.title || "Role / Job Title")}</span>
        <span class="exp-date">${escapeHtml(exp.dates || "")}</span>
      </div>
      <div class="exp-company">${escapeHtml(exp.company || "Company Name")}</div>
      <p class="exp-desc">${escapeHtml(exp.desc || "")}</p>
    </div>
  `).join("");
}

function renderExperiences() {
  if (!experiences.length) {
    experienceList.innerHTML = `<div class="empty-hint">No experience added yet. Click <strong>+ Add Entry</strong> above.</div>`;
    renderExperiencePreview();
    return;
  }

  experienceList.innerHTML = experiences.map((exp, i) => `
    <div class="item-card">
      <div class="item-head">
        <span>Experience ${i + 1}</span>
        <button type="button" class="btn-del" data-remove-exp="${i}">Remove</button>
      </div>
      <div class="grid-2">
        <div class="field">
          <label>Role</label>
          <input type="text" placeholder="e.g. Frontend Intern" value="${escapeHtml(exp.title)}" data-exp="${i}" data-field="title" />
        </div>
        <div class="field">
          <label>Company</label>
          <input type="text" placeholder="Company name" value="${escapeHtml(exp.company)}" data-exp="${i}" data-field="company" />
        </div>
      </div>
      <div class="field mt-10">
        <label>Duration</label>
        <input type="text" placeholder="e.g. Jan 2026 – Present" value="${escapeHtml(exp.dates)}" data-exp="${i}" data-field="dates" />
      </div>
      <div class="field mt-10">
        <label>Highlights</label>
        <textarea rows="2" placeholder="Describe your responsibilities..." data-exp="${i}" data-field="desc">${escapeHtml(exp.desc)}</textarea>
      </div>
    </div>
  `).join("");

  experienceList.querySelectorAll("[data-exp]").forEach((input) => {
    input.addEventListener("input", () => {
      experiences[input.dataset.exp][input.dataset.field] = input.value;
      renderExperiencePreview();
    });
  });

  experienceList.querySelectorAll("[data-remove-exp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      experiences.splice(Number(btn.dataset.removeExp), 1);
      renderExperiences();
    });
  });

  renderExperiencePreview();
}

document.getElementById("addExperienceBtn").addEventListener("click", () => {
  experiences.push({ company: "", title: "", dates: "", desc: "" });
  renderExperiences();
});

// Education
function renderEducationPreview() {
  const container = document.getElementById("previewEducation");
  if (!educations.length) {
    container.innerHTML = `<span class="placeholder-text">Add your education details in the Education step.</span>`;
    return;
  }

  container.innerHTML = educations.map((edu) => `
    <div class="cv-edu-item">
      <strong>${escapeHtml(edu.degree || "Degree Title")}</strong>
      <span>${escapeHtml(edu.institution || "Institution / Semester")}</span>
      <span>${escapeHtml(edu.year || "")}</span>
    </div>
  `).join("");
}

function renderEducation() {
  if (!educations.length) {
    educationList.innerHTML = `<div class="empty-hint">No education added yet. Click <strong>+ Add Entry</strong> above.</div>`;
    renderEducationPreview();
    return;
  }

  educationList.innerHTML = educations.map((edu, i) => `
    <div class="item-card">
      <div class="item-head">
        <span>Education ${i + 1}</span>
        <button type="button" class="btn-del" data-remove-edu="${i}">Remove</button>
      </div>
      <div class="field">
        <label>Degree</label>
        <input type="text" placeholder="e.g. BS Information Technology" value="${escapeHtml(edu.degree)}" data-edu="${i}" data-field="degree" />
      </div>
      <div class="grid-2 mt-10">
        <div class="field">
          <label>Institution / Semester</label>
          <input type="text" placeholder="e.g. 5th Semester (Morning)" value="${escapeHtml(edu.institution)}" data-edu="${i}" data-field="institution" />
        </div>
        <div class="field">
          <label>Year</label>
          <input type="text" placeholder="e.g. 2024 – 2028" value="${escapeHtml(edu.year)}" data-edu="${i}" data-field="year" />
        </div>
      </div>
    </div>
  `).join("");

  educationList.querySelectorAll("[data-edu]").forEach((input) => {
    input.addEventListener("input", () => {
      educations[input.dataset.edu][input.dataset.field] = input.value;
      renderEducationPreview();
    });
  });

  educationList.querySelectorAll("[data-remove-edu]").forEach((btn) => {
    btn.addEventListener("click", () => {
      educations.splice(Number(btn.dataset.removeEdu), 1);
      renderEducation();
    });
  });

  renderEducationPreview();
}

document.getElementById("addEducationBtn").addEventListener("click", () => {
  educations.push({ degree: "", institution: "", year: "" });
  renderEducation();
});

// Courses & Certifications
function renderCoursesPreview() {
  const container = document.getElementById("previewCourses");
  if (!courses.length) {
    container.innerHTML = `<p class="exp-desc placeholder-dark">Click "+ Add Entry" in the Courses step to add your courses or certifications.</p>`;
    return;
  }

  container.innerHTML = courses.map((course) => `
    <div class="course-entry">
      <div class="course-top">
        <span class="course-title">${escapeHtml(course.title || "Course / Certification Name")}</span>
        <span class="course-year">${escapeHtml(course.year || "")}</span>
      </div>
      <div class="course-provider">${escapeHtml(course.provider || "Platform / Institute")}</div>
    </div>
  `).join("");
}

function renderCourses() {
  if (!courses.length) {
    courseList.innerHTML = `<div class="empty-hint">No courses added yet. Click <strong>+ Add Entry</strong> above.</div>`;
    renderCoursesPreview();
    return;
  }

  courseList.innerHTML = courses.map((course, i) => `
    <div class="item-card">
      <div class="item-head">
        <span>Course / Cert ${i + 1}</span>
        <button type="button" class="btn-del" data-remove-course="${i}">Remove</button>
      </div>
      <div class="field">
        <label>Course / Certificate Title</label>
        <input type="text" placeholder="e.g. Responsive Web Design" value="${escapeHtml(course.title)}" data-course="${i}" data-field="title" />
      </div>
      <div class="grid-2 mt-10">
        <div class="field">
          <label>Platform / Institute</label>
          <input type="text" placeholder="e.g. Coursera, DigiSkills" value="${escapeHtml(course.provider)}" data-course="${i}" data-field="provider" />
        </div>
        <div class="field">
          <label>Year</label>
          <input type="text" placeholder="e.g. 2026" value="${escapeHtml(course.year)}" data-course="${i}" data-field="year" />
        </div>
      </div>
    </div>
  `).join("");

  courseList.querySelectorAll("[data-course]").forEach((input) => {
    input.addEventListener("input", () => {
      courses[input.dataset.course][input.dataset.field] = input.value;
      renderCoursesPreview();
    });
  });

  courseList.querySelectorAll("[data-remove-course]").forEach((btn) => {
    btn.addEventListener("click", () => {
      courses.splice(Number(btn.dataset.removeCourse), 1);
      renderCourses();
    });
  });

  renderCoursesPreview();
}

document.getElementById("addCourseBtn").addEventListener("click", () => {
  courses.push({ title: "", provider: "", year: "" });
  renderCourses();
});

// Skills
function renderSkills() {
  skillTags.innerHTML = skills.map((skill, i) => `
    <span class="skill-chip">
      ${escapeHtml(skill)}
      <button type="button" data-remove-skill="${i}" aria-label="Remove ${escapeHtml(skill)}">&times;</button>
    </span>
  `).join("");

  skillTags.querySelectorAll("[data-remove-skill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      skills.splice(Number(btn.dataset.removeSkill), 1);
      renderSkills();
    });
  });

  const previewSkills = document.getElementById("previewSkills");
  if (!skills.length) {
    previewSkills.innerHTML = `<span class="placeholder-text">Add skills in the Skills step.</span>`;
  } else {
    previewSkills.innerHTML = skills
      .map((skill) => `<span class="cv-skill-pill">${escapeHtml(skill)}</span>`)
      .join("");
  }
}

function addSkill() {
  const val = skillInput.value.trim();
  if (val && !skills.includes(val)) {
    skills.push(val);
    skillInput.value = "";
    renderSkills();
  }
}

document.getElementById("addSkillBtn").addEventListener("click", addSkill);
skillInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addSkill();
  }
});

// Top-right Remove button for Skills
document.getElementById("removeAllSkillsBtn").addEventListener("click", () => {
  if (!skills.length) return;
  if (confirm("Remove all skills?")) {
    skills = [];
    renderSkills();
  }
});

// Download true A4 PDF without zooming or jumping the live preview
downloadBtn.addEventListener("click", async () => {
  if (!isFinished) return;

  const prevLabel = downloadBtn.textContent;
  downloadBtn.textContent = "Generating PDF...";
  downloadBtn.disabled = true;

  // Clone the resume off-screen at exact A4 proportions so the UI never jumps
  const clone = resumePaper.cloneNode(true);
  clone.style.transform = "none";
  clone.style.margin = "0";
  clone.style.width = "794px";
  clone.style.height = "1122px";
  clone.style.boxShadow = "none";
  clone.style.borderRadius = "0";

  const wrapper = document.createElement("div");
  wrapper.style.position = "fixed";
  wrapper.style.left = "-9999px";
  wrapper.style.top = "0";
  wrapper.style.width = "794px";
  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  const fileName = (fullNameInput.value.trim() || "Resume").replace(/\s+/g, "-") + ".pdf";

  try {
    await html2pdf()
      .set({
        margin: 0,
        filename: fileName,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, windowWidth: 794 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
      })
      .from(clone)
      .save();
  } catch (err) {
    alert("Could not generate PDF. Please make sure your internet connection is active for html2pdf.js.");
  } finally {
    document.body.removeChild(wrapper);
    downloadBtn.textContent = prevLabel;
    syncDownloadState();
  }
});

// Reset Form & Wizard
document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Clear all fields and reset the resume?")) return;
  fullNameInput.value = "";
  jobTitleInput.value = "";
  emailInput.value = "";
  phoneInput.value = "";
  locationInput.value = "";
  summaryInput.value = "";
  photoUpload.value = "";
  document.getElementById("previewPhoto").src = defaultPhotoSvg;
  experiences = [];
  educations = [];
  courses = [];
  skills = [];
  isFinished = false;
  syncProfile();
  renderExperiences();
  renderEducation();
  renderCourses();
  renderSkills();
  syncDownloadState();
  goToStep(0);
});

// Initialize
syncProfile();
renderExperiences();
renderEducation();
renderCourses();
renderSkills();
goToStep(0);
syncDownloadState();
fitPreview();