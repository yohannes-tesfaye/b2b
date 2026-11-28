"use client";

import { ProgressProvider } from "@bprogress/next/app";

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <ProgressProvider
      height="3px"
      color="#b95a3a"
      options={{ showSpinner: false, easing: "ease", speed: 400 }}
      shallowRouting
    >
      {children}
    </ProgressProvider>
  );
};

export default Providers;
