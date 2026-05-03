"use client";

import { Provider } from "jotai";
import type { ReactNode } from "react";

const AppProviders = ({ children }: { children: ReactNode }) => (
  <Provider>{children}</Provider>
);

export { AppProviders };
