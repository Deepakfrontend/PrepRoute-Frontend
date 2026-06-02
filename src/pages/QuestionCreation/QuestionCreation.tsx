import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Shell from "../../components/layout/Shell";
import { bulkCreateQuestions } from "../../api/question.api";
import { getTestById, updateTest } from "../../services/test.services";
import { useTestStore } from "../../store/testStore";
import type { QuestionDraft } from "../../types/question.types";
import type { Test } from "../../types/test.type";
import { questionSchema, type QuestionFormData } from "./question.schema";

export default function QuestionCreation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const testData = useTestStore((state) => state.testData);
  const questions = useTestStore((state) => state.questions);
  const addQuestion = useTestStore((state) => state.addQuestion);
  const updateQuestion = useTestStore((state) => state.updateQuestion);
  const removeQuestion = useTestStore((state) => state.removeQuestion);
  const [test, setTest] = useState<Test | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      difficulty: "easy",
      correct_option: "option1",
    },
  });

  useEffect(() => {
    if (!id) {
      return;
    }

    getTestById(id)
      .then(setTest)
      .catch(() => toast.error("Unable to load test details"));
  }, [id]);

  const summary = {
    name: testData?.testName || test?.name || "Chapter 1",
    subject: testData?.subjectName || labelFromValue(test?.subject) || "-",
    topics: testData?.topicNames || labelsFromList(test?.topics),
    subTopics: testData?.subTopicNames || labelsFromList(test?.sub_topics),
    difficulty: testData?.difficulty || test?.difficulty || "easy",
    duration: testData?.duration || test?.total_time || 60,
    totalQuestions: testData?.totalQuestions || test?.total_questions || 50,
    totalMarks: testData?.totalMarks || test?.total_marks || 250,
  };

  const onSubmit = (data: QuestionFormData) => {
    const draft: QuestionDraft = {
      id: editingId || crypto.randomUUID(),
      type: "mcq",
      question: data.question,
      option1: data.option1,
      option2: data.option2,
      option3: data.option3,
      option4: data.option4,
      correct_option: data.correct_option,
      explanation: data.explanation,
      difficulty: data.difficulty,
      topic: data.topic,
      sub_topic: data.sub_topic,
      media_url: data.media_url,
    };

    if (editingId) {
      updateQuestion(draft);
      toast.success("Question updated");
    } else {
      addQuestion(draft);
      toast.success("Question added");
    }

    setEditingId(null);
    reset({
      question: "",
      option1: "",
      option2: "",
      option3: "",
      option4: "",
      correct_option: "option1",
      difficulty: "easy",
      explanation: "",
      topic: "",
      sub_topic: "",
      media_url: "",
    });
  };

  const handleEdit = (question: QuestionDraft) => {
    setEditingId(question.id);
    reset(question);
  };

  const handleContinue = async () => {
    if (!id) {
      return;
    }

    if (questions.length === 0) {
      toast.error("Add at least one question");
      return;
    }

    setSaving(true);
    try {
      const created = await bulkCreateQuestions(
        questions.map((question) => ({
          ...toQuestionPayload(question),
          test_id: id,
        }))
      );
      await updateTest(id, {
        questions: created.map((question) => question.id),
        total_questions: questions.length,
      });
      toast.success("Questions saved");
      navigate(`/tests/${id}/publish`);
    } catch {
      toast.error("Unable to save questions");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Shell>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-slate-500">
          Test Creation <span className="mx-2">/</span> Create Test
          <span className="mx-2">/</span> Chapter Wise
        </p>
        <button
          type="button"
          onClick={() => navigate(`/tests/${id}/publish`)}
          className="h-12 rounded-lg bg-blue-500 px-12 font-semibold text-white"
        >
          Publish
        </button>
      </div>

      <TestSummary summary={summary} onEdit={() => navigate(`/tests/${id}/edit`)} />

      <div className="mt-8 grid gap-8 xl:grid-cols-[260px_1fr]">
        <aside className="rounded-lg border border-slate-200 p-4">
          <div className="mb-5 flex items-center justify-between">
            <span className="font-semibold">Question creation</span>
            <span className="text-blue-500">&lt;&lt;</span>
          </div>
          <p className="mb-4 text-slate-600">
            Total Questions . {summary.totalQuestions}
          </p>
          <div className="space-y-3">
            {questions.length === 0 ? (
              <p className="text-sm text-slate-400">No questions added yet</p>
            ) : (
              questions.map((question, index) => (
                <button
                  key={question.id}
                  type="button"
                  onClick={() => handleEdit(question)}
                  className="flex w-full items-center justify-between rounded-lg border border-emerald-200 px-4 py-2 text-left text-sm text-emerald-700"
                >
                  Question {index + 1}
                  <span>&gt;</span>
                </button>
              ))
            )}
          </div>
        </aside>

        <section>
          <div className="mb-7 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-slate-900">
              Question {editingId ? "Edit" : questions.length + 1}
              <span className="text-slate-400">/{summary.totalQuestions}</span>
            </h1>
            <button
              type="button"
              onClick={() => reset()}
              className="text-red-400"
            >
              Delete All Edits
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <Field label="Question" error={errors.question?.message}>
              <textarea
                className="min-h-40 w-full rounded-lg border border-slate-200 p-4 outline-none focus:border-blue-400"
                placeholder="Type here"
                {...register("question")}
              />
            </Field>

            <div>
              <h2 className="mb-4 font-semibold">Type the options below</h2>
              <div className="space-y-4">
                {(["option1", "option2", "option3", "option4"] as const).map(
                  (option, index) => (
                    <div key={option} className="flex items-center gap-4">
                      <input
                        type="radio"
                        value={option}
                        {...register("correct_option")}
                      />
                      <input
                        className="field"
                        placeholder={`Type Option ${index + 1} here`}
                        {...register(option)}
                      />
                    </div>
                  )
                )}
              </div>
            </div>

            <Field label="Add Solution" error={errors.explanation?.message}>
              <textarea
                className="min-h-36 w-full rounded-lg border border-slate-200 p-4 outline-none focus:border-blue-400"
                placeholder="Type here"
                {...register("explanation")}
              />
            </Field>

            <div className="grid gap-6">
              <h2 className="font-semibold">Question settings</h2>
              <select className="field" {...register("difficulty")}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="difficult">Difficult</option>
              </select>
              <input className="field" placeholder="Topic" {...register("topic")} />
              <input
                className="field"
                placeholder="Sub-topic"
                {...register("sub_topic")}
              />
              <input
                className="field"
                placeholder="Media URL"
                {...register("media_url")}
              />
            </div>

            <div className="flex flex-wrap justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="h-12 rounded-lg bg-red-400 px-7 font-semibold text-white"
              >
                Exit Test Creation
              </button>
              <div className="flex gap-4">
                {editingId ? (
                  <button
                    type="button"
                    onClick={() => {
                      removeQuestion(editingId);
                      setEditingId(null);
                      reset();
                    }}
                    className="h-12 rounded-lg border border-red-200 px-8 font-semibold text-red-600"
                  >
                    Delete
                  </button>
                ) : null}
                <button
                  type="submit"
                  className="h-12 rounded-lg border border-blue-200 px-8 font-semibold text-blue-700"
                >
                  {editingId ? "Update Question" : "Add Another Question"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleContinue}
                  className="h-12 rounded-lg bg-blue-500 px-12 font-semibold text-white disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Next"}
                </button>
              </div>
            </div>
          </form>
        </section>
      </div>
    </Shell>
  );
}

function toQuestionPayload(question: QuestionDraft) {
  return {
    type: question.type,
    question: question.question,
    option1: question.option1,
    option2: question.option2,
    option3: question.option3,
    option4: question.option4,
    correct_option: question.correct_option,
    explanation: question.explanation,
    difficulty: question.difficulty,
    topic: question.topic,
    sub_topic: question.sub_topic,
    media_url: question.media_url,
  };
}

function labelFromValue(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (value && typeof value === "object" && "name" in value) {
    return String((value as { name: string }).name);
  }

  return "";
}

function labelsFromList(values: unknown): string[] {
  if (!Array.isArray(values)) {
    return [];
  }

  return values.map(labelFromValue).filter(Boolean);
}

interface SummaryData {
  name: string;
  subject: string;
  topics: string[];
  subTopics: string[];
  difficulty: string;
  duration: number;
  totalQuestions: number;
  totalMarks: number;
}

function TestSummary({
  summary,
  onEdit,
}: {
  summary: SummaryData;
  onEdit: () => void;
}) {
  return (
    <div className="rounded-lg border border-slate-200 p-6">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <span className="rounded-full bg-amber-500 px-4 py-1 text-sm text-white">
            Chapter Wise
          </span>
          <div className="mt-5 flex items-center gap-3">
            <h2 className="text-xl font-bold">{summary.name}</h2>
            <span className="rounded-lg bg-teal-500 px-5 py-1 text-white capitalize">
              {summary.difficulty}
            </span>
          </div>
        </div>
        <button type="button" onClick={onEdit} className="text-blue-500">
          Edit
        </button>
      </div>
      <div className="grid gap-3 text-slate-600 sm:grid-cols-[140px_1fr]">
        <span>Subject</span>
        <span>: {summary.subject}</span>
        <span>Topic</span>
        <span>: {summary.topics.join(", ") || "-"}</span>
        <span>Sub Topic</span>
        <span>: {summary.subTopics.join(", ") || "-"}</span>
      </div>
      <div className="mt-5 flex flex-wrap justify-end gap-4 text-slate-600">
        <span>{summary.duration} Min</span>
        <span>{summary.totalQuestions} Q's</span>
        <span>{summary.totalMarks} Marks</span>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, error, children }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-3 block font-semibold text-slate-900">{label}</span>
      {children}
      {error ? <span className="mt-2 block text-sm text-red-500">{error}</span> : null}
    </label>
  );
}
