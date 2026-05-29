import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { getStudentClassroomsV2 } from "@/app/api/student/dashboard";
import { toast } from "react-toastify";

interface asideProps {
  user: string;
  open: boolean;
  setOpen: (isOpen: boolean) => void;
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
          fill="#1E3A8A"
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
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        className="text-primary1"
      >
        <path
          fill="#1E3A8A"
          stroke="white"
          strokeWidth="0.4"
          d="M17.0001 16.78H14.1301L12.6701 19.24C12.6247 19.3184 12.5673 19.3893 12.5001 19.45C12.3122 19.6311 12.061 19.7316 11.8001 19.73L17.0001 16.78ZM17.0001 16.78C17.1763 16.7807 17.3495 16.7348 17.5023 16.647M17.0001 16.78L17.5023 16.647M17.5023 16.647C17.6551 16.5592 17.782 16.4326 17.8701 16.28M17.5023 16.647L17.8701 16.28M17.8701 16.28C17.9635 16.1245 18.0129 15.9464 18.0129 15.765M17.8701 16.28L18.0129 15.765M18.0129 15.765C18.0129 15.5836 17.9635 15.4055 17.8701 15.25L18.0129 15.765ZM17.697 15.3502L17.697 15.3502L17.6986 15.353C17.7734 15.4774 17.8129 15.6198 17.8129 15.765C17.8129 15.9102 17.7734 16.0526 17.6986 16.177L17.6969 16.18C17.6264 16.3021 17.5249 16.4034 17.4027 16.4736C17.2804 16.5439 17.1418 16.5806 17.0009 16.58H17.0001H14.1301H14.0162L13.9581 16.6779L12.4981 19.1379L12.497 19.1398C12.462 19.2002 12.4178 19.2548 12.366 19.3015L12.366 19.3015L12.3613 19.306C12.211 19.4509 12.01 19.5313 11.8013 19.53H11.8001H11.6738C11.5581 19.5131 11.4475 19.4711 11.3498 19.4068C11.249 19.3406 11.1645 19.2524 11.1026 19.1488C11.1024 19.1484 11.1021 19.1481 11.1019 19.1477L9.17337 15.8002L9.00085 15.5007L8.82717 15.7995L6.89717 19.1195L6.89696 19.1198C6.83591 19.2254 6.75156 19.3155 6.65035 19.3835C6.5527 19.449 6.44184 19.4922 6.3257 19.51L6.20087 19.51C6.20072 19.51 6.20057 19.51 6.20042 19.51C5.99461 19.5091 5.79706 19.4288 5.64887 19.286L5.64891 19.286L5.64529 19.2826C5.58932 19.2313 5.54094 19.1722 5.50163 19.1072C5.50152 19.107 5.5014 19.1068 5.50129 19.1066L4.04206 16.6479L3.98395 16.55H3.87007H1.00007L0.999277 16.55C0.858578 16.5506 0.72022 16.514 0.598161 16.444C0.476103 16.374 0.374661 16.2731 0.304069 16.1514C0.233477 16.0297 0.196233 15.8915 0.196094 15.7508C0.195955 15.6101 0.232905 15.4719 0.303216 15.3501C0.303236 15.3501 0.303257 15.35 0.303277 15.35L3.01315 10.6702L3.06944 10.573L3.01572 10.4744C2.47725 9.48539 2.19673 8.37665 2.20007 7.25059V7.25C2.20007 5.44653 2.9165 3.71692 4.19175 2.44167C5.46699 1.16643 7.1966 0.45 9.00007 0.45C10.8035 0.45 12.5332 1.16643 13.8084 2.44167C15.0836 3.71692 15.8001 5.44653 15.8001 7.25L15.8001 7.25059C15.8034 8.37665 15.5229 9.48539 14.9844 10.4744L14.9307 10.573L14.987 10.6702L17.697 15.3502ZM6.01837 16.8826L6.19202 17.1733L6.36278 16.8809L7.89278 14.2609L8.03599 14.0156L7.75685 13.9634C6.45107 13.7191 5.24544 13.0977 4.28885 12.176L4.10461 11.9985L3.97681 12.2201L2.54681 14.7001L2.37388 15H2.72007H4.449C4.58614 15.0016 4.72058 15.0384 4.83941 15.1069C4.95852 15.1755 5.05792 15.2737 5.12803 15.392L5.12837 15.3926L6.01837 16.8826ZM13.5521 15L13.5535 15L15.2835 14.97L15.6229 14.9641L15.4533 14.6701L14.0233 12.1901L13.8958 11.9689L13.7116 12.1457C12.7554 13.0633 11.554 13.6842 10.2524 13.9336L9.9771 13.9863L10.1166 14.2295L11.6366 16.8795L11.8066 17.1759L11.9818 16.8826L12.8718 15.3926L12.8721 15.392C12.9422 15.2737 13.0416 15.1755 13.1607 15.1069C13.2798 15.0382 13.4146 15.0014 13.5521 15ZM6.11111 11.5736C6.96624 12.145 7.97161 12.45 9.00007 12.45C10.3792 12.45 11.7018 11.9021 12.677 10.927C13.6522 9.95177 14.2001 8.62913 14.2001 7.25C14.2001 6.22154 13.8951 5.21617 13.3237 4.36103C12.7523 3.5059 11.9402 2.8394 10.99 2.44583C10.0399 2.05225 8.9943 1.94927 7.9856 2.14992C6.9769 2.35056 6.05035 2.84581 5.32312 3.57304C4.59588 4.30028 4.10063 5.22683 3.89999 6.23553C3.69935 7.24423 3.80232 8.28978 4.1959 9.23995C4.58948 10.1901 5.25597 11.0023 6.11111 11.5736Z"
          strokeWidth="0.4"
        />
      </svg>
    ),
    title: "Sertifikat",
    link: "/dashboard/student/sertifikat",
    child: false,
  },
];

const Aside = ({ open, setOpen }: asideProps) => {
  const [listClassroom, setListClassroom] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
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
    return nav;
  });

  userNavigations = updatedNavigations;

  const [childrenIsOpen, setChildrenIsOpen] = useState(false);

  const toggleChildren = () => {
    setChildrenIsOpen(!childrenIsOpen);
  };

  const setOpenFalse = () => {
    setOpen(false);
  };

  useEffect(() => {
    const fetchListClassroom = async () => {
      try {
        const responseListClassroom = await getStudentClassroomsV2();
        setListClassroom(responseListClassroom.data);
      } catch (error) {
        toast.error("Gagal memuat daftar kelas. Silakan coba lagi.");
      }
      setIsLoading(false);
    };
    fetchListClassroom();
  }, []);

  if (isLoading) {
    return (
      <div className="fixed h-screen z-10 w-64 pt-20 bg-white border-r border-neutral4 animate-pulse">
        <div className="h-full px-3 pb-4 overflow-y-auto">
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center space-x-3 p-2">
                <div className="w-6 h-6 bg-neutral4 rounded" />
                <div className="h-4 bg-neutral4 rounded w-2/3" />
              </div>
            ))}
            <div className="w-full h-0.5 my-4 bg-neutral4" />
            <div className="flex items-center space-x-3 p-2">
              <div className="w-6 h-6 bg-neutral4 rounded" />
              <div className="h-4 bg-neutral4 rounded w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!open) {
    return (
      <div className="fixed h-screen z-10">
        <aside
          id="logo-sidebar"
          className="fixed top-0 left-0 z-40 w-0 h-screen bg-white border-r border-neutral4 transition-all duration-300 ease-in-out overflow-hidden"
          aria-label="Sidebar"
        >
        </aside>
      </div>
    );
  }

  return (
    <div className="fixed h-screen z-10">
      <aside
        id="logo-sidebar"
        className="fixed top-0 left-0 z-40 h-screen bg-white border-r border-neutral4 transition-all duration-300 ease-in-out overflow-hidden w-64"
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
                    type="button"
                    className="flex items-center w-full p-2 text-primary1 fill-primary1 rounded-lg hover:bg-primary5 transition-all ease-in-out duration-200"
                    aria-controls="dropdown-example"
                    data-collapse-toggle="dropdown-example"
                    onClick={toggleChildren}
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
                      className={`${childrenIsOpen ? "rotate-180" : ""}`}
                    >
                      <path d="M8.71 11.71l2.59 2.59c.39.39 1.02.39 1.41 0l2.59-2.59c.63-.63.18-1.71-.71-1.71H9.41c-.89 0-1.33 1.08-.7 1.71z" />
                    </svg>
                  </button>
                  {childrenIsOpen && (
                    <ul id="dropdown-example" className="py-2 space-y-2">
                      {nav.children?.map((nc, i) => (
                        <li key={i}>
                          <Link
                            href={nc.link}
                            className={`flex items-center p-2 pl-11 text-neutral1 fill-neutral1 rounded-lg transition-all ease-in-out duration-200 ${
                              nc.link == pathname
                                ? "bg-primary1 text-white fill-white"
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
                <li key={index}>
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
          <ul className="space-y-2 font-normal">
            <li>
              <Link
                href={`/dashboard/student/profile`}
                className={`flex items-center p-2 text-neutral1 fill-neutral1 rounded-lg transition-all ease-in-out duration-200 ${
                  `/dashboard/student/profile` == pathname
                    ? "bg-primary1 text-white fill-white"
                    : "hover:bg-primary5"
                }`}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1 16.0936C1 12.9473 3.62857 10.3967 9 10.3967C14.3714 10.3967 17 12.9473 17 16.0936C17 16.5941 16.6348 16.9999 16.1843 16.9999H1.81569C1.3652 16.9999 1 16.5941 1 16.0936Z"
                    stroke="#1E3A8A"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M12 3.99992C12 5.65678 10.6569 6.99992 9 6.99992C7.34314 6.99992 6 5.65678 6 3.99992C6 2.34307 7.34314 0.999924 9 0.999924C10.6569 0.999924 12 2.34307 12 3.99992Z"
                    stroke="#1E3A8A"
                    strokeWidth="1.5"
                  />
                </svg>
                <span className="ms-3">Profile</span>
              </Link>
            </li>
          </ul>
        </div>
      </aside>
      <div
        className={`fixed inset-0 z-30 bg-white/10 lg:hidden ${
          open ? "block" : "hidden"
        }`}
        onClick={setOpenFalse}
      />
    </div>
  );
};

export default Aside;
