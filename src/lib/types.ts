export type SearchMode = "search" | "deep" | "code";

export interface SearchSource {
  title: string;
  url: string;
  domain: string;
  content: string;
  score?: number;
}

export interface SearchResponse {
  query: string;
  mode: SearchMode;
  answer: string;
  sources: SearchSource[];
  responseTime: number;
  followUpSuggestions: string[];
}

export interface ModeConfig {
  id: SearchMode;
  label: string;
  subtitle: string;
  placeholder: string;
  examples: string[];
}

export const MODE_CONFIGS: Record<SearchMode, ModeConfig> = {
  search: {
    id: "search",
    label: "Search",
    subtitle: "",
    placeholder: "Search something...",
    examples: [
      "Best coffee shops in Berlin",
      "Why is the sky blue?",
      "Easy 15-minute pasta recipe",
    ],
  },
  deep: {
    id: "deep",
    label: "Deep",
    subtitle: "Deep",
    placeholder: "Ask a deep research question...",
    examples: [
      "How sleep affects memory",
      "Electric vs hybrid cars in 2026",
      "Why do houseplants improve mood?",
    ],
  },
  code: {
    id: "code",
    label: "Code",
    subtitle: "Code",
    placeholder: "Search docs, packages, or code...",
    examples: [
      "Center a div in CSS Grid",
      "Python read JSON file",
      "Undo last git commit",
    ],
  },
};

export const MODE_LIST: ModeConfig[] = [
  MODE_CONFIGS.search,
  MODE_CONFIGS.deep,
  MODE_CONFIGS.code,
];
