"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import {
  getCourses,
  getOutputs,
  analyzeFiles,
  startGeneration,
  downloadFile,
  downloadAll,
} from "../../../../lib/api";
import Header from "../../../../components/Header";
import UploadZone from "../../../../components/UploadZone";
import AnalysisResult from "../../../../components/AnalysisResult";
import GenerationProgress from "../../../../components/GenerationProgress";
import OutputRow from "../../../../components/OutputRow";
import DownloadAllBar from "../../../../components/DownloadAllBar";
import { Loader2, RefreshCw } from "lucide-react";

export default function WeekPage() {
  const params = useParams();
  const studentId = decodeURIComponent(params.studentId);
  const courseCode = decodeURIComponent(params.courseCode);
  const weekNumber = decodeURIComponent(params.weekNumber);

  // Data
  const [outputs, setOutputs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Upload/analyze flow
  const [files, setFiles] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [analyzeError, setAnalyzeError] = useState(null);

  // Generation flow
  const [generatingTopic, setGeneratingTopic] = useState(null);
  const [generationStatus, setGenerationStatus] = useState(null);
  const [generatedTopics, setGeneratedTopics] = useState(new Set());

  // Re-upload mode
  const [showUpload, setShowUpload] = useState(false);

  // Course config (for tutor/notebookLM URLs)
  const [courseConfig, setCourseConfig] = useState(null);

  // Load existing outputs
  const loadOutputs = useCallback(() => {
    setLoading(true);
    setError(null);
    getOutputs(studentId, courseCode, weekNumber)
      .then((data) => {
        const list = Array.isArray(data) ? data : data.topics || [];
        setOutputs(list.length > 0 ? list : null);
      })
      .catch(() => {
        setOutputs(null);
      })
      .finally(() => setLoading(false));
  }, [studentId, courseCode, weekNumber]);

  useEffect(() => {
    loadOutputs();
  }, [loadOutputs]);

  // Fetch course config for tutor/notebookLM URLs
  useEffect(() => {
    getCourses(studentId).then((data) => {
      const list = Array.isArray(data) ? data : data.courses || [];
      const match = list.find(
        (c) => (c.course_code || c.code || c.name) === courseCode
      );
      if (match) setCourseConfig(match);
    }).catch(() => {});
  }, [studentId, courseCode]);

  // Handle file selection
  const handleFilesSelected = (selectedFiles) => {
    setFiles(selectedFiles);
    setAnalysis(null);
    setAnalyzeError(null);
  };

  // Upload & Analyze
  const handleUploadAnalyze = async () => {
    if (files.length === 0) return;
    setAnalyzing(true);
    setAnalyzeError(null);
    setAnalysis(null);

    try {
      const result = await analyzeFiles(studentId, courseCode, weekNumber, files);
      setAnalysis(result);
    } catch (e) {
      // If analyze endpoint doesn't exist, default to single topic
      setAnalysis({
        split: false,
        topics: [{ name: "Week " + weekNumber + " Materials", files: ["all"] }],
      });
    } finally {
      setAnalyzing(false);
    }
  };

  // Generate a topic
  const handleGenerate = async (topicName, topicIndex) => {
    setGeneratingTopic(topicIndex);
    setGenerationStatus("generating_asset");

    try {
      await startGeneration(
        studentId,
        courseCode,
        weekNumber,
        topicName,
        files,
        null,
        (eventType, data) => {
          if (eventType === "status" || eventType === "message") {
            setGenerationStatus(data.status || data.step || eventType);
          }
          if (data.status === "done" || eventType === "done") {
            setGeneratedTopics((prev) => new Set([...prev, topicName]));
            setGeneratingTopic(null);
            setGenerationStatus(null);
            // Check if all topics generated
            if (analysis) {
              const allDone = analysis.topics.every(
                (t) => t.name === topicName || generatedTopics.has(t.name)
              );
              if (allDone || !analysis.split) {
                // Reload outputs
                setTimeout(loadOutputs, 1000);
              }
            }
          }
        }
      );
    } catch (e) {
      setGeneratingTopic(null);
      setGenerationStatus(null);
      setAnalyzeError(e.message);
    }
  };

  // Determine page state
  const hasOutputs = outputs && outputs.length > 0;
  const showUploadState = !hasOutputs || showUpload;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header
          backHref={`/${encodeURIComponent(studentId)}/${encodeURIComponent(courseCode)}`}
          backLabel={courseCode.replace(/_/g, " ")}
        />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 text-accent-purple animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        backHref={`/${encodeURIComponent(studentId)}/${encodeURIComponent(courseCode)}`}
        backLabel={courseCode.replace(/_/g, " ")}
      />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold text-foreground mb-1">
          Week {weekNumber}
        </h1>
        <p className="text-text-muted text-sm mb-8">
          {courseCode.replace(/_/g, " ")}
        </p>

        {/* Upload State */}
        {showUploadState && (
          <div>
            <UploadZone
              onFilesSelected={handleFilesSelected}
              disabled={analyzing || generatingTopic !== null}
            />

            {files.length > 0 && !analysis && !analyzing && (
              <button
                onClick={handleUploadAnalyze}
                className="mt-4 w-full bg-accent-purple text-background font-semibold text-sm py-3 rounded-lg hover:brightness-110 transition-all"
              >
                Upload & Analyze
              </button>
            )}

            {analyzing && (
              <div className="flex items-center justify-center gap-2 mt-6 py-4">
                <Loader2 className="w-4 h-4 text-accent-purple animate-spin" />
                <span className="text-text-muted text-sm">Analyzing materials...</span>
              </div>
            )}

            {analyzeError && (
              <p className="text-red-400 text-sm mt-4">{analyzeError}</p>
            )}

            {analysis && (
              <AnalysisResult
                analysis={analysis}
                generatedTopics={generatedTopics}
                generatingTopic={generatingTopic}
                onGenerate={handleGenerate}
              />
            )}

            {generatingTopic !== null && generationStatus && (
              <GenerationProgress currentStatus={generationStatus} />
            )}
          </div>
        )}

        {/* Output State */}
        {hasOutputs && !showUpload && (
          <div>
            {outputs.map((topic) => (
              <div key={topic.topic_name} className="mb-8">
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  {topic.topic_name}
                </h2>
                <div className="space-y-3">
                  {(topic.files || []).map((file) => {
                    let type = "learning_asset";
                    let description = "";
                    let actionLabel = "Download .txt";
                    let actionStyle = "purple";
                    let actionUrl = null;
                    let onAction = null;

                    if (
                      file.type === "learning_asset" ||
                      file.name?.includes("learning_asset")
                    ) {
                      type = "learning_asset";
                      description =
                        "Paste into ChatGPT to start your tutoring session";
                      actionLabel = "Download .txt";
                      onAction = () =>
                        downloadFile(file.download_url, file.name);
                    } else if (
                      file.type === "podcast" ||
                      file.name?.includes("podcast")
                    ) {
                      type = "podcast";
                      description =
                        "Paste into NotebookLM to generate your audio episode";
                      actionLabel = "Download .txt";
                      onAction = () =>
                        downloadFile(file.download_url, file.name);
                    } else if (
                      file.type === "consolidation_questions" ||
                      file.name?.includes("consolidation_questions")
                    ) {
                      type = "consolidation_questions";
                      description =
                        "Your notetaking template for this topic";
                      if (file.google_doc_url) {
                        actionLabel = "Open Google Doc";
                        actionStyle = "blue";
                        actionUrl = file.google_doc_url;
                      } else {
                        actionLabel = "Download";
                        onAction = () =>
                          downloadFile(file.download_url, file.name);
                      }
                    }

                    return (
                      <OutputRow
                        key={file.name}
                        type={type}
                        name={file.name}
                        description={description}
                        actionLabel={actionLabel}
                        actionStyle={actionStyle}
                        actionUrl={actionUrl}
                        onAction={onAction}
                      />
                    );
                  })}
                </div>

                <DownloadAllBar
                  onDownloadAll={() =>
                    downloadAll(
                      (topic.files || []).filter((f) => f.download_url)
                    )
                  }
                />
              </div>
            ))}

            {/* Divider before launch buttons */}
            {(courseConfig?.tutor_url || courseConfig?.notebooklm_url) && (
              <div className="border-t border-border my-4" />
            )}

            {/* Launch buttons */}
            <div className="space-y-3 mb-4">
              {courseConfig?.tutor_url && (
                <OutputRow
                  type="tutor"
                  name="Open Tutor"
                  description="Launch your ChatGPT tutor in a new window"
                  actionLabel="Launch"
                  actionStyle="green"
                  actionUrl={courseConfig.tutor_url}
                />
              )}

              {courseConfig?.notebooklm_url && (
                <OutputRow
                  type="notebooklm"
                  name="Open NotebookLM"
                  description="Launch NotebookLM in a new window"
                  actionLabel="Launch"
                  actionStyle="green"
                  actionUrl={courseConfig.notebooklm_url}
                />
              )}
            </div>

            {/* Re-upload button */}
            <div className="text-center mt-8">
              <button
                onClick={() => setShowUpload(true)}
                className="flex items-center gap-2 mx-auto text-sm text-text-dim border border-border px-4 py-2 rounded-lg hover:border-border-hover hover:text-text-muted transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Re-upload materials & regenerate
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
