import Checkpoint from "./components/Checkpoint";
import "./App.css";

// --- ГЛОБАЛЬНЫЙ ФИКС ОШИБКИ RESIZEOBSERVER ---
if (typeof window !== "undefined" && window.ResizeObserver) {
  // 1. Подавление через классический обработчик ошибок
  const errorHandler = (e: ErrorEvent) => {
    if (
      e.message.includes("ResizeObserver loop completed with undelivered notifications") ||
      e.message.includes("ResizeObserver loop limit exceeded")
    ) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  };

  window.addEventListener("error", errorHandler);

  // 2. Хак для обхода ошибки внутри самого ResizeObserver (для Chrome/Edge)
  const debounce = (callback: any) => {
    let tid: any;
    return (...args: any) => {
      window.cancelAnimationFrame(tid);
      tid = window.requestAnimationFrame(() => callback(...args));
    };
  };

  const RS = window.ResizeObserver;
  window.ResizeObserver = class ResizeObserver extends RS {
    constructor(callback: any) {
      super(debounce(callback));
    }
  };
}

function App() {
  return (
    <div className="app-container">
      <Checkpoint />
    </div>
  );
}

export default App;
