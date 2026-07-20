import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getMaterial, getModel, type PatternDirection } from "@/lib/catalog";
import { renderFacade } from "@/lib/fal";

// fal 이미지 생성은 수 초~수십 초 걸릴 수 있으므로 타임아웃을 늘린다.
export const maxDuration = 120;
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      buildingDataUrl,
      materialId,
      modelId,
      patternDirection,
      panelWidthMm,
      panelGapMm,
      extraInstruction,
    } = body as {
      buildingDataUrl?: string;
      materialId?: string;
      modelId?: string;
      patternDirection?: PatternDirection;
      panelWidthMm?: number;
      panelGapMm?: number;
      extraInstruction?: string;
    };

    if (!buildingDataUrl || !materialId) {
      return NextResponse.json(
        { error: "건물 사진과 외장재를 모두 선택하세요." },
        { status: 400 }
      );
    }

    if (!/^data:image\/[a-z+]+;base64,/.test(buildingDataUrl)) {
      return NextResponse.json(
        { error: "건물 사진 형식을 읽을 수 없습니다." },
        { status: 400 }
      );
    }

    const material = getMaterial(materialId);
    if (!material) {
      return NextResponse.json(
        { error: "알 수 없는 외장재입니다." },
        { status: 400 }
      );
    }

    // 형상 모델은 미선택 시 베이직으로 기본 처리
    const model = getModel(modelId || "basic");
    if (!model) {
      return NextResponse.json(
        { error: "알 수 없는 형상 모델입니다." },
        { status: 400 }
      );
    }
    const pattern: PatternDirection =
      patternDirection === "세로" ? "세로" : "가로";

    // 색상 스와치 + 형상 프로파일 참조 이미지를 data URL 로 만들어 함께 전달
    let materialDataUrl: string | null = null;
    if (material.image) {
      materialDataUrl = await loadPublicImageAsDataUrl(material.image);
    }
    let modelDataUrl: string | null = null;
    if (model.image) {
      modelDataUrl = await loadPublicImageAsDataUrl(model.image);
    }

    const result = await renderFacade({
      buildingDataUrl,
      material,
      model,
      pattern,
      panelWidthMm: typeof panelWidthMm === "number" ? panelWidthMm : undefined,
      panelGapMm: typeof panelGapMm === "number" ? panelGapMm : undefined,
      materialDataUrl,
      modelDataUrl,
      extraInstruction,
    });

    return NextResponse.json({
      imageUrl: result.imageUrl,
      description: result.description,
    });
  } catch (err: any) {
    console.error("[render] 실패:", err);
    return NextResponse.json(
      { error: err?.message || "이미지 생성 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

async function loadPublicImageAsDataUrl(
  publicPath: string
): Promise<string | null> {
  try {
    const filePath = path.join(process.cwd(), "public", publicPath);
    const buf = await readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const mime =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
          ? "image/webp"
          : "image/jpeg";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}
