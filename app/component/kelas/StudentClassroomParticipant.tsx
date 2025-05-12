import Image from "next/image";
import { useState, useEffect } from "react";

const StudentClassroomParticipant = ({ lecture, assistants, students }) => {
  return (
    <section className="flex flex-col gap-4 animate-fadeIn">
      {/* Pengajar */}
      <div>
        <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-4 lg:px-6 text-base rounded-t-[8px]">
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4.40088 18.3344C4.86205 17.8179 7.02193 15.4411 7.65488 15.4411H14.3473C15.2645 15.4411 17.1369 17.4113 17.6009 18.1058M20.6009 11.1344C20.6009 16.4364 16.3028 20.7344 11.0009 20.7344C5.69894 20.7344 1.40088 16.4364 1.40088 11.1344C1.40088 5.83249 5.69894 1.53442 11.0009 1.53442C16.3028 1.53442 20.6009 5.83249 20.6009 11.1344ZM14.4397 7.86238C14.4397 6.03087 12.8936 4.53442 11.0012 4.53442C9.10879 4.53442 7.56262 6.03087 7.56262 7.86238C7.56262 9.69389 9.10879 11.1903 11.0012 11.1903C12.8935 11.1903 14.4397 9.69389 14.4397 7.86238Z"
              stroke="white"
              strokeWidth="2"
            />
          </svg>
          Pengajar
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-2 border rounded-b-[12px] rounded-tr-[12px] animate-fadeIn">
          {/* Pengajar Item */}
          <div className="flex flex-row gap-2 items-center">
            <Image
              width={100}
              height={100}
              className="aspect-square w-14 h-14 sm:w-16 sm:h-16 rounded-[8px] object-cover"
              src={lecture.image}
              alt=""
            />
            <div className="flex flex-col gap-1">
              <p className="text-md">{lecture.name}</p>
              <p className="text-md">{lecture.npp}</p>
              <p className="text-[#1E3A8A] text-md">Dosen Pengampu</p>
            </div>
          </div>
          {/* Pengajar Item */}
          {assistants?.map((assistant, index) => (
            <div
              key={index}
              className="flex flex-row gap-2 items-center animate-fadeIn"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <Image
                width={100}
                height={100}
                className="aspect-square w-14 h-14 sm:w-16 sm:h-16 rounded-[8px] object-cover"
                src={assistant.image}
                alt=""
              />
              <div className="flex flex-col gap-1">
                <p className="text-md">{assistant.name}</p>
                <p className="text-md">{assistant.nim}</p>
                <p className="text-[#1E3A8A] text-md">Assisten</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Mahasiswa */}
      <div>
        <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-4 lg:px-6 text-base rounded-t-[8px]">
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4.40088 18.3344C4.86205 17.8179 7.02193 15.4411 7.65488 15.4411H14.3473C15.2645 15.4411 17.1369 17.4113 17.6009 18.1058M20.6009 11.1344C20.6009 16.4364 16.3028 20.7344 11.0009 20.7344C5.69894 20.7344 1.40088 16.4364 1.40088 11.1344C1.40088 5.83249 5.69894 1.53442 11.0009 1.53442C16.3028 1.53442 20.6009 5.83249 20.6009 11.1344ZM14.4397 7.86238C14.4397 6.03087 12.8936 4.53442 11.0012 4.53442C9.10879 4.53442 7.56262 6.03087 7.56262 7.86238C7.56262 9.69389 9.10879 11.1903 11.0012 11.1903C12.8935 11.1903 14.4397 9.69389 14.4397 7.86238Z"
              stroke="white"
              strokeWidth="2"
            />
          </svg>
          Mahasiswa
        </h3>
        <div className="border rounded-b-[12px] rounded-tr-[12px] p-2 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {students?.map((student, index) => (
              <div
                key={index}
                className="flex flex-row gap-2 items-center animate-fadeIn"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <Image
                  width={100}
                  height={100}
                  className="aspect-square w-10 h-10 sm:w-12 sm:h-12 rounded-[8px] object-cover"
                  src={student.image}
                  alt=""
                />
                <div className="flex flex-col gap-1">
                  <p className="text-md">{student.name}</p>
                  <p className="text-md">{student.nim}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudentClassroomParticipant;
