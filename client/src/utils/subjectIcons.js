import {
  BarChart3,
  BookOpen,
  BrainCircuit,
  CircuitBoard,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Network,
  Sigma,
} from 'lucide-react';

const ICON_MAP = {
  Code2,
  GitBranch,
  Database,
  Network,
  Sigma,
  BrainCircuit,
  BarChart3,
  Globe,
  Cpu,
  CircuitBoard,
  BookOpen,
};

const PALETTE_CYCLE = [
  { bg: 'bg-[#F0EFF9]', text: 'text-[#6C63B5]' },
  { bg: 'bg-[#EAF0FA]', text: 'text-[#26334A]' },
  { bg: 'bg-[#E5F0E9]', text: 'text-[#255E3D]' },
  { bg: 'bg-[#FFF1D9]', text: 'text-[#7C5315]' },
];

export const getSubjectIconComponent = (iconName) => ICON_MAP[iconName] || BookOpen;

export const getSubjectPalette = (index = 0) => PALETTE_CYCLE[index % PALETTE_CYCLE.length];
