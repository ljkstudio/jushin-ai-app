// 주신기업 외장재 카탈로그 — 데모: 진타맥스(JINTAMAX) 전용
// -------------------------------------------------------------
// 진타맥스: 포스코강판 알코스타 계열 강판을 블록형으로 성형한 금속 내·외장 시스템.
// 이음매 없는(Non-sealant) 성형, 가로·세로·길이 제한 없는 연출이 특징.
// 자료 출처: 주신기업(roof114.co.kr) 진타맥스 제품 페이지.
//
// 실제 제품 사진이 준비되면 각 색상의 image 를 public/materials/ 경로로 채우세요.

/** 진타맥스 형상 모델 (패널 성형 형태) */
export interface JintaModel {
  id: string;
  name: string;
  /** AI 프롬프트에 들어가는 형상 묘사(영문) */
  shape: string;
  /** UI 설명(한글) */
  desc: string;
  /** 실제 제품 단면 프로파일 이미지(public 기준). 있으면 fal 에 형상 참조로 전달 */
  image?: string | null;
}

export const MODELS: JintaModel[] = [
  {
    id: "basic",
    name: "베이직 (Basic)",
    desc: "심플한 직선의 미를 살린 기본형",
    shape:
      "flat panels with clean straight horizontal lines and slim recessed joints, minimal relief",
  },
  {
    id: "doremi",
    name: "도레미 (Doremi)",
    desc: "다이내믹한 리듬감의 블록형",
    shape:
      "block-form metal panels with a dynamic rhythmic pattern of varying protruding block widths, like musical notes",
  },
  {
    id: "m",
    name: "엠 (M)",
    desc: "연속적으로 솟아오른 산 등줄기 형상",
    shape:
      "panels with continuous ridged mountain-like protrusions forming a repeating angular relief across the wall",
  },
  {
    id: "perforated",
    name: "타공 (Perforated)",
    desc: "타공 패턴의 메탈 스킨",
    shape:
      "perforated metal skin panels with a regular grid of small punched holes, semi-transparent screen look",
  },
];

// 실제 진타맥스 단면 프로파일 제품 이미지 연결 (타공은 이미지 없음)
const MODEL_IMAGES: Record<string, string> = {
  basic: "/materials/model-basic.jpg",
  doremi: "/materials/model-doremi.jpg",
  m: "/materials/model-m.jpg",
};
for (const m of MODELS) {
  m.image = MODEL_IMAGES[m.id] ?? null;
}

export function getModel(id: string): JintaModel | undefined {
  return MODELS.find((m) => m.id === id);
}

/** 색상 계열 */
export type MaterialCategory =
  | "Kal Zinc (솔리드)"
  | "Super Palcosta (솔리드)"
  | "Natural Wood (우드)"
  | "Terracotta (테라코타)"
  | "Multi (다색)";

export interface Material {
  /** 고유 ID */
  id: string;
  /** 색상명 */
  name: string;
  /** 색상 계열 */
  category: MaterialCategory;
  /** 대표 색상 HEX — 참조 이미지 없을 때 스와치·프롬프트 보조에 사용 */
  color: string;
  /** 질감/마감 설명 — AI 프롬프트에 반영됨(영문) */
  finish: string;
  /** 강판/규격 */
  spec?: string;
  /** 질감 참조 이미지 경로(public 기준). 있으면 fal 에 참조 이미지로 전달 */
  image: string | null;
}

// 진타맥스 색상 팔레트 (주신기업 제품 페이지 기준)
export const MATERIALS: Material[] = [
  // Kal Zinc 솔리드
  {
    id: "kalzinc-gray",
    name: "Kal Zinc · Gray",
    category: "Kal Zinc (솔리드)",
    color: "#8A8D8F",
    finish: "matte metallic mid-gray steel with a smooth even finish",
    spec: "Super Palcosta 0.5~1.0T / Steel",
    image: null,
  },
  {
    id: "kalzinc-noir",
    name: "Kal Zinc · Noir",
    category: "Kal Zinc (솔리드)",
    color: "#2B2B2D",
    finish: "deep matte near-black metallic steel finish",
    spec: "Super Palcosta 0.5~1.0T / Steel",
    image: null,
  },
  {
    id: "kalzinc-white",
    name: "Kal Zinc · White",
    category: "Kal Zinc (솔리드)",
    color: "#E9E9E6",
    finish: "clean off-white matte metallic panel finish",
    spec: "Super Palcosta 0.5~1.0T / Steel",
    image: null,
  },
  // Super Palcosta 솔리드
  {
    id: "palcosta-darkgray",
    name: "Super Palcosta · Dark Gray",
    category: "Super Palcosta (솔리드)",
    color: "#4A4E52",
    finish: "dark charcoal-gray matte steel with subtle metallic sheen",
    spec: "Super Palcosta 0.5~1.0T / Steel",
    image: null,
  },
  {
    id: "palcosta-blue",
    name: "Super Palcosta · Blue",
    category: "Super Palcosta (솔리드)",
    color: "#2E4C6D",
    finish: "muted steel blue metallic panel finish",
    spec: "Super Palcosta 0.5~1.0T / Steel",
    image: null,
  },
  {
    id: "palcosta-red",
    name: "Super Palcosta · Red",
    category: "Super Palcosta (솔리드)",
    color: "#9B342E",
    finish: "deep brick-red metallic steel finish",
    spec: "Super Palcosta 0.5~1.0T / Steel",
    image: null,
  },
  // Natural Wood 우드
  {
    id: "wood-goldenoak",
    name: "Natural Wood · Golden Oak",
    category: "Natural Wood (우드)",
    color: "#B07A3C",
    finish: "warm golden-oak wood-grain printed metal, realistic timber texture",
    spec: "컬러프린트강판 / Steel",
    image: null,
  },
  {
    id: "wood-mediumbrown",
    name: "Natural Wood · Medium Brown",
    category: "Natural Wood (우드)",
    color: "#7A5230",
    finish: "medium-brown wood-grain printed metal with natural timber look",
    spec: "컬러프린트강판 / Steel",
    image: null,
  },
  {
    id: "wood-darkbrown",
    name: "Natural Wood · Dark Brown",
    category: "Natural Wood (우드)",
    color: "#4A3524",
    finish: "dark walnut-brown wood-grain printed metal finish",
    spec: "컬러프린트강판 / Steel",
    image: null,
  },
  // Terracotta
  {
    id: "terracotta-lightsand",
    name: "Terracotta · Light Sand",
    category: "Terracotta (테라코타)",
    color: "#C9A57B",
    finish: "light sandy terracotta tone, soft matte earthen finish",
    spec: "컬러프린트강판 / Steel",
    image: null,
  },
  {
    id: "terracotta-red",
    name: "Terracotta · Red",
    category: "Terracotta (테라코타)",
    color: "#A9503A",
    finish: "natural red terracotta tone with matte clay-like finish",
    spec: "컬러프린트강판 / Steel",
    image: null,
  },
  // Multi
  {
    id: "multi-prussianblue",
    name: "Prussian Blue",
    category: "Multi (다색)",
    color: "#1F3A5F",
    finish: "rich prussian-blue metallic finish with depth",
    spec: "컬러프린트강판 / Steel",
    image: null,
  },
];

// 각 색상의 실제 진타맥스 제품 색상/질감 스와치 이미지 연결
for (const m of MATERIALS) {
  if (!m.image) m.image = `/materials/${m.id}.jpg`;
}

export function getMaterial(id: string): Material | undefined {
  return MATERIALS.find((m) => m.id === id);
}

export const CATEGORIES: MaterialCategory[] = [
  "Kal Zinc (솔리드)",
  "Super Palcosta (솔리드)",
  "Natural Wood (우드)",
  "Terracotta (테라코타)",
  "Multi (다색)",
];

export type PatternDirection = "가로" | "세로";
