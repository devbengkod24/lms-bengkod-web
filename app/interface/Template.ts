export interface TemplateData {
  id: string;
  name: string;
  type: string;
  category: "quiz" | "tugas" | "artikel";
  icon: string;
  color: string;
  desc: string;
  components: string[];
}

export interface TemplateResponse {
  data: TemplateData[];
}

// export const TEMPLATE_DUMMY: TemplateData[] = [
//   {
//     id: "essay",
//     name: "Soal Essay",
//     type: "Long Text",
//     category: "tugas",
//     icon: "lt",
//     color: "#f97316",
//     desc: "Template soal uraian/essay. Cocok untuk jawaban panjang dan penjelasan mendalam.",
//     components: ["Long Text", "Short Text"],
//   },
//   {
//     id: "art_pengantar",
//     name: "Pengantar Materi",
//     type: "Rich Text",
//     category: "artikel",
//     icon: "rt",
//     color: "#3b82f6",
//     desc: "Template artikel pengantar dengan teks + gambar ilustrasi. Cocok untuk pembuka topik baru.",
//     components: ["Rich Text", "Image"],
//   },
// ];