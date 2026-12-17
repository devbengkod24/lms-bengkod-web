"use client";

import { logout, getProfile } from "../services/dashboard-navigation";
import { useState, useEffect, useRef } from "react";

export function useStudentHeader() {
  // State to manage the visibility of the dropdown
  const [dropdownVisible, setDropdownVisible] = useState(false);

  // Reference to the dropdown container
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Function to toggle the dropdown visibility
  const toggleDropdown = () => {
    setDropdownVisible((prev) => !prev);
  };

  // Close the dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Check if the click is outside of the dropdown
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownVisible(false);
      }
    };

    // Add event listener when the component mounts
    document.addEventListener("mousedown", handleClickOutside);

    // Clean up the event listener when the component unmounts
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []); // Attach event listener once on mount

  const [profile, setProfile] = useState({
    id: 0,
    identity_code: "",
    name: "",
    email: "",
    role: "",
    image: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      const responseProfile = await getProfile();
      setProfile(responseProfile.data);
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    await logout();
  };

  return { dropdownVisible, toggleDropdown, dropdownRef, profile, handleLogout };
}
