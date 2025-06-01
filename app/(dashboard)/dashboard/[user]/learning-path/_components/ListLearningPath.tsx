import Image from "next/image";
import Link from "next/link";

const ListLearningPath = ({ allLearningPath, onClickDelete }) => {
  return (
    <table className="w-full text-sm text-left rtl:text-right text-neutral3 rounded-lg overflow-hidden">
      <thead className="text-sm text-neutral2 bg-gray-100">
        <tr>
          <th scope="col" className="w-4 p-4">
            <div className="flex items-center">No</div>
          </th>
          <th scope="col" className="px-6 py-3">
            Image
          </th>
          <th scope="col" className="px-6 py-3">
            Nama Admin
          </th>
          <th scope="col" className="px-6 py-3">
            Description
          </th>
          <th scope="col" className="px-6 py-3"></th>
        </tr>
      </thead>
      <tbody>
        {allLearningPath && allLearningPath.data ? (
          allLearningPath.data.map((learningPath, index) => (
            <tr key={index} className="bg-white border-b hover:bg-gray-50">
              <td className="w-4 p-4">
                <div className="flex items-center">{index + 1}</div>
              </td>
              <td className="px-6">
                <Image
                  src={learningPath.image}
                  alt={learningPath.name}
                  width={150}
                  height={96}
                  className="max-w-24 rounded-md"
                />
              </td>
              <td className="px-6 py-4 min-w-48 font-semibold">
                {learningPath.name}
              </td>
              <td className="px-6 py-4">{learningPath.description}</td>

              <td className="px-6 py-4">
                <div className="flex gap-1">
                  <Link
                    href={`learning-path/${learningPath.id}`}
                    className="block bg-blue2 p-1 rounded-md fill-white hover:bg-blue1 transition-all ease-in-out duration-150"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="18px"
                      viewBox="0 0 24 24"
                      width="18px"
                    >
                      <path d="M0 0h24v24H0V0z" fill="none" />
                      <path d="M12 4C7 4 2.73 7.11 1 11.5 2.73 15.89 7 19 12 19s9.27-3.11 11-7.5C21.27 7.11 17 4 12 4zm0 12.5c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                    </svg>
                  </Link>
                  <Link
                    href={`learning-path/${learningPath.id}/edit`}
                    className="block bg-yellow2 p-1 rounded-md fill-white hover:bg-yellow1 transition-all ease-in-out duration-150"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="18px"
                      viewBox="0 0 24 24"
                      width="18px"
                    >
                      <path d="M0 0h24v24H0V0z" fill="none" />
                      <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                    </svg>
                  </Link>
                  <button
                    onClick={() =>
                      onClickDelete(learningPath.id, learningPath.name)
                    }
                    className="block bg-red2 p-1 rounded-md fill-white hover:bg-red1 transition-all ease-in-out duration-150"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="18px"
                      viewBox="0 0 24 24"
                      width="18px"
                    >
                      <path d="M0 0h24v24H0V0z" fill="none" />
                      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={6} className="text-center p-4">
              Loading data...
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};

export default ListLearningPath;
