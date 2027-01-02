// Demonstrates planning, framing, set progression and recovery without opening a camera.
import { Link, useParams, useSearchParams } from "react-router-dom";
import { EXERCISES } from "../engine/exercises";
import { BUILT_IN_ROUTINES } from "../state/routines";
import {
  Brand,
  Title,
  Tag,
  Go,
  Feed,
  row,
  panel,
  field,
  Photo,
  photos,
} from "./Kit";
export default function Session() {
  const { id, step } = useParams();
  const [params, update] = useSearchParams();
  const e = EXERCISES.find((x) => x.id === id);
  if (!e) return <Go to="/demo/exercises">Choose exercise</Go>;
  const routine = BUILT_IN_ROUTINES.find((r) => r.id === params.get("routine"));
  const list = routine?.steps.map((x) => x.exerciseId) ??
    params
      .get("list")
      ?.split(",")
      .filter((x) => EXERCISES.some((m) => m.id === x)) ?? [e.id];
  const index = list.indexOf(e.id);
  const plan = routine?.steps[index]?.plan;
  const timed = e.kind === "hold";
  const unit = timed ? "seconds" : "reps";
  const number = (key: string, base: number) =>
    Math.min(999, Math.max(1, Math.round(Number(params.get(key)) || base)));
  const sets = number("sets", plan?.sets ?? 3),
    target = number("target", plan?.target ?? (timed ? 30 : 10)),
    rest = number("rest", plan?.restSec ?? 60);
  const trial = step === "trial",
    free = params.get("mode") === "free",
    current = Math.min(sets, number("set", 1));
  const path = (name: string, changes: Record<string, string> = {}) =>
    "/session/" +
    id +
    "/" +
    name +
    "?" +
    new URLSearchParams({ ...Object.fromEntries(params), ...changes });
  const next = list[index + 1];
  const nextParams = new URLSearchParams(params);
  for (const key of ["sets", "set", "target", "rest", "mode"])
    nextParams.delete(key);
  const done = !free && current === sets;
  const count = trial ? 3 : free ? 8 : Math.ceil(target * 0.8);
  const edit = (k: string, v: string) =>
    update({ ...Object.fromEntries(params), [k]: v }, { replace: true });
  const live = step === "live" || trial;
  return (
    <main className="max-w-[1320px] mx-auto px-5 md:px-14 py-7">
      {live && (
        <div className="md:hidden mb-4 space-y-5">
          <div className={row}>
            <Link to={path("setup")}>×　Close</Link>
            <span className="rounded-full bg-lime text-coal text-xs px-4 py-2 font-bold">
              {trial
                ? "TRIAL"
                : free
                  ? "FREE"
                  : "SET " + current + " OF " + sets}
            </span>
          </div>
          <Title>{e.name}</Title>
        </div>
      )}
      <div className={row + " mb-10 " + (live ? "hidden md:flex" : "")}>
        <Brand />
        <Link to={step === "live" ? path("summary") : "/demo"}>
          {step === "live" ? "End workout" : "Close"}　×
        </Link>
      </div>
      <div className="grid md:grid-cols-[1.55fr_1fr] items-center gap-8 lg:gap-14">
        {e.id === "squat" ? (
          <Feed count={count} live={live} />
        ) : photos[e.id] ? (
          <Photo id={e.id} css="aspect-square" />
        ) : (
          <div className={panel + " space-y-5"}>
            <Tag>Camera setup</Tag>
            <Title>{e.name}</Title>
            <p>{e.setupHint}</p>
            <Go alt to={"/demo/exercises/" + e.id}>
              View movement guide
            </Go>
          </div>
        )}
        {live && (
          <div className="md:hidden space-y-5">
            <div className={row}>
              <p className="text-dim">
                <strong className="text-6xl text-ink font-black tracking-tight">
                  {String(count).padStart(2, "0")}
                </strong>{" "}
                {free ? "" : " / " + (trial ? 5 : target)} {unit}
              </p>
              <div>
                <strong className="text-accent font-bold text-3xl">94%</strong>
                <p className="text-sm">Form score</p>
              </div>
            </div>
            <div className="bg-rule h-2 rounded-full overflow-hidden">
              <div
                className="bg-lime h-full"
                style={{
                  width:
                    Math.min(100, (count / (trial ? 5 : target)) * 100) + "%",
                }}
              />
            </div>
            <div className="grid">
              <Go
                to={
                  trial
                    ? path("summary", { sets: "1", target: "5" })
                    : path(done ? "summary" : "rest")
                }
              >
                Finish set
              </Go>
            </div>
            <Tag>Simulation</Tag>
          </div>
        )}
        <section className={"space-y-6 " + (live ? "hidden md:block" : "")}>
          <Tag>{e.name}　/　Simulation</Tag>
          {step === "setup" ? (
            <>
              <Title>Set up {e.name.toLowerCase()}</Title>
              <p className="text-dim">{e.setupHint}</p>
              <div className="flex gap-3">
                {["Planned", "Free"].map((v, i) => (
                  <button
                    key={v}
                    className={
                      "px-5 py-3 rounded-xl font-bold " +
                      (!!i === free ? "bg-lime text-coal" : "bg-panel")
                    }
                    onClick={() => edit("mode", i ? "free" : "plan")}
                  >
                    {v}
                  </button>
                ))}
              </div>
              {!free &&
                [
                  ["sets", "Sets", sets],
                  ["target", timed ? "Seconds" : "Reps", target],
                  ["rest", "Rest (seconds)", rest],
                ].map(([k, label, n]) => (
                  <label className={row} key={k}>
                    {label}
                    <span className="w-24">
                      <input
                        type="number"
                        min="1"
                        max="999"
                        className={field}
                        value={params.get(String(k)) ?? n}
                        onChange={(ev) => edit(String(k), ev.target.value)}
                      />
                    </span>
                  </label>
                ))}
              <details>
                <summary>Camera & voice</summary>
                <select aria-label="Camera" className={field}>
                  <option>Front camera</option>
                  <option>Back camera</option>
                </select>
                <select className={field} aria-label="Voice">
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Off</option>
                </select>
              </details>
              <Go to={path("camera")}>Check position</Go>
            </>
          ) : step === "camera" ? (
            <>
              <Title>Get in frame</Title>
              <p>{e.setupHint}</p>
              <p className="text-dim">
                Camera preview only. No permission needed.
              </p>
              <div className="flex flex-wrap gap-3">
                <Go to={path("live")}>Start set</Go>
                <Go alt to={path("error")}>
                  Camera help
                </Go>
              </div>
            </>
          ) : step === "error" ? (
            <>
              <Title>Camera unavailable</Title>
              <p>
                Check camera permissions in your browser, then close other apps
                using the camera.
              </p>
              <Go to={path("camera")}>Try again</Go>
            </>
          ) : step === "rest" ? (
            <>
              <Title>Rest</Title>
              <p className="text-7xl font-black tracking-tighter">
                {free
                  ? "00:12"
                  : String(Math.floor(rest / 60)).padStart(2, "0") +
                    ":" +
                    String(rest % 60).padStart(2, "0")}
              </p>
              <p>Set {current} complete</p>
              <div className="flex flex-wrap gap-4">
                <Go to={path("live", { set: String(current + 1) })}>
                  Next set
                </Go>
                <Go alt to={path("summary")}>
                  End workout
                </Go>
              </div>
            </>
          ) : step === "summary" ? (
            <>
              <Title>Workout summary</Title>
              <div className={panel + " space-y-4"}>
                <h2 className="text-2xl font-bold">{e.name}</h2>
                <p>
                  {current} sets · {current * (free ? 8 : target)} {unit}
                </p>
                <p>Form score　94%</p>
              </div>
              <p className="text-dim">
                Sample results only. Nothing was added to your history.
              </p>
              {next && (
                <Go to={"/session/" + next + "/setup?" + nextParams}>
                  Next exercise
                </Go>
              )}
              <div>
                <Go alt to="/demo">
                  Back to dashboard
                </Go>
              </div>
            </>
          ) : (
            <>
              <Title>
                {trial
                  ? "Five-rep trial"
                  : free
                    ? "Free workout"
                    : "Set " + current + " of " + sets}
              </Title>
              <p className="text-[clamp(3.5rem,6vw,6rem)] font-black leading-none tracking-tighter">
                {String(count).padStart(2, "0")}
                {!free && " / " + (trial ? 5 : target)}
              </p>
              <p className="text-dim capitalize">{unit} completed</p>
              <div className={panel + " " + row}>
                Form score<strong className="text-accent">94%</strong>
              </div>
              <div className="flex flex-wrap gap-3">
                <Go
                  to={
                    trial
                      ? path("summary", { sets: "1", target: "5" })
                      : path(done ? "summary" : "rest")
                  }
                >
                  Finish set
                </Go>
                <Go alt to={path("setup")}>
                  Change setup
                </Go>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
