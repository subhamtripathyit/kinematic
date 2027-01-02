// Static account and first-run walkthrough. No credentials are collected or sent.
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LEVELS } from "../engine/exercises/levels";
import { Brand, Photo, Go, Title, Tag, field } from "./Kit";
export default function Account() {
  const path = useLocation().pathname;
  const signup = path === "/signup";
  const [level, set] = useState(2);
  return (
    <main className="mx-auto max-w-6xl p-6 md:p-12 min-h-dvh grid md:grid-cols-2 gap-12 items-center">
      <Photo id="squat" css="hidden md:block aspect-square" />
      <section className="space-y-6">
        <Brand />
        <Tag>Design preview · Nothing is saved</Tag>
        {path === "/level" ? (
          <>
            <Title>How long have you trained consistently?</Title>
            <div className="grid grid-cols-2 gap-3">
              {LEVELS.map((l) => (
                <button
                  key={l.id}
                  aria-pressed={level === l.id}
                  className={
                    "p-4 rounded-xl border " +
                    (level === l.id
                      ? "border-accent text-accent"
                      : "border-rule")
                  }
                  onClick={() => set(l.id)}
                >
                  {l.experience}
                </button>
              ))}
            </div>
            <h2 className="text-xl font-bold">
              {LEVELS[level - 1].name} · Level {level} of 6
            </h2>
            <p className="text-dim">{LEVELS[level - 1].effect}</p>
            <Go to="/demo">Explore dashboard</Go>
          </>
        ) : path === "/onboarding" ? (
          <>
            <Title>Your training profile</Title>
            <p className="text-dim">Optional details for this walkthrough.</p>
            {["First name", "Height (cm)", "Weight (kg)", "Body fat (%)"].map(
              (v, i) => (
                <label key={v} className="block">
                  {v}
                  <input
                    className={field}
                    type={i ? "number" : "text"}
                    placeholder={["Alex", "175", "72", "Skip if unsure"][i]}
                  />
                </label>
              ),
            )}
            <Go to="/level">Choose starting level</Go>
          </>
        ) : (
          <>
            <Title>{signup ? "Create your account" : "Welcome back"}</Title>
            <label className="block">
              Email
              <input className={field} readOnly value="alex@example.com" />
            </label>
            <label className="block">
              Password
              <input readOnly className={field} value="••••••••" />
            </label>
            <div className="flex flex-wrap gap-4">
              <Go to={signup ? "/onboarding" : "/demo"}>
                {signup ? "Preview signup" : "Preview dashboard"}
              </Go>
              <Go alt to="/train">
                Existing trainer
              </Go>
            </div>
            <p className="text-dim">
              Live access is invite-only when sign-in is enabled.
            </p>
            <Link className="text-accent" to={signup ? "/login" : "/signup"}>
              {signup ? "Already registered? Log in" : "Preview a new account"}
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
