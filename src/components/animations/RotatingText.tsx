import { useState, useEffect } from "react";

interface RotatingTextProps {
  texts?: string[];
  interval?: number;
  className?: string;
}

export function RotatingText({ 
  texts = [], 
  interval = 3000,
  className = ""
}: RotatingTextProps) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!texts || texts.length === 0) return;
    
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % texts.length);
        setVisible(true);
      }, 300);
    }, interval);
    return () => clearInterval(timer);
  }, [texts.length, interval]);

  if (!texts || texts.length === 0) return null;

  return (
    <span
      className={className}
      style={{
        display: "inline-block",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.3s ease",
      }}
    >
      {texts[index]}
    </span>
  );
}
