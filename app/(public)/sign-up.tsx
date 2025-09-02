import SignUp from "@/components/clerk/SignUp";
import React from "react";

const SignUpPage = () => {
  return (
    <SignUp
      signInUrl="/"
      scheme="meditation"
      homeUrl="(protected)"
    />
  );
};

export default SignUpPage;
