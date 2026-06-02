import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Shell from "../../components/layout/Shell";
import { getTestById, updateTest } from "../../services/test.services";

interface EditFormData {
  name: string;
  total_time: number;
  total_marks: number;
  total_questions: number;
  correct_marks: number;
  wrong_marks: number;
  unattempt_marks: number;
  difficulty: string;
}

export default function EditTest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<EditFormData>();

  useEffect(() => {
    if (!id) {
      return;
    }

    getTestById(id)
      .then((test) =>
        reset({
          name: test.name,
          total_time: test.total_time || 60,
          total_marks: test.total_marks || 250,
          total_questions: test.total_questions || 50,
          correct_marks: test.correct_marks || 5,
          wrong_marks: test.wrong_marks || -1,
          unattempt_marks: test.unattempt_marks || 0,
          difficulty: test.difficulty || "easy",
        })
      )
      .catch(() => toast.error("Unable to load test"));
  }, [id, reset]);

  const onSubmit = async (data: EditFormData) => {
    if (!id) {
      return;
    }

    try {
      await updateTest(id, data);
      toast.success("Test updated");
      navigate(`/tests/${id}/questions`);
    } catch {
      toast.error("Unable to update test");
    }
  };

  return (
    <Shell>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold text-slate-800">
            Edit Test creation
          </h1>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="text-3xl text-slate-700"
            aria-label="Close"
          >
            x
          </button>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 p-1">
          <span className="rounded-md bg-blue-50 px-7 py-3 text-blue-700">
            Chapter Wise
          </span>
          <span className="px-7 py-3 text-slate-400">PYQ</span>
          <span className="px-7 py-3 text-slate-400">Mock Test</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <Field label="Subject">
            <input className="field" placeholder="Choose from Drop-down" disabled />
          </Field>
          <Field label="Name of Test">
            <input className="field" placeholder="Enter name of Test" {...register("name")} />
          </Field>
          <Field label="Topic">
            <input className="field" placeholder="Choose from Drop-down" disabled />
          </Field>
          <Field label="Sub Topic">
            <input className="field" placeholder="Choose from Drop-down" disabled />
          </Field>
          <Field label="Duration (Minutes)">
            <input className="field" type="number" {...register("total_time")} />
          </Field>
          <Field label="Test Difficulty Level">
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
            <Field label="Wrong Answer">
              <input className="field" type="number" {...register("wrong_marks")} />
            </Field>
            <Field label="Unattempted">
              <input className="field" type="number" {...register("unattempt_marks")} />
            </Field>
            <Field label="Correct Answer">
              <input className="field" type="number" {...register("correct_marks")} />
            </Field>
            <Field label="No of Questions">
              <input className="field" type="number" {...register("total_questions")} />
            </Field>
            <Field label="Total Marks">
              <input className="field" type="number" {...register("total_marks")} />
            </Field>
          </div>
        </div>

        <div className="flex justify-end gap-5">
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
            {isSubmitting ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </Shell>
  );
}

interface FieldProps {
  label: string;
  children: React.ReactNode;
}

function Field({ label, children }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-3 block text-lg font-semibold text-slate-800">
        {label}
      </span>
      {children}
    </label>
  );
}
