export type DesignBlockType =
  | "input"
  | "controller"
  | "output"
  | "power"
  | "mechanical"
  | "other";

export type DesignBlock = {
  id: string;
  label: string;
  type: DesignBlockType;
  description: string;
};

export type DesignConnection = {
  from: string;
  to: string;
  label?: string;
};

export type HardwareDesign = {
  title: string;
  summary: string;
  blocks: DesignBlock[];
  connections: DesignConnection[];
  components: {
    name: string;
    purpose: string;
    beginnerNote?: string;
  }[];
  assumptions: string[];
  nextSteps: string[];
};
