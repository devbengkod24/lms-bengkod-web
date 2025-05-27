"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import Cookies from "js-cookie";

function EnrollFetcher() {
  const searchParams = useSearchParams();
  const encryptedEnrollToken = searchParams.get("token");
  const router = useRouter();

  const accessToken = Cookies.get("access_token");

  useEffect(() => {
    if (!encryptedEnrollToken) return;

    // Save the enrollment token in cookies
    Cookies.set("enrypted_enroll_token", encryptedEnrollToken, { expires: 1 });

    // Navigate based on whether user is authenticated
    if (accessToken) {
      router.push("/dashboard/student/enroll");
    } else {
      router.push("/masuk");
    }
  }, [encryptedEnrollToken, accessToken, router]);

  return null;
}

const EnrollCallbackPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EnrollFetcher />
    </Suspense>
  );
};

export default EnrollCallbackPage;
