import { useState, useEffect } from "react";
import "./RotatingText.css";

interface RotatingTextProps {
  words: string[];
  interval?: number; // en millisecondes (défaut: 2000)
  className?: string; // classe CSS supplémentaire
}

export function RotatingText({ 
  words, 
  interval = 2000,
  className = ""
}: RotatingTextProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentWord, setCurrentWord] = useState(words[0]);

  useEffect(() => {
    const typingSpeed = 100; // Vitesse d'affichage des lettres (ms)
    const deletingSpeed = 50; // Vitesse de suppression des lettres (ms)
    const pauseTime = 1500; // Temps de pause avant de supprimer

    let timer: NodeJS.Timeout;

    if (isDeleting) {
      // Suppression lettre par lettre (de droite à gauche)
      if (displayedText.length > 0) {
        timer = setTimeout(() => {
          setDisplayedText(currentWord.substring(0, displayedText.length - 1));
        }, deletingSpeed);
      } else {
        // Passage au mot suivant
        setIsDeleting(false);
        setCurrentIndex((prevIndex) => 
          prevIndex === words.length - 1 ? 0 : prevIndex + 1
        );
      }
    } else {
      // Affichage lettre par lettre (de gauche à droite)
      if (displayedText.length < currentWord.length) {
        timer = setTimeout(() => {
          setDisplayedText(currentWord.substring(0, displayedText.length + 1));
        }, typingSpeed);
      } else {
        // Mot complet affiché, pause avant suppression
        timer = setTimeout(() => {
          setIsDeleting(true);
        }, pauseTime);
      }
    }

    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, currentWord, words]);

  // Mettre à jour le mot courant quand currentIndex change
  useEffect(() => {
    setDisplayedText("");
    setCurrentWord(words[currentIndex]);
  }, [currentIndex, words]);

  return (
    <span className={`rotating-text ${className}`}>
      {displayedText}
      <span className="cursor">|</span>
    </span>
  );
}
