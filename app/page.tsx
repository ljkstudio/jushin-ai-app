"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MATERIALS,
  MODELS,
  CATEGORIES,
  getMaterial,
  getModel,
  type PatternDirection,
} from "@/lib/catalog";

// public/sample 에 넣어둔 예시 건물 사진
const SAMPLES: { file: string; label: string }[] = [
  { file: "DSF1537.jpg", label: "2층 박스형" },
  { file: "26120_49930_4742.jpg", label: "화이트 근생" },
  { file: "26120_49931_429.jpg", label: "화이트 3층" },
  { file: "images.jpg", label: "석재 상가" },
  { file: "img.jpg", label: "벽돌 건물" },
];

const STEPS = ["사진 업로드", "영역 설정", "시스템·소재 선택", "결과 확인"];

interface HistoryItem {
  url: string;
  label: string;
}

export default function Home() {
  const [buildingDataUrl, setBuildingDataUrl] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modelId, setModelId] = useState<string>("basic");
  const [patternDir, setPatternDir] = useState<PatternDirection>("가로");
  const [panelWidth, setPanelWidth] = useState<number>(300);
  const [panelGap, setPanelGap] = useState<number>(10);
  const [area, setArea] = useState<string>("");
  const [family, setFamily] = useState<string>("전체");
  const [instruction, setInstruction] = useState("");

  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const material = selectedId ? getMaterial(selectedId) : undefined;
  const model = getModel(modelId);

  // 진행 단계 계산
  const activeStep = !buildingDataUrl ? 0 : !resultUrl ? 2 : 3;
  const stepDone = [
    !!buildingDataUrl,
    !!buildingDataUrl,
    !!resultUrl,
    !!resultUrl,
  ];

  const onFile = useCallback((file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("이미지 파일만 업로드할 수 있습니다.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setBuildingDataUrl(reader.result as string);
      setResultUrl(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const loadSample = useCallback(async (file: string) => {
    try {
      const res = await fetch(`/sample/${encodeURIComponent(file)}`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onload = () => {
        setBuildingDataUrl(reader.result as string);
        setResultUrl(null);
        setError(null);
      };
      reader.readAsDataURL(blob);
    } catch {
      setError("샘플 이미지를 불러오지 못했습니다.");
    }
  }, []);

  const canRender = !!buildingDataUrl && !!selectedId && !loading;

  const render = useCallback(async () => {
    if (!buildingDataUrl || !selectedId || !material || !model) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buildingDataUrl,
          materialId: selectedId,
          modelId,
          patternDirection: patternDir,
          panelWidthMm: panelWidth,
          panelGapMm: panelGap,
          extraInstruction: instruction.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "요청 실패");
      setResultUrl(data.imageUrl);
      setHistory((h) =>
        [
          { url: data.imageUrl, label: `${material.name} · ${model.name}` },
          ...h,
        ].slice(0, 6)
      );
    } catch (e: any) {
      setError(e?.message || "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }, [
    buildingDataUrl,
    selectedId,
    material,
    model,
    modelId,
    patternDir,
    panelWidth,
    panelGap,
    instruction,
  ]);

  const reset = () => {
    setSelectedId(null);
    setModelId("basic");
    setPatternDir("가로");
    setPanelWidth(300);
    setPanelGap(10);
    setResultUrl(null);
    setInstruction("");
    setError(null);
  };

  const shownMaterials =
    family === "전체"
      ? MATERIALS
      : MATERIALS.filter((m) => m.category === family);

  return (
    <div className="app">
      {/* 상단바 */}
      <header className="topbar">
        <div className="brand">
          <span className="brand-main">PALACIO</span>
          <span className="brand-sub">EXTERIOR VISUALIZER</span>
        </div>
        <nav className="stepper">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`step${i === activeStep ? " active" : ""}${
                stepDone[i] ? " done" : ""
              }`}
            >
              <span className="step-no">
                {stepDone[i] && i !== activeStep ? "✓" : `0${i + 1}`}
              </span>
              <span className="step-label">{s}</span>
            </div>
          ))}
        </nav>
        <div className="topbar-actions">
          <button className="icon-btn" title="저장된 시안">
            ♡ 저장된 시안
          </button>
          <button className="icon-btn" title="도움말">
            ? 도움말
          </button>
          <button className="icon-btn" title="마이페이지">
            ○ 마이페이지
          </button>
        </div>
      </header>

      <main className="layout">
        {/* 좌측: 설정 */}
        <aside className="left-panel">
          <section className="lp-section">
            <div className="lp-head">
              <h3>시스템 선택</h3>
              <span className="badge">JINTAMAX</span>
            </div>
            <div className="system-grid">
              {MODELS.map((m) => (
                <button
                  key={m.id}
                  className={`system-card${modelId === m.id ? " selected" : ""}`}
                  onClick={() => {
                    setModelId(m.id);
                    setResultUrl(null);
                  }}
                >
                  <span className="sc-name">{m.name}</span>
                  <span className="sc-desc">{m.desc}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="lp-section">
            <div className="lp-head">
              <h3>색상 선택</h3>
            </div>
            <div className="family-tabs">
              {["전체", ...CATEGORIES].map((c) => (
                <button
                  key={c}
                  className={`tab${family === c ? " active" : ""}`}
                  onClick={() => setFamily(c)}
                >
                  {c.replace(/ \(.*\)/, "")}
                </button>
              ))}
            </div>
            <div className="swatches">
              {shownMaterials.map((m) => (
                <button
                  key={m.id}
                  className={`swatch${selectedId === m.id ? " selected" : ""}`}
                  style={{
                    backgroundColor: m.color,
                    backgroundImage: m.image ? `url(${m.image})` : undefined,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                  title={m.name}
                  onClick={() => {
                    setSelectedId(m.id);
                    setResultUrl(null);
                  }}
                />
              ))}
            </div>
            {material && (
              <div className="selected-color">
                <strong>{material.name}</strong>
                <span>{material.spec}</span>
              </div>
            )}
          </section>

          <section className="lp-section">
            <div className="lp-head">
              <h3>패턴 설정</h3>
            </div>
            <div className="field">
              <label>패널 방향</label>
              <div className="segmented">
                {(["가로", "세로"] as PatternDirection[]).map((d) => (
                  <button
                    key={d}
                    className={`seg${patternDir === d ? " selected" : ""}`}
                    onClick={() => {
                      setPatternDir(d);
                      setResultUrl(null);
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>패널 폭 (mm)</label>
                <input
                  type="number"
                  value={panelWidth}
                  min={50}
                  max={1000}
                  onChange={(e) => setPanelWidth(Number(e.target.value))}
                />
              </div>
              <div className="field">
                <label>패널 간격 (mm)</label>
                <input
                  type="number"
                  value={panelGap}
                  min={0}
                  max={100}
                  onChange={(e) => setPanelGap(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="field">
              <label>추가 요청 (선택)</label>
              <textarea
                className="instruction"
                placeholder="예: 저층부만 적용, 창호 주변은 제외"
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
              />
            </div>
          </section>

          <button className="apply-btn" disabled={!canRender} onClick={render}>
            {loading ? "생성 중…" : "외장재 적용하기"}
          </button>
        </aside>

        {/* 중앙: 뷰어 */}
        <section className="center-panel">
          <div className="viewer">
            {!buildingDataUrl ? (
              <div
                className="dropzone"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  onFile(e.dataTransfer.files?.[0]);
                }}
              >
                <div className="hint">
                  건물 사진을 클릭하거나 끌어다 놓으세요
                  <br />
                  <span className="dim">JPG · PNG · WEBP</span>
                </div>
              </div>
            ) : loading ? (
              <div className="viewer-center">
                <div className="spinner" />
                <div className="status">
                  AI가 외벽을 {material?.name}(으)로 교체하는 중… (최대 30초)
                </div>
              </div>
            ) : resultUrl ? (
              <BeforeAfter before={buildingDataUrl} after={resultUrl} />
            ) : (
              <div className="viewer-center">
                <img className="preview" src={buildingDataUrl} alt="원본" />
                <div className="overlay-hint">
                  좌측에서 외장재를 선택하고 <b>외장재 적용하기</b>를 누르세요
                </div>
              </div>
            )}
          </div>

          {/* 뷰어 툴바 */}
          <div className="viewer-toolbar">
            <div className="tb-left">
              <button
                className="tb-btn"
                onClick={() => fileRef.current?.click()}
              >
                📷 사진 변경
              </button>
              <div className="samples-inline">
                {SAMPLES.map((s) => (
                  <button
                    key={s.file}
                    className="sample-mini"
                    title={s.label}
                    onClick={() => loadSample(s.file)}
                  >
                    <img src={`/sample/${s.file}`} alt={s.label} />
                  </button>
                ))}
              </div>
            </div>
            <div className="tb-right">
              {resultUrl && (
                <span className="hint-inline">← 막대를 좌우로 드래그해 비교</span>
              )}
            </div>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => onFile(e.target.files?.[0])}
          />

          {/* 비교 히스토리 */}
          {history.length > 0 && (
            <div className="compare">
              <h4>다른 색상 및 패턴 비교하기</h4>
              <div className="compare-row">
                {history.map((h, i) => (
                  <button
                    key={i}
                    className={`compare-card${
                      resultUrl === h.url ? " selected" : ""
                    }`}
                    onClick={() => setResultUrl(h.url)}
                  >
                    <img src={h.url} alt={h.label} />
                    <span>{h.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <div className="status error">⚠ {error}</div>}
        </section>

        {/* 우측: 선택 정보 */}
        <aside className="right-panel">
          <div className="rp-head">
            <h3>선택 정보</h3>
            <button className="reset" onClick={reset}>
              ↺ 초기화
            </button>
          </div>
          <dl className="summary">
            <div>
              <dt>시스템</dt>
              <dd>{model?.name ?? "-"}</dd>
            </div>
            <div>
              <dt>색상</dt>
              <dd>{material?.name ?? "미선택"}</dd>
            </div>
            <div>
              <dt>소재</dt>
              <dd>{material?.spec ?? "-"}</dd>
            </div>
            <div>
              <dt>패턴</dt>
              <dd>{patternDir} 패널</dd>
            </div>
            <div>
              <dt>패널 폭 / 간격</dt>
              <dd>
                {panelWidth}mm / {panelGap}mm
              </dd>
            </div>
            <div>
              <dt>적용 영역</dt>
              <dd>외벽 전체</dd>
            </div>
            <div>
              <dt>예상 적용 면적</dt>
              <dd className="area-dd">
                <input
                  type="number"
                  placeholder="직접 입력"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
                <span>㎡</span>
              </dd>
            </div>
          </dl>

          <div className="rp-actions">
            <button
              className="btn-outline"
              disabled={!resultUrl}
              onClick={() => alert("시안이 저장되었습니다. (데모)")}
            >
              시안 저장
            </button>
            {resultUrl ? (
              <a
                className="btn-primary"
                href={resultUrl}
                target="_blank"
                rel="noopener noreferrer"
                download="palacio-facade.jpg"
              >
                다운로드
              </a>
            ) : (
              <button className="btn-primary" disabled>
                다운로드
              </button>
            )}
            <a className="btn-orange-outline" href="mailto:ljk@ljkstudio.com">
              전문가 상담 요청
            </a>
          </div>
        </aside>
      </main>

      {/* 하단 CTA */}
      <footer className="bottombar">
        {[
          ["📦", "실물 샘플 신청"],
          ["🏗", "시공 사례 보기"],
          ["📖", "제품 카탈로그"],
          ["📝", "견적 문의"],
        ].map(([icon, label]) => (
          <button
            key={label}
            className="cta"
            onClick={() => alert(`${label} — 준비 중입니다. (데모)`)}
          >
            <span className="cta-icon">{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </footer>
    </div>
  );
}

/** BEFORE(원본) ↔ AFTER(결과) 수직 막대 드래그 비교 */
function BeforeAfter({ before, after }: { before: string; after: string }) {
  const [pos, setPos] = useState(50);
  const [ratio, setRatio] = useState(4 / 3);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromClientX = useCallback((clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  }, []);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (dragging.current) setFromClientX(e.clientX);
    };
    const up = () => {
      dragging.current = false;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [setFromClientX]);

  return (
    <div className="ba-wrap">
      <div
        className="ba"
        ref={ref}
        style={{ aspectRatio: String(ratio) }}
        onPointerDown={(e) => {
          dragging.current = true;
          setFromClientX(e.clientX);
        }}
      >
        {/* 아래 레이어: 결과(AFTER) */}
        <img
          className="ba-img"
          src={after}
          alt="AFTER"
          draggable={false}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth && img.naturalHeight)
              setRatio(img.naturalWidth / img.naturalHeight);
          }}
        />
        {/* 위 레이어: 원본(BEFORE), 왼쪽만 노출 */}
        <div
          className="ba-before"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <img className="ba-img" src={before} alt="BEFORE" draggable={false} />
        </div>

        <span className="ba-badge left">BEFORE</span>
        <span className="ba-badge right">AFTER</span>

        <div className="ba-divider" style={{ left: `${pos}%` }}>
          <div className="ba-handle">‹ ›</div>
        </div>
      </div>

      <div className="ba-controls">
        <button onClick={() => setPos(100)}>원본</button>
        <button onClick={() => setPos(50)}>5:5</button>
        <button onClick={() => setPos(0)}>결과</button>
      </div>
    </div>
  );
}
