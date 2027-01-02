// Routes the public pages, account previews and the sample dashboard.
import { useEffect, useState, lazy } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  Outlet,
  useLocation,
} from "react-router-dom";
import { Brand, Go, Title, Tag, Photo, Feed, row, panel } from "./Kit";
const Library = lazy(() => import("./Library"));
const Account = lazy(() => import("./Account"));
const Session = lazy(() => import("./Session"));
const Progress = lazy(() => import("./Progress"));
export default function Design() {
  const [light, set] = useState(
    () => localStorage.getItem("kin-design") === "light",
  );
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const toggle = (
    <button
      className="text-sm font-semibold text-dim hover:text-accent"
      onClick={() => {
        localStorage.setItem("kin-design", light ? "dark" : "light");
        set(!light);
      }}
    >
      {light ? "Dark" : "Light"} mode
    </button>
  );
  return (
    <div
      data-theme={light ? "light" : "dark"}
      className="kin bg-canvas min-h-dvh text-ink font-sans leading-normal"
    >
      <Routes>
        <Route
          element={
            <>
              <Header />
              <main className="max-w-[1220px] mx-auto px-5 md:px-8 py-10 md:py-16">
                <Outlet />
              </main>
              <footer className="border-t border-rule flex flex-wrap justify-center gap-6 p-8 text-sm text-dim">
                {toggle}
                <Link to="/privacy">Privacy</Link>
                <Link to="/help">Help</Link>
                <Link to="/train">Open existing trainer</Link>
              </footer>
            </>
          }
        >
          <Route index element={<Home />} />
          {["exercises", "workouts"].map((v) => (
            <Route key={v} path={v + "/*"} element={<Library />} />
          ))}
          {["help", "privacy", "how-it-works"].map((v) => (
            <Route key={v} path={v} element={<Info />} />
          ))}
        </Route>
        {["signup", "login", "onboarding", "level"].map((v) => (
          <Route key={v} path={v} element={<Account />} />
        ))}
        <Route
          path="demo"
          element={
            <div className="max-w-[1440px] mx-auto md:grid md:grid-cols-[236px_1fr]">
              <aside className="bg-panel md:h-dvh sticky top-0 z-20 px-4 md:py-7 flex flex-col">
                <div className="hidden md:block pl-3 mb-16">
                  <Brand />
                </div>
                <nav className="flex md:flex-col gap-1 overflow-auto py-2">
                  {Object.entries({
                    "": "Home",
                    exercises: "Exercises",
                    routines: "Routines",
                    history: "History",
                    body: "Body tracking",
                    settings: "Settings",
                  }).map(([key, label]) => (
                    <NavLink
                      key={key}
                      to={"/demo" + (key ? "/" + key : "")}
                      end={!key}
                      className={({ isActive }) =>
                        "px-4 py-3 rounded-xl whitespace-nowrap text-sm md:text-base " +
                        (isActive
                          ? "bg-lime text-coal font-bold"
                          : "text-dim hover:text-ink")
                      }
                    >
                      {label}
                    </NavLink>
                  ))}
                </nav>
                <Link className="mt-auto hidden md:block p-4 text-dim" to="/">
                  Exit demo
                </Link>
              </aside>
              <main className="min-w-0">
                <header
                  className={
                    row +
                    " flex-wrap border-b border-rule px-5 lg:px-14 py-6 md:py-10"
                  }
                >
                  <Title>
                    {pathname === "/demo" ? "Welcome, Subham" : "KINEMATIC"}
                  </Title>
                  <div className="flex gap-5 items-center">
                    {toggle}
                    <Link
                      to="/"
                      className="text-xs rounded-full px-4 py-2 bg-lime text-coal font-bold"
                    >
                      Exit demo
                    </Link>
                  </div>
                </header>
                <div className="p-5 lg:px-14 lg:py-9 space-y-8">
                  <Outlet />
                </div>
              </main>
            </div>
          }
        >
          <Route index element={<Dashboard />} />
          {["exercises", "routines"].map((v) => (
            <Route key={v} path={v + "/*"} element={<Library />} />
          ))}
          {["history", "body", "settings"].map((v) => (
            <Route key={v} path={v} element={<Progress key={v} />} />
          ))}
        </Route>
        <Route path="session/:id/:step" element={<Session />} />
        <Route
          path="*"
          element={
            <div className="p-10 space-y-6">
              <Title>Page not found</Title>
              <Go to="/">Return home</Go>
            </div>
          }
        />
      </Routes>
    </div>
  );
}
function Header() {
  const [open, set] = useState(false);
  const links = (
    <>
      {["Workouts", "Exercises", "How it works", "Help", "Log in"].map(
        (label) => (
          <Link
            key={label}
            onClick={() => set(false)}
            className="hover:text-accent"
            to={
              "/" +
              (label === "Log in"
                ? "login"
                : label.toLowerCase().replaceAll(" ", "-"))
            }
          >
            {label}
          </Link>
        ),
      )}
    </>
  );
  return (
    <header className="border-b border-rule">
      <div className={row + " mx-auto max-w-[1220px] px-4 md:px-8 h-20"}>
        <Brand />
        <nav className="hidden lg:flex gap-10 text-[15px] font-semibold">
          {links}
        </nav>
        <div className="flex gap-3 items-center">
          <Link
            to="/signup"
            className="rounded-xl bg-lime text-coal px-3 md:px-6 py-3 text-sm font-bold"
          >
            Get started
          </Link>
          <button
            className="lg:hidden text-xl"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => set(!open)}
          >
            ☰
          </button>
        </div>
      </div>
      {open && <nav className="lg:hidden grid gap-5 px-5 pb-6">{links}</nav>}
    </header>
  );
}
function Home() {
  return (
    <div className="space-y-20 md:space-y-28">
      <section className="grid md:grid-cols-2 items-center gap-10">
        <div className="space-y-7">
          <Tag>AI personal trainer</Tag>
          <h1 className="font-black text-[clamp(3rem,6.2vw,5.6rem)] tracking-[-.065em] leading-[.99]">
            Every rep.
            <br />
            <span className="text-accent">In focus.</span>
          </h1>
          <p className="text-lg text-dim max-w-md">
            Train with your phone or laptop camera. Hear form cues as you move
            and see each rep count in real time.
          </p>
          <div className="flex flex-wrap gap-3">
            <Go to="/signup">Get started</Go>
            <Go alt to="/session/squat/trial">
              Try 5 reps
            </Go>
          </div>
          <p className="text-sm text-dim">
            Camera analysis stays on your device.
          </p>
        </div>
        <Feed />
      </section>
      <Steps />
      <section className="space-y-7">
        <div className={row}>
          <Title>Explore exercises</Title>
          <Link className="text-accent" to="/exercises">
            All 27 ›
          </Link>
        </div>
        <Tiles />
      </section>
      <section className="grid md:grid-cols-2 gap-10 items-center">
        <Photo id="lunge" />
        <div className="space-y-5">
          <Tag>Six training levels</Tag>
          <Title>A routine at your pace.</Title>
          <p className="text-dim">
            Choose bodyweight or gym routines. Adjust your targets, rest between
            sets and follow spoken cues in English or Hindi.
          </p>
          <Go to="/workouts">Browse workouts</Go>
        </div>
      </section>
      <section className="grid md:grid-cols-2 gap-5">
        <div className={panel + " space-y-4"}>
          <Tag>Training history</Tag>
          <Title>See your week.</Title>
          <Week />
        </div>
        <div className={panel + " space-y-5"}>
          <Tag>Privacy</Tag>
          <Title>Keep your video local.</Title>
          <p className="text-dim">
            Your camera feed stays in the browser. Save an optional recording
            directly to your device.
          </p>
          <Go alt to="/privacy">
            How privacy works
          </Go>
        </div>
      </section>
      <Faq />
      <section className="text-center space-y-6">
        <Title>Ready for your first set?</Title>
        <Go to="/demo">Explore the demo</Go>
      </section>
    </div>
  );
}
function Week() {
  return (
    <div>
      <h3 className="text-xl font-bold">Training this week</h3>
      <p className="mt-2 text-dim">3 of 5 days</p>
      <div className="flex items-end justify-around h-36">
        {[1, 72, 1, 54, 99, 1, 1].map((h, i) => (
          <div className="text-center w-[10%]" key={i}>
            <div
              style={{ height: h + "px" }}
              className={"rounded-sm mb-2 " + (i === 4 ? "bg-lime" : "bg-rule")}
            />
            <span className="text-xs text-dim">{"MTWTFSS"[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
function Tiles({ demo = false }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {[
        ["squat", "Squat", "Legs"],
        ["pushup", "Push-up", "Chest"],
        ["plank", "Plank", "Core"],
      ].map(([id, name, group]) => (
        <Link
          className="bg-panel rounded-[18px] overflow-hidden hover:ring-2 ring-accent"
          key={id}
          to={(demo ? "/demo" : "") + "/exercises/" + id}
        >
          <Photo id={id} css="aspect-[1.65] rounded-b-none" />
          <div className="p-4">
            <h3 className="text-xl font-bold">{name}</h3>
            <p className="text-dim">{group}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
function Dashboard() {
  return (
    <>
      <div className="grid lg:grid-cols-[1.8fr_1fr] gap-5">
        <Photo id="lunge" css="flex min-h-72 items-end">
          <div className="w-full bg-linear-to-t from-black/90 to-transparent p-7 space-y-4">
            <Title>Full body</Title>
            <p>3 exercises　/　Bodyweight</p>
            <Go to="/session/squat/setup?list=squat,pushup,plank">
              Start workout
            </Go>
          </div>
        </Photo>
        <div className={panel}>
          <Week />
        </div>
      </div>
      <div className={row}>
        <h2 className="font-bold text-3xl tracking-tight">Train again</h2>
        <Link className="text-accent" to="/demo/exercises">
          All exercises　›
        </Link>
      </div>
      <Tiles demo />
      <p className="text-dim text-sm">
        Sample data ·{" "}
        <Link className="underline" to="/train">
          Open the camera trainer
        </Link>
      </p>
    </>
  );
}
function Steps() {
  return (
    <section className="space-y-7">
      <Title>How it works</Title>
      <div className="grid md:grid-cols-3 gap-4">
        {[
          [
            "Pick a movement",
            "Choose reps or a timed hold. Watch the form guide before you start.",
          ],
          [
            "Get in frame",
            "Prop up your device and keep your entire body in view.",
          ],
          [
            "Follow the cues",
            "Listen for corrections and check your set summary.",
          ],
        ].map(([a, b], i) => (
          <div key={a} className={panel + " space-y-4"}>
            <Tag>0{i + 1}</Tag>
            <h2 className="font-bold text-2xl">{a}</h2>
            <p className="text-dim">{b}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
function Faq() {
  return (
    <section className="space-y-5">
      <Title>Common questions</Title>
      {[
        [
          "Do I need gym equipment?",
          "You can start with bodyweight movements such as squats and planks.",
        ],
        [
          "Why is a rep missing?",
          "Check the suggested camera angle, lighting and full-body framing. Partial reps may not count.",
        ],
        [
          "Where is my history?",
          "Workout and body data stay in this browser. Export a backup before switching devices.",
        ],
        [
          "Does the demo use my camera?",
          "The preview uses sample screens. Open the existing trainer for live tracking.",
        ],
      ].map(([a, b]) => (
        <details className="border-b border-rule py-4" key={a}>
          <summary className="text-lg font-semibold">{a}</summary>
          <p className="mt-4 text-dim">{b}</p>
        </details>
      ))}
    </section>
  );
}
function Info() {
  const p = useLocation().pathname;
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {p === "/privacy" ? (
        <>
          <Title>Privacy</Title>
          <p>
            Video is processed on your device. Optional recordings download
            locally. Your history and body entries are stored in this browser
            and may be visible to others using this browser profile. Signing in
            does not sync them.
          </p>
        </>
      ) : p === "/help" ? (
        <Faq />
      ) : (
        <Steps />
      )}
      <Go to="/">Back home</Go>
    </div>
  );
}
