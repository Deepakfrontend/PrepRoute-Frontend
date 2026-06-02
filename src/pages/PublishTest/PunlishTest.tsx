import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Shell from "../../components/layout/Shell";
import { fetchBulkQuestions } from "../../api/question.api";
import { getTestById, updateTest } from "../../services/test.services";
import { useTestStore } from "../../store/testStore";
import type { QuestionDraft } from "../../types/question.types";
import type { Test } from "../../types/test.type";
import { publishSchema, type PublishFormData } from "./publish.schema";

export default function PublishTest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const testData = useTestStore((state) => state.testData);
  const localQuestions = useTestStore((state) => state.questions);
  const clearTest = useTestStore((state) => state.clearTest);
  const [test, setTest] = useState<Test | null>(null);
  const [questions, setQuestions] = useState<QuestionDraft[]>(localQuestions);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, watch } = useForm<PublishFormData>({
    resolver: zodResolver(publishSchema),
    defaultValues: {
      publishType: "now",
      duration: "custom",
      endDate: "",
      endTime: "",
    },
  });

  const publishType = watch("publishType");

  useEffect(() => {
    if (!id) {
      return;
    }

    getTestById(id)
      .then(async (loadedTest) => {
        setTest(loadedTest);
        if (localQuestions.length === 0 && loadedTest.questions?.length) {
          setQuestions(await fetchBulkQuestions(loadedTest.questions));
        }
      })
      .catch(() => toast.error("Unable to load publish preview"));
  }, [id, localQuestions.length]);

  const summary = {
    name: testData?.testName || test?.name || "Chapter 1",
    subject: testData?.subjectName || labelFromValue(test?.subject) || "-",
    topics: testData?.topicNames || labelsFromList(test?.topics),
    subTopics: testData?.subTopicNames || labelsFromList(test?.sub_topics),
    difficulty: testData?.difficulty || test?.difficulty || "easy",
    duration: testData?.duration || test?.total_time || 60,
    totalQuestions: testData?.totalQuestions || test?.total_questions || questions.length,
    totalMarks: testData?.totalMarks || test?.total_marks || 0,
  };

  const onSubmit = async () => {
    if (!id) {
      return;
    }

    setSubmitting(true);
    try {
      await updateTest(id, { status: "live" });
      toast.success("Test published successfully");
      clearTest();
      navigate("/dashboard");
    } catch {
      toast.error("Unable to publish test");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Shell>
      <p className="mb-8 text-slate-500">Test creation</p>
      <div className="mb-6 flex flex-wrap items-center gap-5">
        <h1 className="text-2xl font-semibold text-slate-900">Test created</h1>
        <span className="rounded-lg border border-emerald-300 px-4 py-2 text-emerald-700">
          All {summary.totalQuestions} Questions done
        </span>
      </div>

      <TestSummary summary={summary} onEdit={() => navigate(`/tests/${id}/edit`)} />

      {questions.length > 0 ? (
        <section className="mt-7 rounded-lg border border-slate-200 p-5">
          <h2 className="mb-4 text-lg font-semibold">Preview Questions</h2>
          <div className="space-y-4">
            {questions.map((question, index) => (
              <div key={question.id || index} className="rounded-lg bg-slate-50 p-4">
                <p className="font-semibold">
                  {index + 1}. {question.question}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {[question.option1, question.option2, question.option3, question.option4].map(
                    (option, optionIndex) => (
                      <span
                        key={option}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2"
                      >
                        {optionIndex + 1}. {option}
                      </span>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-8">
        <div className="inline-flex rounded-lg border border-slate-200 p-1">
          <label className="cursor-pointer">
            <input
              type="radio"
              value="now"
              className="peer sr-only"
              {...register("publishType")}
            />
            <span className="block rounded-md px-7 py-3 text-slate-400 peer-checked:bg-blue-50 peer-checked:text-slate-950">
              Publish Now
            </span>
          </label>
          <label className="cursor-pointer">
            <input
              type="radio"
              value="scheduled"
              className="peer sr-only"
              {...register("publishType")}
            />
            <span className="block rounded-md px-7 py-3 text-slate-400 peer-checked:bg-blue-50 peer-checked:text-slate-950">
              Schedule Publish
            </span>
          </label>
        </div>

        {publishType === "scheduled" ? (
          <div>
            <h2 className="mb-5 text-xl font-semibold">Select Date and Time</h2>
            <div className="grid gap-6 lg:grid-cols-2">
              <input className="field" type="date" {...register("endDate")} />
              <input className="field" type="time" {...register("endTime")} />
            </div>
          </div>
        ) : null}

        <div>
          <h2 className="mb-4 text-xl font-semibold">Live Until</h2>
          <p className="mb-7 text-lg text-slate-600">
            Choose how long this test should remain available on the platform.
          </p>
          <div className="grid gap-7 md:grid-cols-2">
            {[
              ["always", "Always Available"],
              ["3weeks", "3 Weeks"],
              ["1week", "1 Week"],
              ["1month", "1 Month"],
              ["2weeks", "2 Weeks"],
              ["custom", "Custom Duration"],
            ].map(([value, label]) => (
              <label key={value} className="flex items-center gap-4">
                <input type="radio" value={value} {...register("duration")} />
                {label}
              </label>
            ))}
          </div>
          <div className="mt-7 grid gap-6 lg:grid-cols-2">
            <input className="field" type="date" {...register("endDate")} />
            <input className="field" type="time" {...register("endTime")} />
          </div>
        </div>

        <div className="flex justify-end gap-5 pt-4">
          <button
            type="button"
            onClick={() => navigate(`/tests/${id}/questions`)}
            className="h-14 min-w-40 rounded-lg bg-slate-50 px-8 text-blue-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-14 min-w-40 rounded-lg bg-blue-500 px-8 font-semibold text-white disabled:opacity-60"
          >
            {submitting ? "Publishing..." : "Confirm"}
          </button>
        </div>
      </form>
    </Shell>
  );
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
