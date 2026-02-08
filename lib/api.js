const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function enc(s) {
  return encodeURIComponent(s);
}

export async function getCourses(studentId) {
  const res = await fetch(`${API_URL}/courses/${enc(studentId)}`);
  if (!res.ok) throw new Error(`Failed to load courses: ${res.status}`);
  return res.json();
}

export async function getTopics(studentId, courseCode) {
  const res = await fetch(
    `${API_URL}/topics/${enc(studentId)}/${enc(courseCode)}`
  );
  if (!res.ok) throw new Error(`Failed to load topics: ${res.status}`);
  return res.json();
}

export async function getOutputs(studentId, courseCode, weekNumber) {
  const res = await fetch(
    `${API_URL}/outputs/${enc(studentId)}/${enc(courseCode)}/${enc(weekNumber)}`
  );
  if (!res.ok) throw new Error(`Failed to load outputs: ${res.status}`);
  return res.json();
}

export async function analyzeFiles(studentId, courseCode, weekNumber, files) {
  const formData = new FormData();
  formData.append("student_id", studentId);
  formData.append("course_code", courseCode);
  formData.append("week_number", weekNumber);
  files.forEach((f) => formData.append("files", f));

  const res = await fetch(`${API_URL}/analyze`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error(`Analysis failed: ${res.status}`);
  return res.json();
}

export function startGeneration(studentId, courseCode, weekNumber, topicName, files, pageRanges, onEvent) {
  const formData = new FormData();
  formData.append("student_id", studentId);
  formData.append("course_code", courseCode);
  formData.append("week_number", weekNumber);
  formData.append("topic_name", topicName);
  if (files) files.forEach((f) => formData.append("files", f));
  if (pageRanges) formData.append("page_ranges", JSON.stringify(pageRanges));

  return fetch(`${API_URL}/generate`, { method: "POST", body: formData })
    .then((response) => {
      if (!response.ok) throw new Error(`Generation failed: ${response.status}`);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      function read() {
        return reader.read().then(({ done, value }) => {
          if (done) {
            onEvent("done", {});
            return;
          }
          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split("\n\n");
          buffer = blocks.pop();
          for (const block of blocks) {
            if (!block.trim()) continue;
            let eventType = "message";
            let data = null;
            for (const line of block.split("\n")) {
              if (line.startsWith("event: "))
                eventType = line.slice(7).trim();
              if (line.startsWith("data: ")) {
                try {
                  data = JSON.parse(line.slice(6));
                } catch (e) {
                  console.warn("SSE parse error:", e);
                }
              }
            }
            if (data) onEvent(eventType, data);
          }
          return read();
        });
      }
      return read();
    });
}

export async function downloadFile(url, filename) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed: ${res.status}`);
  const blob = await res.blob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
}

export async function downloadAll(files) {
  for (const file of files) {
    if (file.download_url) {
      await downloadFile(file.download_url, file.name);
      await new Promise((r) => setTimeout(r, 300));
    }
  }
}
