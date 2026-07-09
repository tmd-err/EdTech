"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Plus, Trash2, Sparkles, Edit2, X, Save } from "lucide-react";
import { ExamService } from "@/services/exams";
import {
  ExamEntity,
  QuestionEntity,
  QuestionType,
} from "@/types/exams";

export default function ExamBuilderPage() {
  const params = useParams();
  const examId = Number(params.id);

  const [exam, setExam] = useState<ExamEntity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [aiDocument, setAiDocument] = useState<File | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiQuestionCount, setAiQuestionCount] = useState(5);
  const [aiChoiceCount, setAiChoiceCount] = useState(4);
  const [aiQuestionTypes, setAiQuestionTypes] = useState<string[]>(['mcq', 'true_false']);

  const handleToggleAiType = (type: string) => {
    setAiQuestionTypes(prev => {
      const newTypes = prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type];
      return newTypes.length === 0 ? prev : newTypes; // Prevent unchecking both
    });
  };

  const handleAiGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if ((!aiTopic.trim() && !aiDocument) || !exam) return;

    setAiGenerating(true);
    try {
      const formData = new FormData();
      formData.append('count', String(aiQuestionCount));
      formData.append('choice_count', String(aiChoiceCount));
      aiQuestionTypes.forEach(type => formData.append('question_types[]', type));
      if (aiTopic.trim()) formData.append('topic', aiTopic);
      if (aiDocument) formData.append('document', aiDocument);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/teacher/exams/${exam.id}/ai-generate-questions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      const data = await response.json();
      if (!response.ok || data.status === 'error') {
        throw new Error(data.message || 'Failed to generate AI questions');
      }
      setAiTopic("");
      setAiDocument(null);
      await fetchExam();
    } catch (err: any) {
      alert(err.message || "Error during AI generation.");
    } finally {
      setAiGenerating(false);
    }
  };
  const [questionForm, setQuestionForm] = useState({
    content: "",
    type: "mcq" as QuestionType,
    points: 1,
    multiple_choices: false,
  });

  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);
  const [editQuestionForm, setEditQuestionForm] = useState({ content: "", points: 1 });

  const [editingChoiceId, setEditingChoiceId] = useState<number | null>(null);
  const [editChoiceForm, setEditChoiceForm] = useState({ content: "", is_correct: false });

  const [choiceForms, setChoiceForms] = useState<
    Record<number, { content: string; is_correct: boolean }>
  >({});

  const isEditable = exam?.status === "draft";

  const fetchExam = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await ExamService.get(examId);
      setExam(response.data);
    } catch (err: any) {
      setError(err.message || "Failed to load exam.");
    } finally {
      setLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    if (!Number.isNaN(examId)) fetchExam();
  }, [examId, fetchExam]);

  const handleTogglePublish = async () => {
    if (!exam) return;
    setActionLoading(true);
    try {
      await ExamService.togglePublish(exam.id);
      await fetchExam();
    } catch (err: any) {
      alert(err.message || "Failed to update publish status.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!exam || !isEditable) return;

    setActionLoading(true);
    try {
      await ExamService.addQuestion(exam.id, questionForm);
      setQuestionForm({
        content: "",
        type: "mcq",
        points: 1,
        multiple_choices: false,
      });
      await fetchExam();
    } catch (err: any) {
      alert(err.message || "Failed to add question.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteQuestion = async (question: QuestionEntity) => {
    if (!exam || !isEditable) return;
    if (!confirm("Delete this question and all its choices?")) return;

    setActionLoading(true);
    try {
      await ExamService.removeQuestion(exam.id, question.id);
      await fetchExam();
    } catch (err: any) {
      alert(err.message || "Failed to delete question.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditQuestionClick = (question: QuestionEntity) => {
    setEditingQuestionId(question.id);
    setEditQuestionForm({ content: question.content, points: question.points });
  };

  const handleUpdateQuestion = async (question: QuestionEntity) => {
    if (!exam || !isEditable) return;
    setActionLoading(true);
    try {
      await ExamService.updateQuestion(exam.id, question.id, {
        ...question,
        content: editQuestionForm.content,
        points: editQuestionForm.points
      } as any);
      setEditingQuestionId(null);
      await fetchExam();
    } catch (err: any) {
      alert(err.message || "Failed to update question.");
    } finally {
      setActionLoading(false);
    }
  };

  const getChoiceForm = (questionId: number) =>
    choiceForms[questionId] ?? { content: "", is_correct: false };

  const setChoiceForm = (
    questionId: number,
    value: { content: string; is_correct: boolean }
  ) => {
    setChoiceForms((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleAddChoice = async (e: FormEvent, question: QuestionEntity) => {
    e.preventDefault();
    if (!isEditable) return;

    const form = getChoiceForm(question.id);
    if (!form.content.trim()) return;

    setActionLoading(true);
    try {
      await ExamService.addChoice(question.id, form);
      setChoiceForm(question.id, { content: "", is_correct: false });
      await fetchExam();
    } catch (err: any) {
      alert(err.message || "Failed to add choice.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteChoice = async (
    question: QuestionEntity,
    choiceId: number
  ) => {
    if (!isEditable) return;

    setActionLoading(true);
    try {
      await ExamService.removeChoice(question.id, choiceId);
      await fetchExam();
    } catch (err: any) {
      alert(err.message || "Failed to delete choice.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditChoiceClick = (choice: any) => {
    setEditingChoiceId(choice.id);
    setEditChoiceForm({ content: choice.content, is_correct: choice.is_correct });
  };

  const handleUpdateChoice = async (questionId: number, choiceId: number) => {
    if (!isEditable) return;
    setActionLoading(true);
    try {
      await ExamService.updateChoice(questionId, choiceId, editChoiceForm);
      setEditingChoiceId(null);
      await fetchExam();
    } catch (err: any) {
      alert(err.message || "Failed to update choice.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading exam builder...</p>;
  }

  if (error || !exam) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-red-600">{error || "Exam not found."}</p>
        <Link href="/teacher/exams" className="text-sm text-blue-600 hover:underline">
          ← Back to exams
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href="/teacher/exams"
              className="text-xs text-slate-500 hover:text-slate-700"
            >
              ← Back to exams
            </Link>
            <h1 className="mt-2 text-xl font-bold text-slate-900 dark:text-zinc-50">
              {exam.title}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Duration: {exam.duration} min · Subject:{" "}
              {exam.subject?.name ?? `#${exam.subject_id}`} · Status:{" "}
              <span className="font-semibold uppercase">{exam.status}</span>
            </p>
          </div>

          {["draft", "published"].includes(exam.status) && (
            <button
              onClick={handleTogglePublish}
              disabled={actionLoading}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900"
            >
              {exam.status === "draft" ? "Publish" : "Unpublish"}
            </button>
          )}
        </div>

        {!isEditable && (
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">
            This exam is read-only. Only draft exams can be edited.
          </p>
        )}
      </div>

      <div className="space-y-4">
        {(exam.questions ?? []).map((question, index) => {
          const choiceForm = getChoiceForm(question.id);

          return (
            <div
              key={question.id}
              className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                {editingQuestionId === question.id ? (
                  <div className="flex-1 mr-4">
                    <input
                      type="text"
                      className="w-full mb-2 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                      value={editQuestionForm.content}
                      onChange={(e) => setEditQuestionForm({ ...editQuestionForm, content: e.target.value })}
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        className="w-20 rounded-lg border border-slate-200 px-3 py-1 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                        value={editQuestionForm.points}
                        onChange={(e) => setEditQuestionForm({ ...editQuestionForm, points: Number(e.target.value) })}
                      />
                      <span className="text-xs text-slate-500">pt</span>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
                      Q{index + 1}. {question.content}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {question.type.toUpperCase()} · {question.points} pt
                      {question.multiple_choices ? " · multiple correct" : ""}
                    </p>
                  </div>
                )}

                {isEditable && (
                  <div className="flex items-center gap-2 shrink-0">
                    {editingQuestionId === question.id ? (
                      <>
                        <button
                          onClick={() => handleUpdateQuestion(question)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1 rounded-lg border border-green-200 px-2 py-1 text-xs text-green-600 hover:bg-green-50 dark:border-green-900"
                        >
                          <Save className="h-3.5 w-3.5" />
                          Save
                        </button>
                        <button
                          onClick={() => setEditingQuestionId(null)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-zinc-800 dark:text-slate-300"
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEditQuestionClick(question)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 dark:border-blue-900"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(question)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50 dark:border-red-900"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Del
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2">
                {(question.choices ?? []).map((choice) => (
                  <div
                    key={choice.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-zinc-900"
                  >
                    <div className="flex items-center gap-2 flex-1 mr-4">
                      <span
                        className={
                          (editingChoiceId === choice.id ? editChoiceForm.is_correct : choice.is_correct)
                            ? "text-green-600 dark:text-green-400"
                            : "text-slate-400"
                        }
                      >
                        {(editingChoiceId === choice.id ? editChoiceForm.is_correct : choice.is_correct) ? "●" : "○"}
                      </span>
                      {editingChoiceId === choice.id ? (
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            type="text"
                            className="w-full flex-1 rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                            value={editChoiceForm.content}
                            onChange={(e) => setEditChoiceForm({ ...editChoiceForm, content: e.target.value })}
                          />
                          <label className="inline-flex items-center gap-1 text-[10px] text-slate-500 whitespace-nowrap">
                            <input
                              type="checkbox"
                              checked={editChoiceForm.is_correct}
                              onChange={(e) => setEditChoiceForm({ ...editChoiceForm, is_correct: e.target.checked })}
                            />
                            Correct
                          </label>
                        </div>
                      ) : (
                        <>
                          <span>{choice.content}</span>
                          {choice.is_correct && (
                            <Check className="h-3.5 w-3.5 text-green-600" />
                          )}
                        </>
                      )}
                    </div>

                    {isEditable && (
                      <div className="flex items-center gap-3 shrink-0">
                        {editingChoiceId === choice.id ? (
                          <>
                            <button
                              onClick={() => handleUpdateChoice(question.id, choice.id)}
                              disabled={actionLoading}
                              className="text-xs font-semibold text-green-600 hover:underline"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingChoiceId(null)}
                              disabled={actionLoading}
                              className="text-xs text-slate-500 hover:underline"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEditChoiceClick(choice)}
                              disabled={actionLoading}
                              className="text-xs font-semibold text-blue-600 hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteChoice(question, choice.id)}
                              disabled={actionLoading}
                              className="text-xs font-semibold text-red-600 hover:underline"
                            >
                              Del
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {isEditable && (
                <form
                  onSubmit={(e) => handleAddChoice(e, question)}
                  className="mt-4 flex flex-wrap items-end gap-2 border-t border-slate-100 pt-4 dark:border-zinc-900"
                >
                  <input
                    value={choiceForm.content}
                    onChange={(e) =>
                      setChoiceForm(question.id, {
                        ...choiceForm,
                        content: e.target.value,
                      })
                    }
                    placeholder="Choice text"
                    className="min-w-[200px] flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={choiceForm.is_correct}
                      onChange={(e) =>
                        setChoiceForm(question.id, {
                          ...choiceForm,
                          is_correct: e.target.checked,
                        })
                      }
                    />
                    Correct
                  </label>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-zinc-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add choice
                  </button>
                </form>
              )}
            </div>
          );
        })}
      </div>

      {isEditable && (
        <form
          onSubmit={handleAddQuestion}
          className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 p-5 space-y-4"
        >
          <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-50">
            + Add Question
          </h2>

          <textarea
            required
            value={questionForm.content}
            onChange={(e) =>
              setQuestionForm({ ...questionForm, content: e.target.value })
            }
            placeholder="Question text"
            rows={2}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
          />

          <div className="flex flex-wrap items-end gap-3">
            <label className="space-y-1">
              <span className="text-xs text-slate-500">Type</span>
              <select
                value={questionForm.type}
                onChange={(e) =>
                  setQuestionForm({
                    ...questionForm,
                    type: e.target.value as QuestionType,
                  })
                }
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              >
                <option value="mcq">MCQ</option>
                <option value="true_false">True / False</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-xs text-slate-500">Points</span>
              <input
                type="number"
                min={0.5}
                step="0.5"
                value={questionForm.points}
                onChange={(e) =>
                  setQuestionForm({
                    ...questionForm,
                    points: Number(e.target.value),
                  })
                }
                className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>

            {questionForm.type === "mcq" && (
              <label className="inline-flex items-center gap-1.5 pb-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={questionForm.multiple_choices}
                  onChange={(e) =>
                    setQuestionForm({
                      ...questionForm,
                      multiple_choices: e.target.checked,
                    })
                  }
                />
                Multiple correct answers
              </label>
            )}

            <button
              type="submit"
              disabled={actionLoading}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900"
            >
              Add question
            </button>
          </div>
        </form>
      )}

      {isEditable && (
        <form
          onSubmit={handleAiGenerate}
          className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-900/10 p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-50">
              Generate Questions with AI
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Enter a topic or upload a document (.txt, .pdf) and configure how many questions and choices our AI should generate for you.
          </p>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="flex-1 w-full space-y-3">
                <div className="flex items-center gap-3">
                  <label className="block space-y-1 flex-1">
                    <span className="text-xs text-slate-500 font-medium">Questions to Generate</span>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={aiQuestionCount}
                      onChange={(e) => setAiQuestionCount(Number(e.target.value))}
                      className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm dark:border-blue-900 dark:bg-zinc-950 focus:border-blue-500"
                    />
                  </label>
                  <label className="block space-y-1 flex-1">
                    <span className="text-xs text-slate-500 font-medium">Choices per Question</span>
                    <input
                      type="number"
                      min="2"
                      max="6"
                      value={aiChoiceCount}
                      onChange={(e) => setAiChoiceCount(Number(e.target.value))}
                      className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm dark:border-blue-900 dark:bg-zinc-950 focus:border-blue-500"
                      disabled={aiQuestionTypes.length === 1 && aiQuestionTypes[0] === 'true_false'}
                    />
                  </label>
                </div>

                <div className="flex items-center gap-4 mt-1 bg-white dark:bg-zinc-900 p-2.5 rounded-lg border border-blue-100 dark:border-blue-900/50 shadow-sm">
                  <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Format:</span>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input 
                      type="checkbox" 
                      className="accent-blue-600 w-4 h-4"
                      checked={aiQuestionTypes.includes('mcq')}
                      onChange={() => handleToggleAiType('mcq')}
                    />
                    <span className="text-slate-600 dark:text-zinc-400 font-medium">QCM</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input 
                      type="checkbox" 
                      className="accent-blue-600 w-4 h-4"
                      checked={aiQuestionTypes.includes('true_false')}
                      onChange={() => handleToggleAiType('true_false')}
                    />
                    <span className="text-slate-600 dark:text-zinc-400 font-medium">Vrai / Faux</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
              <div className="flex-1 space-y-3">

              <label className="block space-y-1">
                <span className="text-xs text-slate-500 font-medium">Topic (e.g. "Photosynthesis")</span>
                <input
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="What should the questions be about?"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                  disabled={aiGenerating || actionLoading}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-slate-500 font-medium">Or upload a reference document (max 5MB)</span>
                <input
                  type="file"
                  accept=".txt,.pdf"
                  onChange={(e) => setAiDocument(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/30 dark:file:text-blue-400"
                  disabled={aiGenerating || actionLoading}
                />
              </label>
            </div>

              <button
                type="submit"
                disabled={aiGenerating || actionLoading || (!aiTopic.trim() && !aiDocument)}
                className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2 h-10 shrink-0"
              >
                {aiGenerating ? (
                  <>
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Generating...
                  </>
                ) : (
                  "🪄 Generate with AI"
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}