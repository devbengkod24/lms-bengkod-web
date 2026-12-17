import { Inter, JetBrains_Mono, Poppins } from "next/font/google";
import "./typography.css";

const inter = Inter({ subsets: ["latin"], variable: "--student-font-inter", preload: false });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--student-font-mono", preload: false });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--student-font-poppins", preload: false });

export const studentTypography = [inter.variable, mono.variable, poppins.variable].join(" ");
