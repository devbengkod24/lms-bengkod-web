import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { logout as apiLogout } from "@/app/api/auth";
import { toast } from "react-toastify";
import { useClassroom } from "@/app/component/dashboard/student/ClassroomContext";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

interface asideProps {
  user: string;
  open: boolean;
  setOpen: (isOpen: boolean) => void;
  isMobile: boolean;
}

const rawNavigations = [
  // dashboard
  {
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M7 19V12.1528C7 11.5226 7.53726 11.0116 8.2 11.0116H11.8C12.4627 11.0116 13 11.5226 13 12.1528V19M9.30457 1.21117L1.50457 6.48603C1.18802 6.7001 1 7.04665 1 7.41605V17.2882C1 18.2336 1.80589 19 2.8 19H17.2C18.1941 19 19 18.2336 19 17.2882V7.41605C19 7.04665 18.812 6.70011 18.4954 6.48603L10.6954 1.21117C10.2791 0.92961 9.72092 0.929609 9.30457 1.21117Z"
          fill="#1E3A8A"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
    title: "Dashboard",
    link: "/dashboard/student",
    child: false,
  },
  // kelas
  {
    icon: (
      <svg
        width="18"
        height="20"
        viewBox="0 0 18 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M15.0012 8.2L15.0001 8.2C14.577 8.2 14.1863 8.20061 13.7984 8.2763L13.6753 8.30032L13.6001 8.19994C13.1069 7.54187 12.4775 6.99808 11.7547 6.60577L11.5298 6.48369L11.7026 6.29494C12.3114 5.63003 12.6494 4.76138 12.6501 3.85985C12.6501 2.88921 12.2645 1.95834 11.5781 1.27199C10.8918 0.585606 9.96083 0.2 8.99013 0.2C8.01944 0.2 7.08851 0.585606 6.40212 1.27199C5.71578 1.95834 5.33017 2.88921 5.33013 3.85985L15.0012 8.2ZM15.0012 8.2C15.7198 8.19631 16.4373 8.25884 17.1445 8.3868C17.328 8.42047 17.494 8.51721 17.6137 8.66029C17.7334 8.80335 17.7993 8.98373 17.8001 9.17025C17.8001 9.17041 17.8001 9.17057 17.8001 9.17073L17.8001 17.42L17.8001 17.4203C17.8003 17.5379 17.7746 17.654 17.7248 17.7604C17.6751 17.8669 17.6024 17.9611 17.5121 18.0363L17.5112 18.0371C17.4215 18.1128 17.3162 18.1678 17.2028 18.1982C17.09 18.2285 16.9719 18.2336 16.8568 18.2134C16.8563 18.2133 16.8557 18.2132 16.8552 18.2131L16.8201 18.41L15.0012 8.2ZM9.01479 1.80054L9.00013 1.79946L8.98548 1.80054C8.46666 1.83866 7.98147 2.07166 7.62736 2.45274C7.27324 2.83383 7.07642 3.33478 7.07642 3.855C7.07642 4.37522 7.27324 4.87617 7.62736 5.25726C7.98147 5.63834 8.46666 5.87134 8.98548 5.90946L9.00013 5.91054L9.01479 5.90946C9.53361 5.87134 10.0188 5.63834 10.3729 5.25726C10.727 4.87617 10.9238 4.37522 10.9238 3.855C10.9238 3.33478 10.727 2.83383 10.3729 2.45274C10.0188 2.07166 9.53361 1.83866 9.01479 1.80054ZM7.91622 17.5115L8.20013 17.6428V17.33V11.33V11.2173L8.10368 11.1589C7.04644 10.5191 5.88171 10.0767 4.66628 9.85329L4.64836 9.85H4.63013H4.53519C3.68854 9.72244 2.82884 9.70605 1.9779 9.80124L1.80013 9.82113V10V16.28V16.5116L2.02923 16.4779C2.3525 16.4303 2.66811 16.43 3.00011 16.43C4.6978 16.4302 6.37519 16.7992 7.91622 17.5115ZM8.9002 9.77324L8.99942 9.83048L9.099 9.77386C9.85963 9.34133 10.6645 8.99168 11.4997 8.73091L11.8635 8.61736L11.5634 8.3825C10.8316 7.80978 9.93062 7.49589 9.0014 7.49V7.48997L8.99758 7.49002C8.0659 7.5019 7.16461 7.82326 6.43558 8.40352L6.13438 8.64325L6.5037 8.75187C6.83371 8.84893 7.15543 8.97553 7.48683 9.10608L7.52216 9.12H7.56013H7.5802C8.03361 9.30949 8.47451 9.52768 8.9002 9.77324ZM15.9801 16.479L16.2001 16.5011V16.28V10V9.81999L16.0211 9.8011C15.1999 9.71446 14.3709 9.73426 13.5547 9.86H13.3701H13.3538L13.3377 9.86264C12.1244 10.0618 10.9584 10.4839 9.89868 11.1076L9.80013 11.1656V11.28V17.28V17.5919L10.0836 17.4618C11.9267 16.6155 13.9622 16.2762 15.9801 16.479Z"
          fill="#1E3A8A"
          stroke="white"
          strokeWidth="0.4"
        />
      </svg>
    ),
    title: "Kelas",
    link: "/dashboard/student/pengguna",
    child: true,
    children: [
      {
        title: "Bengkel Koding",
        link: "/dashboard/student/classroom/bengkel-koding",
      },
    ],
  },
  {
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M16.9186 9.85858L16.5866 10.1906L17.056 10.2C17.7889 10.2146 18.4867 10.5161 18.9998 11.0396C19.5128 11.5631 19.8001 12.267 19.8 13V13V17C19.8 17.7426 19.505 18.4548 18.9799 18.9799C18.4548 19.505 17.7426 19.8 17 19.8H3C2.25739 19.8 1.5452 19.505 1.0201 18.9799C0.494999 18.4548 0.2 17.7426 0.2 17V3C0.2 2.25739 0.494999 1.5452 1.0201 1.0201C1.5452 0.494999 2.25739 0.2 3 0.2H7H7.00004C7.73304 0.199853 8.43688 0.487153 8.9604 1.0002C9.48392 1.51325 9.78538 2.21114 9.80004 2.944L9.80948 3.41608L10.142 3.08084L11.3613 1.85151C11.3614 1.85141 11.3615 1.85131 11.3616 1.8512C11.8866 1.32705 12.5981 1.03264 13.34 1.03264C14.082 1.03264 14.7937 1.32716 15.3187 1.85151L15.3188 1.85167L18.1485 4.67133C18.1485 4.67135 18.1485 4.67137 18.1485 4.67138C18.6729 5.19638 18.9674 5.90802 18.9674 6.65C18.9674 7.392 18.6728 8.10367 18.1485 8.62867L16.9186 9.85858ZM9.85858 5.61858L9.8 5.67716V5.76V14.24V14.7186L10.1405 14.3823L14.1405 10.4323L14.1414 10.4314L17.0214 7.55142L17.0218 7.551C17.2453 7.32617 17.3708 7.02202 17.3708 6.705C17.3708 6.38818 17.2455 6.08423 17.0223 5.85943C17.0221 5.85929 17.022 5.85914 17.0218 5.859L14.1927 2.97982L14.1927 2.97981L14.191 2.97816C13.9662 2.75466 13.662 2.62921 13.345 2.62921C13.028 2.62921 12.7238 2.75466 12.499 2.97816L12.4986 2.97858L9.85858 5.61858ZM9.631 17.9346L9.53913 18.2H9.82H17C17.3183 18.2 17.6235 18.0736 17.8485 17.8485C18.0736 17.6235 18.2 17.3183 18.2 17V13C18.2 12.6817 18.0736 12.3765 17.8485 12.1515C17.6235 11.9264 17.3183 11.8 17 11.8H15.07H14.9872L14.9286 11.8586L9.84858 16.9386L9.79265 16.9945L9.7901 17.0736C9.78065 17.3669 9.72701 17.6572 9.631 17.9346ZM4.55554 14.3348C4.6871 14.2469 4.84177 14.2 5 14.2C5.21217 14.2 5.41566 14.2843 5.56569 14.4343C5.71571 14.5843 5.8 14.7878 5.8 15C5.8 15.1582 5.75308 15.3129 5.66518 15.4445C5.57727 15.576 5.45233 15.6786 5.30615 15.7391C5.15997 15.7997 4.99911 15.8155 4.84393 15.7846C4.68874 15.7538 4.5462 15.6776 4.43431 15.5657C4.32243 15.4538 4.24624 15.3113 4.21537 15.1561C4.1845 15.0009 4.20035 14.84 4.2609 14.6939C4.32145 14.5477 4.42399 14.4227 4.55554 14.3348ZM7.84853 17.8485C8.07357 17.6235 8.2 17.3183 8.2 17V3C8.2 2.68174 8.07357 2.37652 7.84853 2.15147C7.62348 1.92643 7.31826 1.8 7 1.8H3C2.68174 1.8 2.37652 1.92643 2.15147 2.15147C1.92643 2.37652 1.8 2.68174 1.8 3V17C1.8 17.3183 1.92643 17.6235 2.15147 17.8485C2.37652 18.0736 2.68174 18.2 3 18.2H7C7.31826 18.2 7.62348 18.0736 7.84853 17.8485Z"
          fill="currentColor"
          stroke="white"
          strokeWidth="0.4"
        />
      </svg>
    ),
    title: "Learning Path",
    link: "/dashboard/student/learning-path",
    child: false,
  },
  {
    icon: (
      <svg
        width="19"
        height="20"
        viewBox="0 0 19 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="currentColor"
          stroke="white"
          strokeWidth="0.4"
          d="m18.5 15.9.003.003a.8.8 0 0 1 0 .824l-.002.003a.8.8 0 0 1-.696.4H14.82l-.058.098-1.46 2.46-.001.002a.67.67 0 0 1-.131.162l-.005.004a.8.8 0 0 1-.56.224h-.127a.8.8 0 0 1-.572-.381v-.001L9.977 16.35l-.172-.3-.174.3-1.93 3.32a.802.802 0 0 1-.571.39h-.125a.801.801 0 0 1-.552-.224l-.004-.003a.798.798 0 0 1-.143-.176l-1.46-2.46-.058-.097H1.804A.802.802 0 0 1 1 16.3a.8.8 0 0 1 .107-.4l2.71-4.68.056-.097-.053-.099a6.7 6.7 0 0 1-.816-3.223 6.801 6.801 0 0 1 11.608-4.81 6.8 6.8 0 0 1 1.176 8.033l-.053.099.056.097 2.71 4.68ZM6.823 17.433l.174.29.17-.292 1.53-2.62.144-.245-.28-.053a6.8 6.8 0 0 1-3.467-1.787l-.184-.178-.128.222-1.43 2.48-.173.3h2.075a.8.8 0 0 1 .679.392l.89 1.49Zm7.534-1.883h.001l1.73-.03.34-.006-.17-.294-1.43-2.48-.127-.221-.184.177a6.86 6.86 0 0 1-3.46 1.788l-.275.052.14.244 1.52 2.65.17.296.175-.293.89-1.49a.802.802 0 0 1 .68-.393Zm-7.441-3.426a5.2 5.2 0 1 0 5.778-8.647 5.2 5.2 0 0 0-5.778 8.647Z"
        />
      </svg>
    ),
    title: "Sertifikat",
    link: "/dashboard/student/sertifikat",
    child: false,
  },
  // Riwayat Kelas
  {
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M3 12a9 9 0 1 0 3-6.7L3 8"
          stroke="#1E3A8A"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M3 3v5h5"
          stroke="#1E3A8A"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M12 7v5l3 2"
          stroke="#1E3A8A"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    ),
    title: "Riwayat Kelas",
    link: "/dashboard/student/kelas",
    child: true,
    children: [],
  },
];

const Aside = ({ open, setOpen, isMobile }: asideProps) => {
  const { classrooms: listClassroom, historyClassrooms, isLoading } =
    useClassroom();
  const pathname = usePathname();
  let userNavigations;

  const updatedNavigations = rawNavigations.map((nav) => {
    if (nav.title === "Kelas") {
      return {
        ...nav,
        children: listClassroom.flatMap((categoryClassrooms) =>
          categoryClassrooms.classrooms.map((classroom) => ({
            title: classroom.name,
            link: `/dashboard/student/classroom/${classroom.id}`,
          })),
        ),
      };
    }
    if (nav.title === "Riwayat Kelas") {
      return {
        ...nav,
        children: historyClassrooms.flatMap((categoryClassrooms) =>
          categoryClassrooms.classrooms.map((classroom) => ({
            title: classroom.name,
            link: `/dashboard/student/classroom/${classroom.id}`,
          })),
        ),
      };
    }
    return nav;
  });

  userNavigations = updatedNavigations;

  const [childrenIsOpen, setChildrenIsOpen] = React.useState(false);
  const [riwayatIsOpen, setRiwayatIsOpen] = React.useState(false);

  const toggleChildren = () => {
    setChildrenIsOpen(!childrenIsOpen);
  };

  const toggleRiwayat = () => {
    setRiwayatIsOpen(!riwayatIsOpen);
  };

  const setOpenFalse = () => {
    setOpen(false);
  };

  const handleLogout = async () => {
    try {
      await apiLogout();
      window.location.href = "/";
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Logout failed"));
    }
  };

  // if (!open) {
  //   return (
  //     <div className="fixed h-screen z-10">
  //       <aside
  //         id="logo-sidebar"
  //         className="fixed top-0 left-0 z-40 w-0 h-screen bg-white border-r border-neutral4 transition-all duration-300 ease-in-out overflow-hidden"
  //         aria-label="Sidebar"
  //       >
  //       </aside>
  //     </div>
  //   );
  // }

  return (
      <aside
      id="logo-sidebar"
      className={`fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-neutral4
        transition-transform duration-300 ease-in-out overflow-hidden
        ${isMobile ? "z-[70] shadow-2xl" : "z-30"}
        ${open ? "translate-x-0" : "-translate-x-full"}`}
      aria-label="Sidebar"
    >
        <div className="h-full px-3 pb-4 overflow-y-auto bg-white [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]">
          <div className="flex items-center justify-center py-6 pr-3">
            <Link href="/">
              <Image
                src={"/logo/bengkelkoding-text.png"}
                alt="Bengkel Koding"
                width={120}
                height={120}
              />
            </Link>
          </div>
          <ul className="space-y-2 font-medium">
            {userNavigations?.map((nav, index) =>
              nav.child ? (
                <li key={index}>
                  <button
                    id={
                      nav.title === "Kelas"
                        ? "tour-kelas"
                        : nav.title === "Riwayat Kelas"
                          ? "tour-riwayat-kelas"
                          : undefined
                    }
                    type="button"
                    className="flex items-center w-full p-2 text-primary1 fill-primary1 rounded-lg hover:bg-primary5 transition-all ease-in-out duration-200"
                    aria-controls={`dropdown-${index}`}
                    data-collapse-toggle={`dropdown-${index}`}
                    onClick={
                      nav.title === "Kelas"
                        ? toggleChildren
                        : nav.title === "Riwayat Kelas"
                        ? toggleRiwayat
                        : toggleChildren
                    }
                  >
                    {nav.icon}
                    <span className="flex-1 ms-3 text-left whitespace-nowrap text-neutral1 text-sm">
                      {nav.title}
                    </span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="24px"
                      viewBox="0 0 24 24"
                      width="24px"
                      className={`${
                        (nav.title === "Kelas" && childrenIsOpen) ||
                        (nav.title === "Riwayat Kelas" && riwayatIsOpen)
                          ? "rotate-180"
                          : ""
                      }`}
                    >
                      <path d="M8.71 11.71l2.59 2.59c.39.39 1.02.39 1.41 0l2.59-2.59c.63-.63.18-1.71-.71-1.71H9.41c-.89 0-1.33 1.08-.7 1.71z" />
                    </svg>
                  </button>
                  {((nav.title === "Kelas" && childrenIsOpen) ||
                    (nav.title === "Riwayat Kelas" && riwayatIsOpen)) && (
                    <ul
                      id={`dropdown-${index}`}
                      className="py-2 space-y-2"
                    >
                      {nav.children?.map((nc, i) => (
                        <li key={i}>
                          <Link
                            href={nc.link}
                            className={`pl-10 text-neutral1 text-sm flex items-center p-2 rounded-lg transition-all ease-in-out duration-200 ${
                              nc.link == pathname
                                ? "bg-primary1 text-white"
                                : "hover:bg-primary5"
                            }`}
                          >
                            {nc.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li
                    key={index}
                    id={
                      nav.title === "Dashboard"
                        ? "tour-dashboard"
                        : nav.title === "Learning Path"
                          ? "tour-learning-path"
                          : nav.title === "Sertifikat"
                            ? "tour-sertifikat"
                            : undefined
                    }
                  >
                    <Link
                      href={nav.link}
                      className={`flex items-center p-2 text-primary1 fill-primary1 rounded-lg transition-all ease-in-out duration-200 ${
                        nav.link == pathname
                          ? "bg-primary1 text-white fill-white"
                          : "hover:bg-primary5"
                      }`}
                    >
                    {nav.icon}
                    <span className={`ms-3 text-neutral1 text-sm ${
                      nav.link == pathname
                        ? "bg-primary1 text-white fill-white"
                        : ""
                    }`}>
                      {nav.title}
                    </span>
                  </Link>
                </li>
              ),
            )}
          </ul>
          <div className="w-full h-0.5 my-4 bg-neutral4" />

            <ul className="space-y-2 font-medium">
              {/* Lihat Panduan Lagi */}
              <li>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new Event("restart-student-tour"))
                  }
                  className="flex items-center w-full p-2 text-primary1 fill-primary1 rounded-lg hover:bg-primary5 transition-all ease-in-out duration-200"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 12a9 9 0 1 0 3-6.7" />
                    <path d="M3 4v6h6" />
                  </svg>

                  <span className="ms-3 text-neutral1 text-sm">
                    Lihat Panduan Lagi
                  </span>
                </button>
              </li>

              {/* Keluar */}
              <li>
                <button
                  id="tour-keluar"
                  onClick={handleLogout}
                  className="flex items-center w-full p-2 text-neutral2 fill-neutral2 rounded-lg hover:bg-red-100 hover:text-red1 hover:fill-red1 transition-all ease-in-out duration-200"
                >
                  {/* SVG logout yang sekarang */}
                  <span className="ms-3 text-neutral1 text-sm">
                    Keluar
                  </span>
                </button>
              </li>
            </ul>
        </div>
      </aside>
    
  );
};

export default Aside;
