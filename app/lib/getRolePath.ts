export const getRolePath = (role: string) => {
  switch (role) {
    case "assistant":
      return "asisten";
    case "lecture":
      return "dosen";
    default:
      return "user"; // Nilai default jika tidak cocok
  }
};
