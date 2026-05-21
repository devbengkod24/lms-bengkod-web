import React from "react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="p-4 text-center">
      <p className="text-xs text-neutral3">© 2023-{currentYear} bengkelkoding.dinus.ac.id All rights reserved.</p>
    </footer>
  );
};

export default Footer;
