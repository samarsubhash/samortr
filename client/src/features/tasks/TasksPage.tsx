import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Trash2 } from "lucide-react";
import {
  createTaskApi,
  deleteTaskApi,
  listTasksApi,
  updateTaskApi,
} from "@/api/tasks.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { CatNapIcon } from "@/components/ui/SamortrIcons";
import { EmptyState } from "@/components/ui/EmptyState";
import { GaugeBar } from "@/components/ui/GaugeBar";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Task, TaskPriority, TaskStatus } from "@/types";

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  completed: "Completed",
};

const PRIORITY_BADGE: Record<TaskPriority, "outline" | "subtle" | "ink"> = {
  low: "subtle",
  medium: "outline",
  high: "ink",
};

export function TasksPage() {
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [sortBy, setSortBy] = useState<"createdAt" | "dueDate">("createdAt");

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks", statusFilter, priorityFilter, sortBy],
    queryFn: () =>
      listTasksApi({
        status: statusFilter === "all" ? undefined : statusFilter,
        priority: priorityFilter === "all" ? undefined : priorityFilter,
        sort: sortBy,
      }),
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["tasks"] });
    void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const createMutation = useMutation({
    mutationFn: () =>
      createTaskApi({
        title: title.trim(),
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      }),
    onSuccess: () => {
      setTitle("");
      setDueDate("");
      setPriority("medium");
      invalidate();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      updateTaskApi(id, { status }),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTaskApi(id),
    onSuccess: () => {
      setDeleteId(null);
      invalidate();
    },
  });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createMutation.mutate();
  };

  const completedCount = tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="mx-auto max-w-4xl px-5 py-7 md:px-8 md:py-10 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="micro-label">Execution List</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Tasks</h1>
        </div>
        <div className="w-48">
          <GaugeBar
            label="Completed"
            sublabel={`${completedCount}/${tasks.length}`}
            value={completedCount}
            max={Math.max(tasks.length, 1)}
            height="sm"
          />
        </div>
      </header>

      {/* Quick Create Bar */}
      <form
        onSubmit={handleCreate}
        className="widget-card p-3.5 flex flex-wrap items-center gap-2.5"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 min-w-[200px] bg-transparent px-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
          aria-label="Priority"
          className="h-9 rounded-full border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] px-3 text-xs font-medium outline-none"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Due date"
          className="h-9 rounded-full border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] px-3 text-xs outline-none"
        />
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={!title.trim() || createMutation.isPending}
        >
          <Plus className="h-3.5 w-3.5" />
          Add task
        </Button>
      </form>

      {/* Filters & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "todo", "in_progress", "completed"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={[
                "rounded-full border-[1.5px] px-3 py-1 text-[11px] font-medium transition-colors",
                statusFilter === status
                  ? "bg-[var(--bg-ink)] text-[var(--text-inverse)] border-[var(--border-ink)]"
                  : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-ink)]",
              ].join(" ")}
            >
              {status === "all" ? "All" : STATUS_LABELS[status]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | "all")}
            aria-label="Filter by priority"
            className="h-8 rounded-full border-[1.5px] border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs outline-none"
          >
            <option value="all">All priorities</option>
            <option value="high">High priority</option>
            <option value="medium">Medium priority</option>
            <option value="low">Low priority</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "createdAt" | "dueDate")}
            aria-label="Sort tasks"
            className="h-8 rounded-full border-[1.5px] border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs outline-none"
          >
            <option value="createdAt">Newest first</option>
            <option value="dueDate">Due date</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-[var(--radius-lg)]" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<CatNapIcon className="h-7 w-9" />}
          title="No tasks yet"
          description="Add a task above to get started."
        />
      ) : (
        <div className="space-y-2.5">
          {tasks.map((task: Task) => {
            const done = task.status === "completed";
            return (
              <div
                key={task._id}
                className="widget-card px-4 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    aria-label={done ? "Mark incomplete" : "Mark complete"}
                    onClick={() =>
                      updateMutation.mutate({
                        id: task._id,
                        status: done ? "todo" : "completed",
                      })
                    }
                    className={[
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-[1.5px] border-[var(--border-ink)] transition-colors",
                      done
                        ? "bg-[var(--bg-ink)] text-[var(--text-inverse)]"
                        : "bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)]",
                    ].join(" ")}
                  >
                    {done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                  </button>

                  <div className="min-w-0">
                    <p
                      className={[
                        "text-sm font-medium truncate",
                        done ? "line-through text-[var(--text-muted)]" : "",
                      ].join(" ")}
                    >
                      {task.title}
                    </p>
                    {task.dueDate && (
                      <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-wider mt-0.5">
                        Due {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={PRIORITY_BADGE[task.priority]}>{task.priority}</Badge>
                  <select
                    value={task.status}
                    onChange={(e) =>
                      updateMutation.mutate({
                        id: task._id,
                        status: e.target.value as TaskStatus,
                      })
                    }
                    aria-label="Task status"
                    className="h-7 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2 text-[11px] font-medium outline-none"
                  >
                    <option value="todo">Todo</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button
                    type="button"
                    aria-label="Delete task"
                    onClick={() => setDeleteId(task._id)}
                    className="p-1.5 rounded-full text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(deleteId)}
        title="Delete task?"
        description="This task will be permanently removed."
        confirmLabel="Delete"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteId) deleteMutation.mutate(deleteId);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
