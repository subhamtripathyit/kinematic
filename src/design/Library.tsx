// Reads the real exercise registry and routines. Custom drafts live in memory only.
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { EXERCISES, CATEGORIES } from "../engine/exercises";
import { BUILT_IN_ROUTINES } from "../state/routines";
import { FormDemo } from "../ui/demo/FormDemo";
import { Title, Go, Tag, panel, row, field, Photo, photos } from "./Kit";
export default function Library() {
  const { pathname } = useLocation();
  const demo = pathname.startsWith("/demo/");
  const [page, id] = pathname.replace(/^\/(demo\/)?/, "").split("/");
  const base = (demo ? "/demo/" : "/") + page;
  const [filter, set] = useState("");
  const [term, search] = useState("");
  const [list, change] = useState<string[]>([]);
  const building = id === "build";
  const move = EXERCISES.find((e) => e.id === id);
  const routine = BUILT_IN_ROUTINES.find((r) => r.id === id);
  if (id && !building)
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <Link className="text-accent" to={base}>
          ‹　Back to list
        </Link>
        {move ? (
          <>
            <Tag>{move.category}</Tag>
            <Title>{move.name}</Title>
            <div className="[--gap:16px] [--radius:18px] [--bg:var(--k-panel)] [--border:var(--k-rule)] [--primary:var(--k-accent)] [--text-muted:var(--k-dim)] [--warn:var(--k-accent)] [--text:var(--k-ink)] [--surface-2:var(--k-bg)]">
              <FormDemo exerciseId={id} speakOnOpen={false} />
            </div>
            <p>{move.setupHint}</p>
            <Go to={"/session/" + id + "/setup"}>Set up workout</Go>
          </>
        ) : routine ? (
          <>
            <Title>{routine.name}</Title>
            <p>{routine.description}</p>
            {routine.steps.map(({ exerciseId, plan }, i) => (
              <Link
                key={i}
                className={panel + " " + row}
                to={(demo ? "/demo" : "") + "/exercises/" + exerciseId}
              >
                <strong>
                  {EXERCISES.find((e) => e.id === exerciseId)?.name}
                </strong>
                {plan.sets} × {plan.target}
                {EXERCISES.find((e) => e.id === exerciseId)?.kind === "hold"
                  ? " sec"
                  : " reps"}
              </Link>
            ))}
            <Go
              to={
                "/session/" +
                routine.steps[0].exerciseId +
                "/setup?routine=" +
                id
              }
            >
              Preview routine
            </Go>
          </>
        ) : (
          <Title>Guide unavailable</Title>
        )}
      </div>
    );
  if (page !== "exercises" && !building)
    return (
      <div className="space-y-6">
        <div className={row + " flex-wrap"}>
          <Title>{demo ? "Routines" : "Workouts"}</Title>
          {demo && <Go to={base + "/build"}>Create routine</Go>}
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          {BUILT_IN_ROUTINES.map((r) => (
            <Link
              key={r.id}
              className={panel + " space-y-3 hover:ring-1 ring-accent"}
              to={base + "/" + r.id}
            >
              <Tag>
                {r.equipment} · {r.steps.length} exercises
              </Tag>
              <h2 className="text-2xl font-bold">{r.name}　›</h2>
              <p className="text-dim">{r.description}</p>
            </Link>
          ))}
        </div>
      </div>
    );
  const results = EXERCISES.filter(
    (e) =>
      (!filter || e.category === filter) &&
      e.name.toLowerCase().includes(term.trim().toLowerCase()),
  );
  return (
    <div className="space-y-6">
      <Title>{building ? "Build a routine" : "Exercises"}</Title>
      {building && (
        <div className={panel + " space-y-4"}>
          <p>
            {list
              .map((i) => EXERCISES.find((e) => e.id === i)?.name)
              .join(" · ") || "Select movements in workout order."}
          </p>
          {!!list.length && (
            <Go to={"/session/" + list[0] + "/setup?list=" + list.join(",")}>
              Preview {list.length} movements
            </Go>
          )}
        </div>
      )}
      <input
        className={field}
        placeholder="Search exercises"
        aria-label="Search exercises"
        value={term}
        onChange={(e) => search(e.target.value)}
      />
      <div className="flex flex-wrap gap-2">
        {[{ id: "", label: "All" }, ...CATEGORIES].map((c) => (
          <button
            key={c.id}
            aria-pressed={filter === c.id}
            onClick={() => set(c.id)}
            className={
              "rounded-full py-2 px-4 text-sm font-semibold " +
              (filter === c.id
                ? "bg-lime text-coal"
                : "bg-panel border border-rule")
            }
          >
            {c.label}
          </button>
        ))}
      </div>
      {!results.length && <p>No exercises match. Try another group or name.</p>}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {results.map((e) => {
          const content = (
            <>
              {photos[e.id] && <Photo id={e.id} />}
              <div className="p-5 space-y-2">
                <Tag>
                  {e.category} · {e.kind === "hold" ? "Timed" : "Reps"}
                </Tag>
                <h2 className="text-xl font-bold">{e.name}</h2>
                <p className="text-sm text-dim">
                  {building
                    ? list.includes(e.id)
                      ? "✓ Added · Remove"
                      : "+ Add"
                    : "View guide　›"}
                </p>
              </div>
            </>
          );
          const css =
            "bg-panel rounded-[18px] text-left hover:ring-1 ring-accent";
          return building ? (
            <button
              className={css}
              key={e.id}
              onClick={() =>
                change(
                  list.includes(e.id)
                    ? list.filter((x) => x !== e.id)
                    : [...list, e.id],
                )
              }
            >
              {content}
            </button>
          ) : (
            <Link className={css} key={e.id} to={base + "/" + e.id}>
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
