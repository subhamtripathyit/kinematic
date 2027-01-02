// Loads the existing camera workflow and its dependencies only for a real workout.
import "./styles/variables.css";
import "./styles/global.css";
import App from "./App";
import { AuthGate } from "./cloud/AuthGate";
export default function Trainer() {
  return (
    <AuthGate>
      <App />
    </AuthGate>
  );
}
