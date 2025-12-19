import Link from "next/link";
import { redirect, usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";

import { logout as apiLogout } from "@/app/api/auth";

interface asideProps {
  user: string;
  open: boolean;
  setOpen: (isOpen: boolean) => void;
}

const navigations = {
  superadmin: [
    // dashboard
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="M17 1C18.1046 1 19 1.88316 19 2.9726L19 6.33992C19 7.42936 18.1046 8.31252 17 8.31252H14C12.8954 8.31252 12 7.42936 12 6.33992L12 2.9726C12 1.88316 12.8954 1 14 1L17 1Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M3 1C1.89543 1 0.999999 1.88316 0.999999 2.9726L1.00001 6.33992C1.00001 7.42936 1.89544 8.31252 3.00001 8.31252H6.00001C7.10458 8.31252 8.00001 7.42936 8.00001 6.33992L8 2.9726C8 1.88316 7.10457 1 6 1L3 1Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M17 11.6875C18.1046 11.6875 19 12.5707 19 13.6601V17.0274C19 18.1168 18.1046 19 17 19H14C12.8954 19 12 18.1168 12 17.0274L12 13.6601C12 12.5707 12.8954 11.6875 14 11.6875H17Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M3.00001 11.6875C1.89544 11.6875 1.00001 12.5707 1.00001 13.6601L1.00001 17.0274C1.00001 18.1168 1.89544 19 3.00001 19H6.00001C7.10458 19 8.00001 18.1168 8.00001 17.0274L8.00001 13.6601C8.00001 12.5707 7.10458 11.6875 6.00001 11.6875H3.00001Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Dashboard",
      link: "/dashboard/superadmin",
      child: false,
    },
    // kelas
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 24 22"
          fill="none"
        >
          <path
            d="M18.4475 17.2537L17.939 16.3926L18.4475 17.2537ZM18.939 16.3926H17.939H18.939ZM10.9657 20.4033L10.4292 21.2473L10.9657 20.4033ZM13.0555 20.4376L13.564 21.2987L13.0555 20.4376ZM1.90419 7.13662L1.39226 6.27759L1.90419 7.13662ZM1.90419 7.99565L1.39226 8.85468L1.90419 7.99565ZM12.512 13.7071L13.024 14.5661L12.512 13.7071ZM11.4882 13.7071L12.0001 12.8481L11.4882 13.7071ZM22.096 7.13662L22.6079 6.27759L22.096 7.13662ZM22.096 7.99565L21.5841 7.13662L22.096 7.99565ZM6.01768 17.2581L6.55413 16.4142L6.01768 17.2581ZM12.512 1.42515L12.0001 2.28418L12.512 1.42515ZM11.4882 1.42515L12.0001 2.28418L11.4882 1.42515ZM23.2001 7.54949C23.2001 6.9972 22.7524 6.54949 22.2001 6.54949C21.6478 6.54949 21.2001 6.9972 21.2001 7.54949H23.2001ZM21.2001 12.9495C21.2001 13.5018 21.6478 13.9495 22.2001 13.9495C22.7524 13.9495 23.2001 13.5018 23.2001 12.9495H21.2001ZM12.0001 2.28418L21.5841 7.99565L22.6079 6.27759L13.024 0.566124L12.0001 2.28418ZM21.5841 7.13662L12.0001 12.8481L13.024 14.5661L22.6079 8.85468L21.5841 7.13662ZM2.41612 7.99565L12.0001 2.28418L10.9762 0.566123L1.39226 6.27759L2.41612 7.99565ZM12.0001 12.8481L6.06606 9.31176L5.0422 11.0298L10.9762 14.5661L12.0001 12.8481ZM6.06606 9.31176L2.41612 7.13662L1.39226 8.85468L5.0422 11.0298L6.06606 9.31176ZM4.55413 10.1708V16.4142H6.55413V10.1708H4.55413ZM5.48123 18.102L10.4292 21.2473L11.5021 19.5594L6.55413 16.4142L5.48123 18.102ZM13.564 21.2987L18.956 18.1148L17.939 16.3926L12.5471 19.5766L13.564 21.2987ZM19.939 16.3926L19.939 10.1708H17.939L17.939 16.3926H19.939ZM18.956 18.1148C19.5652 17.755 19.939 17.1001 19.939 16.3926H17.939L18.956 18.1148ZM10.4292 21.2473C11.3814 21.8525 12.5925 21.8724 13.564 21.2987L12.5471 19.5766C12.2232 19.7678 11.8195 19.7611 11.5021 19.5594L10.4292 21.2473ZM1.39226 6.27759C0.416118 6.85931 0.416123 8.27296 1.39226 8.85468L2.41612 7.13662C2.7415 7.33053 2.7415 7.80174 2.41612 7.99565L1.39226 6.27759ZM12.0001 12.8481L12.0001 12.8481L10.9762 14.5661C11.6071 14.9421 12.3931 14.9421 13.024 14.5661L12.0001 12.8481ZM21.5841 7.99565C21.2587 7.80174 21.2587 7.33053 21.5841 7.13662L22.6079 8.85468C23.5841 8.27295 23.5841 6.85931 22.6079 6.27759L21.5841 7.99565ZM4.55413 16.4142C4.55413 17.0983 4.90384 17.735 5.48123 18.102L6.55413 16.4142V16.4142H4.55413ZM13.024 0.566124C12.3931 0.190199 11.6071 0.190198 10.9762 0.566123L12.0001 2.28418L12.0001 2.28418L13.024 0.566124ZM21.2001 7.54949V12.9495H23.2001V7.54949H21.2001Z"
            fill="currentColor"
          />
        </svg>
      ),
      title: "Kelas",
      link: "/dashboard/superadmin/kelas",
      child: false,
    },
    // Absensi
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 22 22"
          fill="none"
        >
          <path
            d="M8.55742 20.5574H3.75741C2.43193 20.5574 1.35741 19.4828 1.35742 18.1574L1.35751 3.75741C1.35752 2.43193 2.43204 1.35742 3.75751 1.35742H14.5578C15.8833 1.35742 16.9578 2.43194 16.9578 3.75742V8.55742M5.5578 6.15742H12.7578M5.5578 9.75742H12.7578M5.5578 13.3574H9.1578M12.1576 17.2484L17.2488 12.1573L20.6429 15.5514L15.5517 20.6426H12.1576V17.2484Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Absensi",
      link: "/dashboard/superadmin/absensi",
      child: false,
    },
    // pengguna
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 22 20"
          fill="none"
        >
          <path
            d="M15.0258 18.5708L15.0261 15.3571C15.0263 13.5819 13.5872 12.1427 11.812 12.1427H4.61481C2.83987 12.1427 1.40095 13.5815 1.40075 15.3564L1.40039 18.5708M20.6001 18.571L20.6004 15.3572C20.6005 13.5821 19.1615 12.1429 17.3863 12.1429M14.4067 2.06061C15.196 2.64624 15.7075 3.5851 15.7075 4.64343C15.7075 5.70176 15.196 6.64061 14.4067 7.22625M11.4942 4.64325C11.4942 6.41833 10.0552 7.85731 8.28013 7.85731C6.50506 7.85731 5.06608 6.41833 5.06608 4.64325C5.06608 2.86818 6.50506 1.4292 8.28013 1.4292C10.0552 1.4292 11.4942 2.86818 11.4942 4.64325Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Pengguna",
      link: "/dashboard/superadmin/pengguna",
      child: true,
      children: [
        {
          title: "Admin",
          link: "/dashboard/superadmin/pengguna/admin",
        },
        {
          title: "Dosen",
          link: "/dashboard/superadmin/pengguna/dosen",
        },
        {
          title: "Asisten",
          link: "/dashboard/superadmin/pengguna/asisten",
        },
        {
          title: "Mahasiswa",
          link: "/dashboard/superadmin/pengguna/mahasiswa",
        },
      ],
    },
    // kategori kelas
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="22px"
          viewBox="0 0 22 20"
          fill="none"
        >
          <path
            d="M15.518 8.50002H19.5337C20.1228 8.50002 20.6004 8.97759 20.6004 9.56669V15.7981V16.1C20.6004 17.2046 19.705 18.1 18.6004 18.1H3.80039M1.40039 2.96669V16C1.40039 17.1598 2.34059 18.1 3.50039 18.1V18.1C4.66019 18.1 5.60039 17.1598 5.60039 16V9.56669C5.60039 8.97759 6.07795 8.50002 6.66706 8.50002H18.4671V5.97846C18.4671 5.38935 17.9895 4.91179 17.4004 4.91179H10.3729L8.74299 2.388C8.54651 2.08378 8.2091 1.90002 7.84695 1.90002H2.46706C1.87795 1.90002 1.40039 2.37759 1.40039 2.96669Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Learning Path",
      link: "/dashboard/superadmin/learning-path",
    },
    // kursus
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="27px"
          viewBox="0 0 20 22"
          fill="none"
        >
          <path
            d="M18.4924 14.6922H4.46166C2.83029 14.6922 1.50781 16.0147 1.50781 17.6461M18.4924 14.6922V19.123C18.4924 19.9387 17.8312 20.5999 17.0155 20.5999H4.46166C2.83029 20.5999 1.50781 19.2774 1.50781 17.6461M18.4924 14.6922V2.87683C18.4924 2.06114 17.8312 1.3999 17.0155 1.3999H6.30781H4.46166C2.83029 1.3999 1.50781 2.72238 1.50781 4.35375V17.6461"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Kursus",
      link: "/dashboard/superadmin/kursus",
    },
    // pertanyaan
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 20 19"
          fill="none"
        >
          <path
            d="M17 7.5V3C17 1.89543 16.1046 1 15 1H3C1.89543 1 1 1.89543 1 3V10.8261C1 11.9307 1.89543 12.8261 3 12.8261H4.56522V17L8.73913 12.8261H9M14.163 15.3913L16.7717 18V15.3913H17C18.1046 15.3913 19 14.4959 19 13.3913V10C19 8.89543 18.1046 8 17 8H11C9.89543 8 9 8.89543 9 10V13.3913C9 14.4959 9.89543 15.3913 11 15.3913H14.163Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Pertanyaan",
      link: "/dashboard/superadmin/pertanyaan",
    },
    // feedback
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="25px"
          viewBox="0 0 22 22"
          fill="none"
        >
          <path
            d="M6.20039 8.69014V8.5999M11.0004 8.69014V8.5999M15.8004 8.69014V8.5999M10.6873 15.5912L5.67865 20.5999V15.5912H3.80039C2.47491 15.5912 1.40039 14.5167 1.40039 13.1912V3.7999C1.40039 2.47442 2.47491 1.3999 3.80039 1.3999H18.2004C19.5259 1.3999 20.6004 2.47442 20.6004 3.7999V13.1912C20.6004 14.5167 19.5259 15.5912 18.2004 15.5912H10.6873Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Feedback",
      link: "/dashboard/superadmin/feedback",
    },
    // token
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24px"
          viewBox="0 0 20 22"
          fill="none"
        >
          <path
            d="M10.0004 20.5999L18.3142 15.7999V6.1999L10.0004 1.3999L1.68652 6.1999V15.7999L10.0004 20.5999ZM10.0004 20.5999V11.5999M10.0004 11.5999L2.20037 6.7999M10.0004 11.5999L17.8004 6.7999"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Token",
      link: "/dashboard/superadmin/token",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="23px"
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="M1.41789 16.6054C1.02737 16.9959 1.02737 17.6291 1.41789 18.0196C1.80842 18.4101 2.44158 18.4101 2.83211 18.0196L1.41789 16.6054ZM6.625 12.8125L7.33211 12.1054C6.94158 11.7149 6.30842 11.7149 5.91789 12.1054L6.625 12.8125ZM8.875 15.0625L8.16789 15.7696C8.55842 16.1601 9.19158 16.1601 9.58211 15.7696L8.875 15.0625ZM13.9375 10L14.6446 9.29289C14.2541 8.90237 13.6209 8.90237 13.2304 9.29289L13.9375 10ZM17.7304 15.2071C18.1209 15.5976 18.7541 15.5976 19.1446 15.2071C19.5351 14.8166 19.5351 14.1834 19.1446 13.7929L17.7304 15.2071ZM2.83211 18.0196L7.33211 13.5196L5.91789 12.1054L1.41789 16.6054L2.83211 18.0196ZM5.91789 13.5196L8.16789 15.7696L9.58211 14.3554L7.33211 12.1054L5.91789 13.5196ZM9.58211 15.7696L14.6446 10.7071L13.2304 9.29289L8.16789 14.3554L9.58211 15.7696ZM13.2304 10.7071L17.7304 15.2071L19.1446 13.7929L14.6446 9.29289L13.2304 10.7071ZM4.375 2H15.625V0H4.375V2ZM18 4.375V15.625H20V4.375H18ZM15.625 18H4.375V20H15.625V18ZM2 15.625V4.375H0V15.625H2ZM4.375 18C3.06332 18 2 16.9367 2 15.625H0C0 18.0412 1.95875 20 4.375 20V18ZM18 15.625C18 16.9367 16.9367 18 15.625 18V20C18.0412 20 20 18.0412 20 15.625H18ZM15.625 2C16.9367 2 18 3.06332 18 4.375H20C20 1.95875 18.0412 0 15.625 0V2ZM4.375 0C1.95875 0 0 1.95875 0 4.375H2C2 3.06332 3.06332 2 4.375 2V0ZM6.75 6.0625C6.75 6.4422 6.4422 6.75 6.0625 6.75V8.75C7.54677 8.75 8.75 7.54677 8.75 6.0625H6.75ZM6.0625 6.75C5.6828 6.75 5.375 6.4422 5.375 6.0625H3.375C3.375 7.54677 4.57823 8.75 6.0625 8.75V6.75ZM5.375 6.0625C5.375 5.6828 5.6828 5.375 6.0625 5.375V3.375C4.57823 3.375 3.375 4.57823 3.375 6.0625H5.375ZM6.0625 5.375C6.4422 5.375 6.75 5.6828 6.75 6.0625H8.75C8.75 4.57823 7.54677 3.375 6.0625 3.375V5.375Z"
            fill="currentColor"
          />
        </svg>
      ),
      title: "Aset Gambar",
      link: "/dashboard/superadmin/aset-gambar",
    },
    // log aktivitas
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          enable-background="new 0 0 24 24"
          height="24px"
          viewBox="0 0 24 24"
          width="24px"
        >
          <g>
            <rect fill="none" height="24" width="24" />
            <path d="M19,3H5C3.9,3,3,3.9,3,5v14c0,1.1,0.9,2,2,2h14c1.1,0,2-0.9,2-2V5C21,3.9,20.1,3,19,3z M8,17L8,17c-0.55,0-1-0.45-1-1v-3 c0-0.55,0.45-1,1-1s1,0.45,1,1v3C9,16.55,8.55,17,8,17z M12,17L12,17c-0.55,0-1-0.45-1-1v-1c0-0.55,0.45-1,1-1s1,0.45,1,1v1 C13,16.55,12.55,17,12,17z M12,12c-0.55,0-1-0.45-1-1s0.45-1,1-1s1,0.45,1,1S12.55,12,12,12z M16,17L16,17c-0.55,0-1-0.45-1-1V8 c0-0.55,0.45-1,1-1s1,0.45,1,1v8C17,16.55,16.55,17,16,17z" />
          </g>
        </svg>
      ),
      title: "Log Aktivitas",
      link: "/dashboard/superadmin/log-aktivitas",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 24 24"
          width="24px"
        >
          <path d="M0 0h24v24H0z" fill="none" />
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z" />
        </svg>
      ),
      title: "Pilih Periode",
      link: "/dashboard/superadmin/pilih-periode",
    },
  ],
  admin: [
    // dashboard
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="M17 1C18.1046 1 19 1.88316 19 2.9726L19 6.33992C19 7.42936 18.1046 8.31252 17 8.31252H14C12.8954 8.31252 12 7.42936 12 6.33992L12 2.9726C12 1.88316 12.8954 1 14 1L17 1Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M3 1C1.89543 1 0.999999 1.88316 0.999999 2.9726L1.00001 6.33992C1.00001 7.42936 1.89544 8.31252 3.00001 8.31252H6.00001C7.10458 8.31252 8.00001 7.42936 8.00001 6.33992L8 2.9726C8 1.88316 7.10457 1 6 1L3 1Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M17 11.6875C18.1046 11.6875 19 12.5707 19 13.6601V17.0274C19 18.1168 18.1046 19 17 19H14C12.8954 19 12 18.1168 12 17.0274L12 13.6601C12 12.5707 12.8954 11.6875 14 11.6875H17Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M3.00001 11.6875C1.89544 11.6875 1.00001 12.5707 1.00001 13.6601L1.00001 17.0274C1.00001 18.1168 1.89544 19 3.00001 19H6.00001C7.10458 19 8.00001 18.1168 8.00001 17.0274L8.00001 13.6601C8.00001 12.5707 7.10458 11.6875 6.00001 11.6875H3.00001Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Dashboard",
      link: "/dashboard/admin",
      child: false,
    },
    // kelas
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 24 22"
          fill="none"
        >
          <path
            d="M18.4475 17.2537L17.939 16.3926L18.4475 17.2537ZM18.939 16.3926H17.939H18.939ZM10.9657 20.4033L10.4292 21.2473L10.9657 20.4033ZM13.0555 20.4376L13.564 21.2987L13.0555 20.4376ZM1.90419 7.13662L1.39226 6.27759L1.90419 7.13662ZM1.90419 7.99565L1.39226 8.85468L1.90419 7.99565ZM12.512 13.7071L13.024 14.5661L12.512 13.7071ZM11.4882 13.7071L12.0001 12.8481L11.4882 13.7071ZM22.096 7.13662L22.6079 6.27759L22.096 7.13662ZM22.096 7.99565L21.5841 7.13662L22.096 7.99565ZM6.01768 17.2581L6.55413 16.4142L6.01768 17.2581ZM12.512 1.42515L12.0001 2.28418L12.512 1.42515ZM11.4882 1.42515L12.0001 2.28418L11.4882 1.42515ZM23.2001 7.54949C23.2001 6.9972 22.7524 6.54949 22.2001 6.54949C21.6478 6.54949 21.2001 6.9972 21.2001 7.54949H23.2001ZM21.2001 12.9495C21.2001 13.5018 21.6478 13.9495 22.2001 13.9495C22.7524 13.9495 23.2001 13.5018 23.2001 12.9495H21.2001ZM12.0001 2.28418L21.5841 7.99565L22.6079 6.27759L13.024 0.566124L12.0001 2.28418ZM21.5841 7.13662L12.0001 12.8481L13.024 14.5661L22.6079 8.85468L21.5841 7.13662ZM2.41612 7.99565L12.0001 2.28418L10.9762 0.566123L1.39226 6.27759L2.41612 7.99565ZM12.0001 12.8481L6.06606 9.31176L5.0422 11.0298L10.9762 14.5661L12.0001 12.8481ZM6.06606 9.31176L2.41612 7.13662L1.39226 8.85468L5.0422 11.0298L6.06606 9.31176ZM4.55413 10.1708V16.4142H6.55413V10.1708H4.55413ZM5.48123 18.102L10.4292 21.2473L11.5021 19.5594L6.55413 16.4142L5.48123 18.102ZM13.564 21.2987L18.956 18.1148L17.939 16.3926L12.5471 19.5766L13.564 21.2987ZM19.939 16.3926L19.939 10.1708H17.939L17.939 16.3926H19.939ZM18.956 18.1148C19.5652 17.755 19.939 17.1001 19.939 16.3926H17.939L18.956 18.1148ZM10.4292 21.2473C11.3814 21.8525 12.5925 21.8724 13.564 21.2987L12.5471 19.5766C12.2232 19.7678 11.8195 19.7611 11.5021 19.5594L10.4292 21.2473ZM1.39226 6.27759C0.416118 6.85931 0.416123 8.27296 1.39226 8.85468L2.41612 7.13662C2.7415 7.33053 2.7415 7.80174 2.41612 7.99565L1.39226 6.27759ZM12.0001 12.8481L12.0001 12.8481L10.9762 14.5661C11.6071 14.9421 12.3931 14.9421 13.024 14.5661L12.0001 12.8481ZM21.5841 7.99565C21.2587 7.80174 21.2587 7.33053 21.5841 7.13662L22.6079 8.85468C23.5841 8.27295 23.5841 6.85931 22.6079 6.27759L21.5841 7.99565ZM4.55413 16.4142C4.55413 17.0983 4.90384 17.735 5.48123 18.102L6.55413 16.4142V16.4142H4.55413ZM13.024 0.566124C12.3931 0.190199 11.6071 0.190198 10.9762 0.566123L12.0001 2.28418L12.0001 2.28418L13.024 0.566124ZM21.2001 7.54949V12.9495H23.2001V7.54949H21.2001Z"
            fill="currentColor"
          />
        </svg>
      ),
      title: "Kelas",
      link: "/dashboard/admin/kelas",
      child: false,
    },
    // kategori kelas
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="22px"
          viewBox="0 0 22 20"
          fill="none"
        >
          <path
            d="M15.518 8.50002H19.5337C20.1228 8.50002 20.6004 8.97759 20.6004 9.56669V15.7981V16.1C20.6004 17.2046 19.705 18.1 18.6004 18.1H3.80039M1.40039 2.96669V16C1.40039 17.1598 2.34059 18.1 3.50039 18.1V18.1C4.66019 18.1 5.60039 17.1598 5.60039 16V9.56669C5.60039 8.97759 6.07795 8.50002 6.66706 8.50002H18.4671V5.97846C18.4671 5.38935 17.9895 4.91179 17.4004 4.91179H10.3729L8.74299 2.388C8.54651 2.08378 8.2091 1.90002 7.84695 1.90002H2.46706C1.87795 1.90002 1.40039 2.37759 1.40039 2.96669Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Kategori Kelas",
      link: "/dashboard/admin/kategori-kelas",
      child: false,
    },
    // Absensi
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 22 22"
          fill="none"
        >
          <path
            d="M8.55742 20.5574H3.75741C2.43193 20.5574 1.35741 19.4828 1.35742 18.1574L1.35751 3.75741C1.35752 2.43193 2.43204 1.35742 3.75751 1.35742H14.5578C15.8833 1.35742 16.9578 2.43194 16.9578 3.75742V8.55742M5.5578 6.15742H12.7578M5.5578 9.75742H12.7578M5.5578 13.3574H9.1578M12.1576 17.2484L17.2488 12.1573L20.6429 15.5514L15.5517 20.6426H12.1576V17.2484Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Absensi",
      link: "/dashboard/admin/absensi",
      child: false,
    },
    // pengguna
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 22 20"
          fill="none"
        >
          <path
            d="M15.0258 18.5708L15.0261 15.3571C15.0263 13.5819 13.5872 12.1427 11.812 12.1427H4.61481C2.83987 12.1427 1.40095 13.5815 1.40075 15.3564L1.40039 18.5708M20.6001 18.571L20.6004 15.3572C20.6005 13.5821 19.1615 12.1429 17.3863 12.1429M14.4067 2.06061C15.196 2.64624 15.7075 3.5851 15.7075 4.64343C15.7075 5.70176 15.196 6.64061 14.4067 7.22625M11.4942 4.64325C11.4942 6.41833 10.0552 7.85731 8.28013 7.85731C6.50506 7.85731 5.06608 6.41833 5.06608 4.64325C5.06608 2.86818 6.50506 1.4292 8.28013 1.4292C10.0552 1.4292 11.4942 2.86818 11.4942 4.64325Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Pengguna",
      link: "/dashboard/admin/pengguna",
      child: true,
      children: [
        {
          title: "Dosen",
          link: "/dashboard/admin/pengguna/dosen",
        },
        {
          title: "Asisten",
          link: "/dashboard/admin/pengguna/asisten",
        },
        {
          title: "Mahasiswa",
          link: "/dashboard/admin/pengguna/mahasiswa",
        },
      ],
    },
    // Learning Path
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="27px"
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M8.30065 10.0001C8.17174 10.0071 8.04339 9.97833 7.9298 9.91697C7.81622 9.85561 7.72181 9.76404 7.65702 9.65237C7.59224 9.5407 7.55959 9.41329 7.5627 9.28422C7.56581 9.15516 7.60456 9.02947 7.67465 8.92105L11.4006 3.00005C11.4592 2.89462 11.544 2.8061 11.6468 2.74308C11.7496 2.68006 11.867 2.64467 11.9875 2.64034C12.108 2.63602 12.2276 2.6629 12.3347 2.71839C12.4418 2.77388 12.5327 2.85609 12.5986 2.95705L16.3006 8.90005C16.3736 9.00484 16.4165 9.1276 16.4247 9.25503C16.433 9.38246 16.4062 9.50971 16.3472 9.623C16.2883 9.73629 16.1996 9.83131 16.0905 9.89777C15.9815 9.96423 15.8563 9.9996 15.7286 10.0001H8.30065Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M9 14H4C3.44772 14 3 14.4477 3 15V20C3 20.5523 3.44772 21 4 21H9C9.55228 21 10 20.5523 10 20V15C10 14.4477 9.55228 14 9 14Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M17.5 21C19.433 21 21 19.433 21 17.5C21 15.567 19.433 14 17.5 14C15.567 14 14 15.567 14 17.5C14 19.433 15.567 21 17.5 21Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Learning Path",
      link: "/dashboard/admin/learning-path",
    },
    // Kursus
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="27px"
          viewBox="0 0 20 22"
          fill="none"
        >
          <path
            d="M18.4924 14.6922H4.46166C2.83029 14.6922 1.50781 16.0147 1.50781 17.6461M18.4924 14.6922V19.123C18.4924 19.9387 17.8312 20.5999 17.0155 20.5999H4.46166C2.83029 20.5999 1.50781 19.2774 1.50781 17.6461M18.4924 14.6922V2.87683C18.4924 2.06114 17.8312 1.3999 17.0155 1.3999H6.30781H4.46166C2.83029 1.3999 1.50781 2.72238 1.50781 4.35375V17.6461"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Kursus",
      link: "/dashboard/admin/kursus",
    },
    // Pertanyaan
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 20 19"
          fill="none"
        >
          <path
            d="M17 7.5V3C17 1.89543 16.1046 1 15 1H3C1.89543 1 1 1.89543 1 3V10.8261C1 11.9307 1.89543 12.8261 3 12.8261H4.56522V17L8.73913 12.8261H9M14.163 15.3913L16.7717 18V15.3913H17C18.1046 15.3913 19 14.4959 19 13.3913V10C19 8.89543 18.1046 8 17 8H11C9.89543 8 9 8.89543 9 10V13.3913C9 14.4959 9.89543 15.3913 11 15.3913H14.163Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Pertanyaan",
      link: "/dashboard/admin/pertanyaan",
    },
    // Feedback
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="25px"
          viewBox="0 0 22 22"
          fill="none"
        >
          <path
            d="M6.20039 8.69014V8.5999M11.0004 8.69014V8.5999M15.8004 8.69014V8.5999M10.6873 15.5912L5.67865 20.5999V15.5912H3.80039C2.47491 15.5912 1.40039 14.5167 1.40039 13.1912V3.7999C1.40039 2.47442 2.47491 1.3999 3.80039 1.3999H18.2004C19.5259 1.3999 20.6004 2.47442 20.6004 3.7999V13.1912C20.6004 14.5167 19.5259 15.5912 18.2004 15.5912H10.6873Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Feedback",
      link: "/dashboard/admin/feedback",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24px"
          viewBox="0 0 20 22"
          fill="none"
        >
          <path
            d="M10.0004 20.5999L18.3142 15.7999V6.1999L10.0004 1.3999L1.68652 6.1999V15.7999L10.0004 20.5999ZM10.0004 20.5999V11.5999M10.0004 11.5999L2.20037 6.7999M10.0004 11.5999L17.8004 6.7999"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Token",
      link: "/dashboard/admin/token",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="23px"
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="M1.41789 16.6054C1.02737 16.9959 1.02737 17.6291 1.41789 18.0196C1.80842 18.4101 2.44158 18.4101 2.83211 18.0196L1.41789 16.6054ZM6.625 12.8125L7.33211 12.1054C6.94158 11.7149 6.30842 11.7149 5.91789 12.1054L6.625 12.8125ZM8.875 15.0625L8.16789 15.7696C8.55842 16.1601 9.19158 16.1601 9.58211 15.7696L8.875 15.0625ZM13.9375 10L14.6446 9.29289C14.2541 8.90237 13.6209 8.90237 13.2304 9.29289L13.9375 10ZM17.7304 15.2071C18.1209 15.5976 18.7541 15.5976 19.1446 15.2071C19.5351 14.8166 19.5351 14.1834 19.1446 13.7929L17.7304 15.2071ZM2.83211 18.0196L7.33211 13.5196L5.91789 12.1054L1.41789 16.6054L2.83211 18.0196ZM5.91789 13.5196L8.16789 15.7696L9.58211 14.3554L7.33211 12.1054L5.91789 13.5196ZM9.58211 15.7696L14.6446 10.7071L13.2304 9.29289L8.16789 14.3554L9.58211 15.7696ZM13.2304 10.7071L17.7304 15.2071L19.1446 13.7929L14.6446 9.29289L13.2304 10.7071ZM4.375 2H15.625V0H4.375V2ZM18 4.375V15.625H20V4.375H18ZM15.625 18H4.375V20H15.625V18ZM2 15.625V4.375H0V15.625H2ZM4.375 18C3.06332 18 2 16.9367 2 15.625H0C0 18.0412 1.95875 20 4.375 20V18ZM18 15.625C18 16.9367 16.9367 18 15.625 18V20C18.0412 20 20 18.0412 20 15.625H18ZM15.625 2C16.9367 2 18 3.06332 18 4.375H20C20 1.95875 18.0412 0 15.625 0V2ZM4.375 0C1.95875 0 0 1.95875 0 4.375H2C2 3.06332 3.06332 2 4.375 2V0ZM6.75 6.0625C6.75 6.4422 6.4422 6.75 6.0625 6.75V8.75C7.54677 8.75 8.75 7.54677 8.75 6.0625H6.75ZM6.0625 6.75C5.6828 6.75 5.375 6.4422 5.375 6.0625H3.375C3.375 7.54677 4.57823 8.75 6.0625 8.75V6.75ZM5.375 6.0625C5.375 5.6828 5.6828 5.375 6.0625 5.375V3.375C4.57823 3.375 3.375 4.57823 3.375 6.0625H5.375ZM6.0625 5.375C6.4422 5.375 6.75 5.6828 6.75 6.0625H8.75C8.75 4.57823 7.54677 3.375 6.0625 3.375V5.375Z"
            fill="currentColor"
          />
        </svg>
      ),
      title: "Aset Gambar",
      link: "/dashboard/admin/aset-gambar",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="26px"
          viewBox="0 0 20 22"
          fill="none"
        >
          <path
            d="M5.14286 6.90176H14.7812M4.48512 1.4375V3.07698M15.3125 1.4375V3.07678M18.5 6.07678L18.5 17.5625C18.5 19.2194 17.1569 20.5625 15.5 20.5625H4.5C2.84315 20.5625 1.5 19.2194 1.5 17.5625V6.07678C1.5 4.41992 2.84315 3.07678 4.5 3.07678H15.5C17.1569 3.07678 18.5 4.41992 18.5 6.07678Z"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Event",
      link: "/dashboard/admin/event",
    },
  ],
  dosen: [
    // dashboard
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 24 24"
          width="24px"
        >
          <path d="M4 13h6c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1zm0 8h6c.55 0 1-.45 1-1v-4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1zm10 0h6c.55 0 1-.45 1-1v-8c0-.55-.45-1-1-1h-6c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1zM13 4v4c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1h-6c-.55 0-1 .45-1 1z" />
        </svg>
      ),
      title: "Dashboard",
      link: "/dashboard/dosen",
      child: false,
      children: null,
    },
    // kelas
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 24 24"
          width="24px"
        >
          <path d="M5 13.18v2.81c0 .73.4 1.41 1.04 1.76l5 2.73c.6.33 1.32.33 1.92 0l5-2.73c.64-.35 1.04-1.03 1.04-1.76v-2.81l-6.04 3.3c-.6.33-1.32.33-1.92 0L5 13.18zm6.04-9.66-8.43 4.6c-.69.38-.69 1.38 0 1.76l8.43 4.6c.6.33 1.32.33 1.92 0L21 10.09V16c0 .55.45 1 1 1s1-.45 1-1V9.59c0-.37-.2-.7-.52-.88l-9.52-5.19c-.6-.32-1.32-.32-1.92 0z" />
        </svg>
      ),
      title: "Kelas",
      link: "/dashboard/dosen/kelas",
      child: false,
      children: null,
    },
    // Absensi
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 24 24"
          width="24px"
        >
          <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm1 14H8c-.55 0-1-.45-1-1s.45-1 1-1h5c.55 0 1 .45 1 1s-.45 1-1 1zm3-4H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1zm0-4H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1z" />
        </svg>
      ),
      title: "Absensi",
      link: "/dashboard/dosen/absensi",
      child: false,
    },
    // Kursus
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="27px"
          viewBox="0 0 20 22"
          fill="none"
        >
          <path
            d="M18.4924 14.6922H4.46166C2.83029 14.6922 1.50781 16.0147 1.50781 17.6461M18.4924 14.6922V19.123C18.4924 19.9387 17.8312 20.5999 17.0155 20.5999H4.46166C2.83029 20.5999 1.50781 19.2774 1.50781 17.6461M18.4924 14.6922V2.87683C18.4924 2.06114 17.8312 1.3999 17.0155 1.3999H6.30781H4.46166C2.83029 1.3999 1.50781 2.72238 1.50781 4.35375V17.6461"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      title: "Kursus",
      link: "/dashboard/dosen/kursus",
    },
  ],
  asisten: [
    // dsahboard
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 24 24"
          width="24px"
        >
          <path d="M4 13h6c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1zm0 8h6c.55 0 1-.45 1-1v-4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1zm10 0h6c.55 0 1-.45 1-1v-8c0-.55-.45-1-1-1h-6c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1zM13 4v4c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1h-6c-.55 0-1 .45-1 1z" />
        </svg>
      ),
      title: "Dashboard",
      link: "/dashboard/asisten",
      child: false,
      children: null,
    },
    // kelas
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 24 24"
          width="24px"
        >
          <path d="M5 13.18v2.81c0 .73.4 1.41 1.04 1.76l5 2.73c.6.33 1.32.33 1.92 0l5-2.73c.64-.35 1.04-1.03 1.04-1.76v-2.81l-6.04 3.3c-.6.33-1.32.33-1.92 0L5 13.18zm6.04-9.66-8.43 4.6c-.69.38-.69 1.38 0 1.76l8.43 4.6c.6.33 1.32.33 1.92 0L21 10.09V16c0 .55.45 1 1 1s1-.45 1-1V9.59c0-.37-.2-.7-.52-.88l-9.52-5.19c-.6-.32-1.32-.32-1.92 0z" />
        </svg>
      ),
      title: "Kelas",
      link: "/dashboard/asisten/kelas",
      child: false,
      children: null,
    },
    // Absensi
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 0 24 24"
          width="24px"
        >
          <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm1 14H8c-.55 0-1-.45-1-1s.45-1 1-1h5c.55 0 1 .45 1 1s-.45 1-1 1zm3-4H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1zm0-4H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1z" />
        </svg>
      ),
      title: "Absensi",
      link: "/dashboard/asisten/absensi",
      child: false,
    },
  ],
};

const Aside = ({ user, open, setOpen }: asideProps) => {
  const pathname = usePathname();
  const access_token = Cookies.get("access_token");
  let userNavigations;

  const handleLogout = async () => {
    const token = access_token;
    if (token) {
      try {
        await apiLogout();
        Cookies.remove("access_token");
        window.location.href = "/";
      } catch (error) {
        console.error("Logout failed:", error);
      }
    }
  };

  switch (user) {
    case "superadmin":
      userNavigations = navigations.superadmin;
      break;
    case "admin":
      userNavigations = navigations.admin;
      break;
    case "dosen":
      userNavigations = navigations.dosen;
      break;
    case "asisten":
      userNavigations = navigations.asisten;
      break;
    default:
      break;
  }

  const [childrenIsOpen, setChildrenIsOpen] = useState(false);

  const toggleChildren = () => {
    setChildrenIsOpen(!childrenIsOpen);
  };

  const setOpenFalse = () => {
    setOpen(false);
  };

  return (
    <div className="fixed h-screen z-10">
      <aside
        id="logo-sidebar"
        className={`fixed top-0 left-0 z-40 w-64 h-screen pt-20 bg-white border-r border-neutral4 transition-transform transform ${
          open
            ? "block translate-x-0  transition ease-in duration-300"
            : "sm:block sm:translate-x-0 -translate-x-full transition ease-out duration-300"
        }`}
        aria-label="Sidebar"
      >
        <div className="h-full px-3 pb-4 overflow-y-auto bg-white">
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
                      className={`${childrenIsOpen && "rotate-180"}`}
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
                            className={`text-sm flex items-center p-2 pl-11 text-neutral1 fill-neutral1 rounded-lg transition-all ease-in-out duration-200 ${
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
                    <span
                      className={`ms-3 text-neutral1 text-sm
                      ${
                        nav.link == pathname
                          ? "bg-primary1 text-white fill-white"
                          : ""
                      }`}
                    >
                      {nav.title}
                    </span>
                  </Link>
                </li>
              )
            )}
          </ul>
          <div className="w-full h-0.5 my-4 bg-neutral4" />
          <ul className="space-y-2 font-medium">
            <li>
              <Link
                href={`/dashboard/${user}/profile`}
                className={`flex items-center p-2 text-primary1 fill-primary1 rounded-lg transition-all ease-in-out duration-200 ${
                  `/dashboard/${user}/profile` == pathname
                    ? "bg-primary1 text-white fill-white"
                    : "hover:bg-primary5"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="22px"
                  viewBox="0 0 20 18"
                  fill="none"
                >
                  <path
                    d="M1.2373 16.5C2.56272 14.2892 5.46759 12.7762 9.99958 12.7762C14.5316 12.7762 17.4364 14.2892 18.7619 16.5M13.5996 5.1C13.5996 7.08823 11.9878 8.7 9.99958 8.7C8.01136 8.7 6.39958 7.08823 6.39958 5.1C6.39958 3.11177 8.01136 1.5 9.99958 1.5C11.9878 1.5 13.5996 3.11177 13.5996 5.1Z"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                </svg>
                <span className="ms-3 text-neutral1 text-sm">Profile</span>
              </Link>
            </li>
            <li>
              <button
                onClick={handleLogout}
                className="flex items-center w-full p-2 text-primary1 fill-primary1 rounded-lg hover:bg-red3 hover:text-red1 hover:fill-red1 focus:bg-red1 focus:text-white focus:fill-white focus:ring-4 focus:ring-red3 transition-all ease-in-out duration-200"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  fill="none"
                >
                  <path
                    d="M12.0337 16.9999L6.20039 10.9999M6.20039 10.9999L12.0337 4.9999M6.20039 10.9999H20.6004M1.40039 1.3999V20.5999"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                <span className="ms-3 text-neutral1 text-sm">Keluar</span>
              </button>
            </li>
          </ul>
        </div>
      </aside>
      <div
        className={`fixed w-full h-screen backdrop-blur-md bg-white/10 ${
          open ? "block" : "hidden sm:hidden"
        }`}
        onClick={setOpenFalse}
      />
    </div>
  );
};

export default Aside;
