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

  return (
    <div className="bg-blue1 w-full rounded-[16px] text-white py-4 px-4 lg:px-8 lg:py-8">
      <h2 className="text-2xl">HALO, {profile.name}</h2>
      <p className="text-white text-md lg:text-base font-medium mt-4">
        Ayooo, mulai belajar lagi mengubah idemu menjadi kode.
      </p>
    </div>
  );
};
export default Banner;
