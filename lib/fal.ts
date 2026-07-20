import { fal } from "@fal-ai/client";
import type { Material, JintaModel, PatternDirection } from "./catalog";

// fal.ai 는 서버에서만 호출한다. FAL_KEY 는 절대 클라이언트로 노출하지 않는다.
const MODEL = process.env.FAL_IMAGE_MODEL || "fal-ai/nano-banana/edit";

let configured = false;
function ensureConfigured() {
  if (configured) return;
  const key = process.env.FAL_KEY;
  if (!key) {
    throw new Error(
      "FAL_KEY 가 설정되지 않았습니다. .env.local 파일을 확인하세요."
    );
  }
  fal.config({ credentials: key });
  configured = true;
}

export interface RenderInput {
  /** 원본 건물 사진 (data URL: data:image/...;base64,...) */
  buildingDataUrl: string;
  /** 선택한 외장재(색상) */
  material: Material;
  /** 진타맥스 형상 모델 (베이직/도레미/엠/타공) */
  model: JintaModel;
  /** 패널 방향 */
  pattern: PatternDirection;
  /** 패널 폭(mm) */
  panelWidthMm?: number;
  /** 패널 간격/줄눈(mm) */
  panelGapMm?: number;
  /** 색상/질감 참조 이미지 (data URL, 없으면 null) */
  materialDataUrl: string | null;
  /** 형상 단면 프로파일 참조 이미지 (data URL, 없으면 null) */
  modelDataUrl?: string | null;
  /** 사용자가 추가로 남긴 지시사항 (선택) */
  extraInstruction?: string;
}

export interface RenderResult {
  /** 결과 이미지 URL (fal 스토리지 https URL) */
  imageUrl: string;
  /** 모델이 함께 반환한 설명 텍스트 (있으면) */
  description?: string;
}

/**
 * fal.ai(nano-banana / Gemini 이미지 편집)로 건물 외벽만 외장재로 교체한다.
 * image_urls 에는 data URL 을 그대로 전달할 수 있다(fal 이 자동 처리).
 */
export async function renderFacade(input: RenderInput): Promise<RenderResult> {
  ensureConfigured();

  const prompt = buildPrompt(input);

  // 순서: [0] 편집할 건물 사진, [1] 색상/질감 스와치, [2] 형상 프로파일
  const imageUrls: string[] = [input.buildingDataUrl];
  if (input.materialDataUrl) imageUrls.push(input.materialDataUrl);
  if (input.modelDataUrl) imageUrls.push(input.modelDataUrl);

  const result = await fal.subscribe(MODEL, {
    input: {
      prompt,
      image_urls: imageUrls,
      num_images: 1,
      output_format: "jpeg",
    },
    logs: false,
  });

  const data = result.data as {
    images?: Array<{ url: string }>;
    description?: string;
  };

  const url = data.images?.[0]?.url;
  if (!url) {
    throw new Error(
      `AI 가 이미지를 생성하지 못했습니다.${
        data.description ? ` 모델 응답: ${data.description}` : ""
      }`
    );
  }

  return { imageUrl: url, description: data.description };
}

function buildPrompt(input: RenderInput): string {
  const { material, model, pattern, materialDataUrl, modelDataUrl, extraInstruction } =
    input;

  // 참조 이미지 인덱스를 프롬프트에서 정확히 지칭
  const refs: string[] = [];
  if (materialDataUrl) {
    refs.push(
      `The next attached image is the REAL Jintamax product swatch showing the exact color and surface texture to apply (approximate color ${material.color}). Match this color and texture faithfully.`
    );
  }
  if (modelDataUrl) {
    refs.push(
      "The following attached image is the REAL Jintamax panel cross-section profile. Reproduce this exact 3D relief/protrusion shape on the wall, at architectural scale."
    );
  }
  const materialRef = refs.length
    ? refs.join(" ")
    : `The dominant color of the cladding to apply is ${material.color}.`;

  const direction =
    pattern === "가로"
      ? "Install the panels running horizontally."
      : "Install the panels running vertically.";

  const sizing =
    input.panelWidthMm || input.panelGapMm
      ? `Panel width approximately ${input.panelWidthMm ?? 300}mm with about ${
          input.panelGapMm ?? 10
        }mm reveal joints between panels.`
      : "";

  // 영문 프롬프트가 이미지 편집 모델에서 더 안정적이다. 제품 정보는 그대로 주입.
  return [
    "You are an expert architectural facade remodeling visualizer.",
    "The first image is a real photo of an existing building to be remodeled.",
    materialRef,
    "",
    "Task: Replace ONLY the exterior wall (facade) finish of this building with the specified metal cladding system, realistically.",
    "The cladding is JINTAMAX, a block-form formed-metal facade system by Jusin (주신기업).",
    `- Color/finish: ${material.name} — ${material.finish}`,
    `- Panel form (${model.name}): ${model.shape}`,
    `- Panel orientation: ${direction}`,
    sizing ? `- Panel sizing: ${sizing}` : "",
    material.spec ? `- Steel/spec: ${material.spec}` : "",
    extraInstruction ? `- Extra request: ${extraInstruction}` : "",
    "",
    "Strict rules:",
    "1. Never change the building's shape, structure, number of floors, or scale.",
    "2. Keep every window, door, balcony, sign, and outdoor unit in the exact same position and size.",
    "3. Keep the camera angle, perspective, lighting, shadows, sky, and surrounding buildings/roads/landscaping exactly as in the original.",
    "4. Change only the exterior wall finish material and its natural texture, color, and joint lines.",
    "5. The result must look like a real photograph of a completed building, not an illustration or 3D render.",
    "",
    "Output only the single edited building image.",
  ]
    .filter(Boolean)
    .join("\n");
}
