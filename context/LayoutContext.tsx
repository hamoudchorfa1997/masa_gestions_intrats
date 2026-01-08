import React, { createContext, useContext, useState, ReactNode } from "react";

export interface LayoutConfig {
  headerTitle?: string;
  headerDescription?: string;
  isHomePage?: boolean;
  backgroundImage?: string;
  isFullWidth?: boolean;
  isBackgroundGradient?: boolean;
  backgroundColor?: string;
  isDashboardPage?: boolean;
}

interface LayoutContextType {
  config: LayoutConfig;
  setConfig: (config: LayoutConfig) => void;
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export const LayoutProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [config, setConfig] = useState<LayoutConfig>({});

  return (
    <LayoutContext.Provider value={{ config, setConfig }}>
      {children}
    </LayoutContext.Provider>
  );
};

export const useLayoutConfig = () => {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error("useLayoutConfig must be used within LayoutProvider");
  }
  return context.setConfig;
};

export const useLayout = () => {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error("useLayout must be used within LayoutProvider");
  }
  return context.config;
};
