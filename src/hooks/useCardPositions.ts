import { useCallback, useEffect, useRef, useState } from "react";

export function useCardPositions<T extends HTMLElement>() {
  const containerRef = useRef<T>(null);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [positions, setPositions] = useState<Map<string, { x: number; y: number }>>(new Map());

  const updatePositions = useCallback(() => {
    if (!containerRef.current) return;
    
    const containerRect = containerRef.current.getBoundingClientRect();
    const newPositions = new Map<string, { x: number; y: number }>();
    
    cardRefs.current.forEach((element, id) => {
      if (element) {
        const rect = element.getBoundingClientRect();
        newPositions.set(id, {
          x: rect.left + rect.width / 2 - containerRect.left,
          y: rect.top + rect.height / 2 - containerRect.top,
        });
      }
    });
    
    setPositions((prev) => {
      if (prev.size !== newPositions.size) return newPositions;
      
      let hasChanges = false;
      for (const [id, pos] of newPositions) {
        const oldPos = prev.get(id);
        if (!oldPos || Math.abs(oldPos.x - pos.x) > 1 || Math.abs(oldPos.y - pos.y) > 1) {
          hasChanges = true;
          break;
        }
      }
      
      return hasChanges ? newPositions : prev;
    });
  }, []);

  const setCardRef = useCallback((id: string, element: HTMLElement | null) => {
    if (element) {
      cardRefs.current.set(id, element);
      requestAnimationFrame(updatePositions);
    } else {
      cardRefs.current.delete(id);
    }
  }, [updatePositions]);

  useEffect(() => {
    const timer = setTimeout(updatePositions, 100);
    const observer = new ResizeObserver(updatePositions);
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    window.addEventListener("resize", updatePositions);
    
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("resize", updatePositions);
    };
  }, [updatePositions]);

  return { containerRef, positions, setCardRef };
}