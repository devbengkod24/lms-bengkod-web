export const getQuizUrl = (item) => {
  if (!item) return "#";
  const base = `/kursus/${item.course_id}`;
  const type = item.submissionable_type;

  if (type === "SubSection") return `${base}/sub-section/${item.id}`;
  if (type === "SubSubSection") return `${base}/sub-sub-section/${item.id}`;

  return `${base}/quiz/${item.id}`;
};
