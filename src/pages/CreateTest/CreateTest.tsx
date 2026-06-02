import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Shell from "../../components/layout/Shell";
import {
  createTest,
  getSubjects,
  getSubTopicsByTopic,
  getTopicsBySubject,
} from "../../services/test.services";
import { useTestStore } from "../../store/testStore";
import type { Subject, SubTopic, TestPayload, Topic } from "../../types/test.type";
import { createTestSchema, type CreateTestFormData } from "./createTest.schema";

const testTypes = [
  { label: "Chapter Wise", value: "chapterwise" },
  { label: "PYQ", value: "pyq" },
  { label: "Mock Test", value: "mock" },
];

export default function CreateTest() {
  const navigate = useNavigate();
  const setTestData = useTestStore((state) => state.setTestData);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateTestFormData>({
    resolver: zodResolver(createTestSchema),
    defaultValues: {
      testType: "chapterwise",
      difficulty: "easy",
      topics: [],
      subTopics: [],
      duration: 60,
      totalQuestions: 50,
      totalMarks: 250,
      correctMarks: 5,
      wrongMarks: -1,
      unattemptedMarks: 0,
    },
  });

  const selectedSubject = watch("subject");
  const selectedTopics = watch("topics") || [];
  const selectedSubTopics = watch("subTopics") || [];
  const selectedTopicKey = selectedTopics.join("|");
  const totalQuestions = watch("totalQuestions") || 0;
  const correctMarks = watch("correctMarks") || 0;

  const totalMarks = useMemo(
    () => Number(totalQuestions) * Number(correctMarks),
    [correctMarks, totalQuestions]
  );

  useEffect(() => {
    getSubjects()
      .then(setSubjects)
      .catch(() => toast.error("Unable to load subjects"));
  }, []);

  useEffect(() => {
    if (!selectedSubject) {
      setTopics([]);
      setSubTopics([]);
      return;
    }

    setValue("topics", []);
    setValue("subTopics", []);
    getTopicsBySubject(selectedSubject)
      .then(setTopics)
      .catch(() => toast.error("Unable to load topics"));
  }, [selectedSubject, setValue]);

  useEffect(() => {
    const topicIds = selectedTopicKey ? selectedTopicKey.split("|") : [];

    if (topicIds.length === 0) {
      setSubTopics([]);
      return;
    }

    Promise.all(topicIds.map((topicId) => getSubTopicsByTopic(topicId)))
      .then((groups) => setSubTopics(groups.flat()))
      .catch(() => toast.error("Unable to load sub-topics"));
  }, [selectedTopicKey]);

  useEffect(() => {
    setValue("totalMarks", totalMarks);
  }, [setValue, totalMarks]);

  const onSubmit = async (data: CreateTestFormData) => {
    const subject = subjects.find((item) => item.id === data.subject);
    const selectedTopicItems = topics.filter((item) => data.topics.includes(item.id));
    const selectedSubTopicItems = subTopics.filter((item) =>
      (data.subTopics || []).includes(item.id)
    );

    const payload: TestPayload = {
      name: data.testName,
      type: data.testType,
      subject: data.subject,
      topics: data.topics,
      sub_topics: data.subTopics || [],
      correct_marks: data.correctMarks,
      wrong_marks: data.wrongMarks,
      unattempt_marks: data.unattemptedMarks,
      difficulty: data.difficulty,
      total_time: data.duration,
      total_marks: data.totalMarks,
      total_questions: data.totalQuestions,
      status: "draft",
    };

    try {
      const test = await createTest(payload);
      setTestData({
        id: test.id,
        testName: data.testName,
        testType: data.testType,
        subjectId: data.subject,
        subjectName: subject?.name || data.subject,
        topicIds: data.topics,
        topicNames: selectedTopicItems.map((item) => item.name),
        subTopicIds: data.subTopics || [],
        subTopicNames: selectedSubTopicItems.map((item) => item.name),
        duration: data.duration,
        difficulty: data.difficulty,
        totalQuestions: data.totalQuestions,
        totalMarks: data.totalMarks,
        correctMarks: data.correctMarks,
        wrongMarks: data.wrongMarks,
        unattemptedMarks: data.unattemptedMarks,
        status: "draft",
      });
      toast.success("Test saved as draft");
      navigate(`/tests/${test.id}/questions`);
    } catch {
      toast.error("Unable to create test");
    }
  };

  return (
    <Shell>
      <div className="mb-8 text-slate-500">
        Test Creation <span className="mx-2">/</span> Create Test
        <span className="mx-2">/</span> Chapter Wise
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="inline-flex rounded-lg border border-slate-200 p-1">
          {testTypes.map((type) => (
            <label key={type.value} className="cursor-pointer">
              <input
                type="radio"
                value={type.value}
                className="peer sr-only"
                {...register("testType")}
              />
              <span className="block rounded-md px-7 py-3 text-slate-400 peer-checked:bg-blue-50 peer-checked:text-blue-700">
                {type.label}
              </span>
            </label>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <Field label="Subject" error={errors.subject?.message}>
            <select className="field" {...register("subject")}>
              <option value="">Choose from Drop-down</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Name of Test" error={errors.testName?.message}>
            <input
              className="field"
              placeholder="Enter name of Test"
              {...register("testName")}
            />
          </Field>

          <Field label="Topic" error={errors.topics?.message}>
            <MultiPicker
              items={topics}
              selected={selectedTopics}
              disabled={!selectedSubject}
              onChange={(values) => setValue("topics", values, { shouldValidate: true })}
              placeholder="Choose from Drop-down"
            />
          </Field>

          <Field label="Sub Topic" error={errors.subTopics?.message}>
            <MultiPicker
              items={subTopics}
              selected={selectedSubTopics}
              disabled={selectedTopics.length === 0}
              onChange={(values) =>
                setValue("subTopics", values, { shouldValidate: true })
              }
              placeholder="Choose from Drop-down"
            />
          </Field>

          <Field label="Duration (Minutes)" error={errors.duration?.message}>
            <input
              className="field"
              type="number"
              placeholder="Enter the time"
              {...register("duration", { valueAsNumber: true })}
            />
          </Field>

          <Field label="Test Difficulty Level" error={errors.difficulty?.message}>
            <div className="flex h-14 items-center justify-between gap-4">
              {["easy", "medium", "difficult"].map((level) => (
                <label key={level} className="flex items-center gap-3 capitalize">
                  <input type="radio" value={level} {...register("difficulty")} />
                  {level}
                </label>
              ))}
            </div>
          </Field>
        </div>

        <div>
          <h2 className="mb-5 text-lg font-semibold text-slate-800">
            Marking Scheme:
          </h2>
          <div className="grid gap-6 md:grid-cols-3 xl:grid-cols-5">
            <Field label="Wrong Answer" error={errors.wrongMarks?.message}>
              <input className="field" type="number" {...register("wrongMarks", { valueAsNumber: true })} />
            </Field>
            <Field label="Unattempted" error={errors.unattemptedMarks?.message}>
              <input
                className="field"
                type="number"
                {...register("unattemptedMarks", { valueAsNumber: true })}
              />
            </Field>
            <Field label="Correct Answer" error={errors.correctMarks?.message}>
              <input className="field" type="number" {...register("correctMarks", { valueAsNumber: true })} />
            </Field>
            <Field label="No of Questions" error={errors.totalQuestions?.message}>
              <input
                className="field"
                type="number"
                placeholder="Ex:50"
                {...register("totalQuestions", { valueAsNumber: true })}
              />
            </Field>
            <Field label="Total Marks" error={errors.totalMarks?.message}>
              <input
                className="field"
                type="number"
                placeholder="Ex:250 Marks"
                {...register("totalMarks", { valueAsNumber: true })}
              />
            </Field>
          </div>
        </div>

        <div className="flex justify-end gap-5 pt-4">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="h-14 min-w-40 rounded-lg bg-slate-50 px-8 text-blue-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-14 min-w-40 rounded-lg bg-blue-500 px-8 font-semibold text-white disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "Next"}
          </button>
        </div>
      </form>
    </Shell>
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
      <span className="mb-3 block text-lg font-semibold text-slate-800">
        {label}
      </span>
      {children}
      {error ? <span className="mt-2 block text-sm text-red-500">{error}</span> : null}
    </label>
  );
}

interface MultiPickerProps {
  items: Array<{ id: string; name: string }>;
  selected: string[];
  disabled: boolean;
  placeholder: string;
  onChange: (values: string[]) => void;
}

function MultiPicker({
  items,
  selected,
  disabled,
  placeholder,
  onChange,
}: MultiPickerProps) {
  const label =
    selected.length === 0
      ? placeholder
      : items
          .filter((item) => selected.includes(item.id))
          .map((item) => item.name)
          .join(", ");

  const toggle = (id: string) => {
    onChange(
      selected.includes(id)
        ? selected.filter((item) => item !== id)
        : [...selected, id]
    );
  };

  return (
    <div className="rounded-lg border border-slate-200">
      <div className="min-h-14 px-4 py-4 text-slate-500">{label}</div>
      {!disabled && items.length > 0 ? (
        <div className="grid gap-2 border-t border-slate-100 p-3 sm:grid-cols-2">
          {items.map((item) => (
            <label key={item.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selected.includes(item.id)}
                onChange={() => toggle(item.id)}
              />
              {item.name}
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}
