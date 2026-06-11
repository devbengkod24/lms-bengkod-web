import { getProfile } from "@/app/api/general";
import { useEffect, useRef, useState } from "react";

const Banner = ({ onLoadStart, onLoadEnd }) => {
  const hasFetched = useRef(false);

  const [profile, setProfile] = useState({
    id: 0,
    identity_code: "",
    name: "",
    email: "",
    role: "",
    image: "",
  });

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const fetchData = async () => {
      onLoadStart();
      try {
        const responseProfile = await getProfile();
        setProfile(responseProfile.data);
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
      onLoadEnd();
    };
    fetchData();
  }, [onLoadStart, onLoadEnd]);

  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div
      className="relative rounded-2xl overflow-hidden"
      style={{
        background: "url('/img/h6-large.png') center/cover no-repeat",
        minHeight: 136,
      }}
    >
      <div className="px-10 py-8 flex flex-col justify-center">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-white/60 mb-2">
          {today}
        </p>
        <h1 className="text-2xl font-bold text-white mb-1.5 leading-tight">
          Halo, {profile.name}! 👋
        </h1>
        <p className="text-[15px] text-white/70 max-w-md leading-relaxed">
          Ayooo, mulai belajar lagi mengubah idemu menjadi kode.
        </p>
      </div>
    </div>
  );
};
export default Banner;