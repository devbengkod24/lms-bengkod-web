"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { use, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { getDecryptedToken } from "../api/student/dashboard";

const EnrollCallbackPage = () => {
  const router = useRouter();

  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const fetchDecryptedToken = async (token) => {
    try {
      const response = await getDecryptedToken(token);
      saveTokenWithClassCategoryId(response.data);
    } catch (error) {
      console.error("Error fetching decrypted token:", error);
      throw error;
    }
  };

  const saveTokenWithClassCategoryId = (data) => {
    if (data.category_class_id && data.token) {
      Cookies.remove("class_category_id");
      Cookies.remove("token_enroll");
      Cookies.set("class_category_id", data.category_class_id, { expires: 1 });
      Cookies.set("token_enroll", data.token, { expires: 1 });
    }

    console.log("Token from Cookies:", Cookies.get("token_enroll"));
    console.log(
      "Class Category ID from Cookies:",
      Cookies.get("class_category_id")
    );
  };

  useEffect(() => {
    const fetchData = async () => {
      await fetchDecryptedToken(token);
      router.push("/dashboard/student/enroll");
    };

    fetchData();
  }, [token]);

  return <></>;
};

export default EnrollCallbackPage;
