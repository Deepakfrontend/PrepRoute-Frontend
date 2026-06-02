import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Shell from "../../components/layout/Shell";
import { deleteTest, getTests } from "../../services/test.services";
import type { Test } from "../../types/test.type";

function labelFromValue(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (value && typeof value === "object" && "name" in value) {
    return String((value as { name: string }).name);
  }

  return "-";
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const filteredTests = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return tests;
    }

    return tests.filter((test) =>
      [test.name, labelFromValue(test.subject), test.status]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [search, tests]);

  const fetchTests = useCallback(async () => {
    setLoading(true);
    try {
      setTests(await getTests());
    } catch {
      toast.error("Unable to load tests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTests();
  }, [fetchTests]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this test?")) {
      return;
    }

    try {
      await deleteTest(id);
      toast.success("Test deleted");
      fetchTests();
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <Shell>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">Dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">
            Test Management
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate("/tests/create")}
          className="h-12 rounded-lg bg-blue-500 px-6 font-semibold text-white hover:bg-blue-600"
        >
          Create New Test
        </button>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-[1fr_220px_220px]">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by test, subject, or status"
          className="h-12 rounded-lg border border-slate-200 px-4 outline-none focus:border-blue-400"
        />
        <div className="rounded-lg border border-slate-200 px-4 py-3">
          <p className="text-xs uppercase text-slate-400">Total Tests</p>
          <p className="text-xl font-semibold">{tests.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 px-4 py-3">
          <p className="text-xs uppercase text-slate-400">Drafts</p>
          <p className="text-xl font-semibold">
            {tests.filter((test) => test.status !== "live").length}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="grid grid-cols-[1.4fr_1fr_120px_160px_230px] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-500 max-lg:hidden">
          <span>Name</span>
          <span>Subject</span>
          <span>Status</span>
          <span>Created</span>
          <span>Actions</span>
        </div>

        {loading ? (
          <p className="p-6 text-slate-500">Loading tests...</p>
        ) : filteredTests.length === 0 ? (
          <p className="p-6 text-slate-500">No tests found.</p>
        ) : (
          filteredTests.map((test) => (
            <div
              key={test.id}
              className="grid gap-4 border-b border-slate-100 px-5 py-5 last:border-b-0 lg:grid-cols-[1.4fr_1fr_120px_160px_230px] lg:items-center"
            >
              <div>
                <h2 className="font-semibold text-slate-900">{test.name}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {test.total_questions || 0} questions / {test.total_marks || 0} marks
                </p>
              </div>
              <p className="text-slate-600">{labelFromValue(test.subject)}</p>
              <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-sm font-medium capitalize text-blue-700">
                {test.status || "draft"}
              </span>
              <p className="text-sm text-slate-500">
                {test.created_at
                  ? new Date(test.created_at).toLocaleDateString()
                  : "-"}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/tests/${test.id}/edit`)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/tests/${test.id}/questions`)}
                  className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700"
                >
                  Questions
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(test.id)}
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </Shell>
  );
}
