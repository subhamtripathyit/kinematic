// Isolated sample progress and preference states for the visual walkthrough.
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { LEVELS } from "../engine/exercises/levels";
import { Tag, Title, panel, field, primary, Go } from "./Kit";
export default function Progress() {
  const page = useLocation().pathname.split("/").pop();
  const [weight, set] = useState("74.5");
  const [fat, change] = useState("19");
  const [show, toggle] = useState(false);
  return (
    <>
      <Tag>Demo · Sample data</Tag>
      {page === "settings" ? (
        <>
          <Title>Settings</Title>
          <div className={panel + " space-y-6 max-w-2xl"}>
            {Object.entries({
              "Training level": LEVELS.map((l) => l.name),
              "Spoken coaching": ["English", "Hindi", "Off"],
              Camera: ["Front", "Back"],
              Start: ["Countdown", "When in position"],
            }).map(([k, values]) => (
              <label className="block" key={k}>
                {k}
                <select className={field}>
                  {values.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
            <p className="text-dim">
              Preview only. Your trainer preferences stay unchanged.
            </p>
            <Go alt to="/">
              Exit demo
            </Go>
          </div>
        </>
      ) : (
        <>
          <Title>
            {page === "body" ? "Body tracking" : "Training history"}
          </Title>
          <div className="grid sm:grid-cols-3 gap-4">
            {(page === "body"
              ? [
                  ["Weight", weight + " kg"],
                  ["Goal", "72 kg"],
                  ["Body fat", fat ? fat + "%" : "—"],
                ]
              : [
                  ["Sessions", "12"],
                  ["Streak", "3 days"],
                  ["Form score", "94%"],
                ]
            ).map(([label, value]) => (
              <div key={label} className={panel}>
                <p className="text-dim">{label}</p>
                <h2 className="mt-3 text-3xl font-bold">{value}</h2>
              </div>
            ))}
          </div>
          {page === "body" ? (
            <div className={panel + " space-y-5"}>
              <Title>Log a check-in</Title>
              <p className="text-dim">
                Visual body-fat ranges are rough estimates. Enter a measured
                percentage only if available.
              </p>
              <form
                className="grid sm:grid-cols-2 gap-4"
                onSubmit={(ev) => {
                  ev.preventDefault();
                  const d = new FormData(ev.currentTarget);
                  set(String(d.get("weight")));
                  change(String(d.get("fat")));
                  toggle(true);
                }}
              >
                <label>
                  Weight (kg)
                  <input
                    defaultValue={weight}
                    className={field}
                    type="number"
                    step=".1"
                    min="1"
                    required
                    name="weight"
                  />
                </label>
                <label>
                  Body fat (%)
                  <input
                    className={field}
                    name="fat"
                    type="number"
                    min="0"
                    max="100"
                    step=".1"
                    defaultValue={fat}
                  />
                </label>
                <button className={primary}>Update preview</button>
              </form>
              {show && <p role="status">Preview updated for this page only.</p>}
            </div>
          ) : (
            <>
              <div className={panel}>
                <h2 className="text-xl font-bold">Weekly form score</h2>
                <div className="flex h-48 gap-3 items-end">
                  {[73, 79, 75, 84, 92, 89, 94].map((v, i) => (
                    <div className="flex-1 text-center text-xs" key={v}>
                      {v}%
                      <div
                        style={{ height: v * 1.4 }}
                        className={
                          "mt-2 rounded-t-md " +
                          (i === 6 ? "bg-lime" : "bg-rule")
                        }
                      />
                      W{i + 1}
                    </div>
                  ))}
                </div>
              </div>
              <h2 className="font-bold text-2xl">Recent sessions</h2>
              {["Squat", "Push-up", "Plank"].map((v, i) => (
                <details className={panel} key={v}>
                  <summary>
                    {v}　·　{[30, 24, 60][i]} {i === 2 ? "seconds" : "reps"}
                  </summary>
                  <p className="mt-4">3 sets　·　{94 - i}% form score</p>
                </details>
              ))}
            </>
          )}
        </>
      )}
    </>
  );
}
