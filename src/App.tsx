import { AnimatePresence, motion, type Transition } from "framer-motion";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import AgentsPage from "./pages/AgentsPage.tsx";
import PromptPage from "./pages/PromptPage.tsx";

function AnimatedRoutes() {
  const location = useLocation();
  
  const pageVariants = {
    initial: { opacity: 0, blur: 50},
    in: { opacity: 1, blur: 0 },
    out: { opacity: 0, blur: 50 }
  };
  
  const pageTransition : Transition = {
    type: "tween",
    ease: "anticipate",
    duration: 1
  };
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route 
          path="/" 
          element={
            <motion.div
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <PromptPage />
            </motion.div>
          } 
        />
        <Route 
          path="/agents" 
          element={
            <motion.div
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <AgentsPage />
            </motion.div>
          } 
        />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <main className="page">
        <AnimatedRoutes />
      </main>
    </BrowserRouter>
  );
}

export default App;