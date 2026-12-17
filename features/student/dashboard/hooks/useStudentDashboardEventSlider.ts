"use client";

import { getStudentEvents } from "../services/dashboard";
import { useEffect, useRef, useState } from "react";
import type { StudentEvent } from "../types/studentDashboardEventSlider";

export function useStudentDashboardEventSlider() {
  const [events, setEvents] = useState<StudentEvent[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [slide, setSlide] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const touch = useRef(0);
  const length = events?.length ?? 0;

  useEffect(() => {
    let active = true;
    getStudentEvents().then(({ data }) => {
      if (active) setEvents(Array.isArray(data) ? data : []);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    if (length < 2 || hovered || focused || touching || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setSlide((index) => (index + 1) % length), 5000);
    return () => clearInterval(timer);
  }, [length, hovered, focused, touching]);

  function navigate(offset: number) {
    if (length > 0) setSlide((index) => (index + length + offset) % length);
  }

  const event = events?.[slide];
  const image = event?.images?.[0]?.image;

  return { events, error, setError, setAttempt, slide, setSlide, setHovered, setFocused, setTouching, touch, length, navigate, event, image };
}
