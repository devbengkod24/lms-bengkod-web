interface PathDescriptionProps {
  description: string | null | undefined;
}

const PathDescription = ({ description }: PathDescriptionProps) => {
  if (!description) {
    return (
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Deskripsi
        </p>
        <p className="text-sm text-gray-400 italic">Belum ada deskripsi.</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Deskripsi
      </p>
      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
        {description}
      </p>
    </div>
  );
};

export default PathDescription;
