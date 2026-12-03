import Button from "@/features/shared/components/Button";

const AssignmentUploadForm = ({
  uploadForm,
  formData,
  setFormData,
  onSubmit,
  onChange,
  status,
}) => {
  return (
    <div
      className={`mt-4 p-6 rounded-lg border border-gray-200 shadow-sm transition-all duration-500 ease-in-out transform ${
        uploadForm
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-10 hidden"
      }`}
    >
      <form onSubmit={onSubmit} className="space-y-6">
        {/* Answer File */}
        <div className="space-y-3">
          <label
            htmlFor="answerFile"
            className="block text-sm font-medium text-gray-700"
          >
            Upload File
          </label>

          {/* CARD SEKARANG JADI LABEL */}
          <label
            htmlFor="answerFile"
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 transition-colors hover:border-[#1E3A8A] bg-gray-50 cursor-pointer block"
          >
            <div className="flex flex-col items-center justify-center space-y-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="32px"
                viewBox="0 -960 960 960"
                width="32px"
                fill="#9CA3AF"
              >
                <path d="M440-320v-326L336-542l-56-56 200-200 200 200-56 56-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z" />
              </svg>

              <div className="text-sm text-center">
                <span className="relative font-medium text-[#1E3A8A]">
                  Upload file
                </span>
                <p className="text-xs text-gray-500">
                  PDF, DOCX, TXT, IPYNB, PY hingga 10MB
                </p>
              </div>
            </div>

            {/* INPUT TETAP SAMA, HANYA TIDAK DIBUNGKUS LABEL LAGI */}
            <input
              type="file"
              id="answerFile"
              accept=".pdf, .doc, .docx, .txt, .ipynb, .py"
              className="sr-only"
              onChange={onChange}
              required
            />

            {formData.answerFile && (
              <div className="mt-4 flex items-center justify-between bg-white p-3 rounded border">
                <div className="flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="20px"
                    viewBox="0 -960 960 960"
                    width="20px"
                    fill="#1E3A8A"
                    className="mr-2"
                  >
                    <path d="M360-240h240q17 0 28.5-11.5T640-280q0-17-11.5-28.5T600-320H360q-17 0-28.5 11.5T320-280q0 17 11.5 28.5T360-240Zm0-160h240q17 0 28.5-11.5T640-440q0-17-11.5-28.5T600-480H360q-17 0-28.5 11.5T320-440q0 17 11.5 28.5T360-400ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h287q16 0 30.5 6t25.5 17l194 194q11 11 17 25.5t6 30.5v447q0 33-23.5 56.5T720-80H240Zm280-560v-160H240v640h480v-440H560q-17 0-28.5-11.5T520-640ZM240-800v200-200 640-640Z" />
                  </svg>
                  <span className="text-sm truncate max-w-[200px]">
                    {formData.answerFile.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFormData((prev) => ({
                      ...prev,
                      answerFile: null,
                    }));
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="20px"
                    viewBox="0 -960 960 960"
                    width="20px"
                    fill="currentColor"
                  >
                    <path d="m336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z" />
                  </svg>
                </button>
              </div>
            )}
          </label>
        </div>

        {/* Comment Section */}
        <div className="space-y-2">
          <label
            htmlFor="comment"
            className="block text-sm font-medium text-gray-700"
          >
            Komentar
          </label>
          <textarea
            id="comment"
            value={formData.comment}
            onChange={onChange}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A] text-sm"
            placeholder="Tambahkan catatan untuk pengajar..."
            rows={4}
            required
          />
        </div>

        {/* Submit Button */}
        <div className="flex space-x-4">
          <Button
            text="Kirim"
            type="submit"
            className="bg-[#1E3A8A] text-white px-4 py-2 rounded-lg shadow-md hover:bg-[#152A66] transition duration-200 ease-in-out"
          />
        </div>
      </form>

      {/* Status Messages */}
      {status.error && <p className="text-red-500 mt-4">{status.error}</p>}
      {status.success && (
        <p className="text-green-500 mt-4">{status.success}</p>
      )}
    </div>
  );
};

export default AssignmentUploadForm;