/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Hourglass } from 'lucide-react';

type EyeKey = 'od' | 'os';

interface EyeValues {
  sph: string;
  cyl: string;
  ax: string;
}

interface CalcResult {
  out: string;
  err: string;
  cls: string;
}

const r25 = (x: number): number => {
  const v = (Math.sign(x) * Math.round(Math.abs(x) * 4)) / 4;
  return v === 0 ? 0 : v;
};

const fmtPower = (x: number): string =>
  (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(2);

function rAxis(a: number): number {
  let v = Math.round(a / 10) * 10;
  if (v <= 0 || v > 180) v = 180;
  return v;
}

function convPower(F: number, d: number, toCL: boolean): number {
  return toCL ? F / (1 - d * F) : F / (1 + d * F);
}

function describeRx(s: number, c: number): string {
  const m1 = s;
  const m2 = s + c;
  if (m1 === 0 && m2 === 0) return 'Plano';
  if (c === 0) return m1 < 0 ? 'Myopia' : 'Hyperopia';
  if (m1 === 0 || m2 === 0) {
    return 'Simple ' + ((m1 || m2) < 0 ? 'myopic' : 'hyperopic') + ' astigmatism';
  }
  if (m1 < 0 && m2 < 0) return 'Compound myopic astigmatism';
  if (m1 > 0 && m2 > 0) return 'Compound hyperopic astigmatism';
  return 'Mixed astigmatism';
}

function calculateEye(eye: EyeValues, vdStr: string, toCL: boolean): CalcResult {
  const s = eye.sph;
  const c = eye.cyl;
  const a = eye.ax;
  if (s === '' && c === '') {
    return { out: '—', err: '', cls: '' };
  }
  const sph = parseFloat(s || '0');
  const cyl = parseFloat(c || '0');
  const d = (parseFloat(vdStr) || 0) / 1000;
  if (Number.isNaN(sph) || Number.isNaN(cyl)) {
    return { out: '—', err: '', cls: '' };
  }

  const m1 = sph;
  const m2 = sph + cyl;
  if (1 - d * m1 <= 0 || 1 - d * m2 <= 0 || 1 + d * m1 <= 0 || 1 + d * m2 <= 0) {
    return { out: '—', err: 'Value out of range.', cls: '' };
  }

  const n1 = convPower(m1, d, toCL);
  const n2 = convPower(m2, d, toCL);
  const ns = r25(n1);
  const nc = r25(n2 - n1);
  const ax = parseFloat(a);
  const hasAx = !Number.isNaN(ax);

  let out = '';
  let err = '';
  if (cyl === 0 || nc === 0) {
    out = fmtPower(ns) + (nc === 0 ? ' DS' : '');
  } else {
    out = fmtPower(ns) + ' / ' + fmtPower(nc) + (hasAx ? ' × ' + rAxis(ax) : '');
    if (toCL && Math.abs(nc) < 0.75) {
      err = `${fmtPower(nc)} cylinder may not be available in toric contact lenses.`;
    }
  }

  return {
    out,
    err,
    cls: describeRx(ns, nc),
  };
}

const wrapAxis = (v: number): number => ((v % 181) + 181) % 181;

const plainText = (t: string): string =>
  t.replace(/\u2212/g, '-').replace(/\u00d7/g, 'x');

interface StepperProps {
  onStep: (dir: -1 | 1) => void;
  decLabel: string;
  incLabel: string;
}

function Stepper({ onStep, decLabel, incLabel }: StepperProps) {
  const stepRef = useRef(onStep);
  stepRef.current = onStep;

  const timerRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const heldRef = useRef(false);

  const stop = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => stop, []);

  const makeHandlers = (dir: -1 | 1) => ({
    onPointerDown: () => {
      stop();
      heldRef.current = false;
      timerRef.current = window.setTimeout(() => {
        heldRef.current = true;
        intervalRef.current = window.setInterval(() => {
          stepRef.current(dir);
        }, 70);
      }, 450);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick: () => {
      if (heldRef.current) {
        heldRef.current = false;
        return;
      }
      stepRef.current(dir);
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <div className="stp">
      <button type="button" className="dn" aria-label={decLabel} {...makeHandlers(-1)}>
        −
      </button>
      <button type="button" className="up" aria-label={incLabel} {...makeHandlers(1)}>
        +
      </button>
    </div>
  );
}

export default function App() {
  const [toCL, setToCL] = useState(true);
  const [vd, setVd] = useState('12');
  const [eyes, setEyes] = useState<Record<EyeKey, EyeValues>>({
    od: { sph: '', cyl: '', ax: '' },
    os: { sph: '', cyl: '', ax: '' },
  });
  const [copyLabel, setCopyLabel] = useState('Copy results');
  const copyTimerRef = useRef<number | null>(null);

  // Timebar state
  const timebarRef = useRef<HTMLDivElement>(null);
  const [tbDate, setTbDate] = useState('');
  const [tbClock, setTbClock] = useState('');
  const [tbLabel, setTbLabel] = useState('');
  const [tbLeft, setTbLeft] = useState('--');
  const [tbDone, setTbDone] = useState(false);

  // Input refs for Enter navigation (0: vd, 1..3: od, 4..6: os)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const p2 = (n: number) => (n < 10 ? '0' : '') + n;
    const fmtMs = (ms: number) => {
      const m = Math.ceil(ms / 60000);
      const h = Math.floor(m / 60);
      return `${h}h ${p2(m % 60)}m`;
    };

    const tick = () => {
      const now = new Date();
      setTbDate(
        now.toLocaleDateString('en-ZA', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      );
      setTbClock(`${p2(now.getHours())}:${p2(now.getMinutes())}`);
      const day = now.getDay();
      const startH = 9;
      const endH = day === 0 || day === 6 ? 14 : 17;
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startH, 0, 0);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endH, 0, 0);

      let pct = 0;
      if (now >= end) {
        pct = 100;
      } else if (now > start) {
        pct = Math.min(100, ((now.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100);
      }
      timebarRef.current?.style.setProperty('--p', `${pct}%`);

      if (now < start) {
        setTbDone(false);
        setTbLabel('Work starts in');
        setTbLeft(fmtMs(start.getTime() - now.getTime()));
      } else if (now < end) {
        setTbDone(false);
        setTbLabel('');
        setTbLeft(fmtMs(end.getTime() - now.getTime()));
      } else {
        setTbDone(true);
        setTbLabel("Time's up");
        setTbLeft('🎉');
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleEnterNav = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const next = inputRefs.current[index + (e.shiftKey ? -1 : 1)];
    if (next) {
      next.focus();
      next.select();
    } else {
      e.currentTarget.blur();
    }
  };

  const stepVd = (dir: -1 | 1) => {
    setVd((prev) => {
      let v = parseFloat(prev);
      if (Number.isNaN(v)) v = 0;
      let n = Math.round((v + dir * 1) * 100) / 100;
      if (n < 0) n = 0;
      if (n > 20) n = 20;
      return String(n);
    });
  };

  const stepDiopter = (eye: EyeKey, field: 'sph' | 'cyl', dir: -1 | 1) => {
    setEyes((prev) => {
      let v = parseFloat(prev[eye][field]);
      if (Number.isNaN(v)) v = 0;
      const n = Math.round((v + dir * 0.25) * 100) / 100;
      return {
        ...prev,
        [eye]: { ...prev[eye], [field]: String(n) },
      };
    });
  };

  const stepAxis = (eye: EyeKey, delta: number) => {
    setEyes((prev) => {
      const v = parseInt(prev[eye].ax, 10);
      const nextVal = Number.isNaN(v) ? (delta > 0 ? 0 : 180) : wrapAxis(v + delta);
      return {
        ...prev,
        [eye]: { ...prev[eye], ax: String(nextVal) },
      };
    });
  };

  const handleAxisChange = (eye: EyeKey, raw: string) => {
    if (raw === '') {
      setEyes((prev) => ({ ...prev, [eye]: { ...prev[eye], ax: '' } }));
      return;
    }
    const v = parseInt(raw, 10);
    if (!Number.isNaN(v) && (v < 0 || v > 180)) {
      setEyes((prev) => ({
        ...prev,
        [eye]: { ...prev[eye], ax: String(wrapAxis(v)) },
      }));
      return;
    }
    setEyes((prev) => ({ ...prev, [eye]: { ...prev[eye], ax: raw } }));
  };

  const handleAxisKeyDown = (
    eye: EyeKey,
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      stepAxis(eye, e.key === 'ArrowUp' ? step : -step);
      return;
    }
    handleEnterNav(index, e);
  };

  const handleAxisWheel = (eye: EyeKey, e: React.WheelEvent<HTMLInputElement>) => {
    if (document.activeElement !== e.currentTarget) return;
    e.preventDefault();
    stepAxis(eye, e.deltaY < 0 ? 1 : -1);
  };

  const odRes = calculateEye(eyes.od, vd, toCL);
  const osRes = calculateEye(eyes.os, vd, toCL);

  const flashCopy = (msg: string) => {
    setCopyLabel(msg);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyLabel('Copy results');
    }, 1300);
  };

  const handleCopyAll = () => {
    const lines: string[] = [];
    if (odRes.out !== '—') lines.push(`OD: ${plainText(odRes.out)}`);
    if (osRes.out !== '—') lines.push(`OS: ${plainText(osRes.out)}`);
    if (!lines.length) {
      flashCopy('Nothing yet');
      return;
    }
    const text = `${toCL ? 'Contact lens Rx' : 'Spectacle Rx'}\n${lines.join('\n')}`;

    const fallback = () => {
      const t = document.createElement('textarea');
      t.value = text;
      t.className = 'fixed opacity-0 pointer-events-none';
      document.body.appendChild(t);
      t.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      document.body.removeChild(t);
      flashCopy(ok ? 'Copied ✓' : 'Copy failed');
    };

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => flashCopy('Copied ✓'), fallback);
      } else {
        fallback();
      }
    } catch {
      fallback();
    }
  };

  const handleReset = () => {
    setEyes({
      od: { sph: '', cyl: '', ax: '' },
      os: { sph: '', cyl: '', ax: '' },
    });
    setVd('12');
  };

  const renderEyeCard = (
    eye: EyeKey,
    title: string,
    placeholders: { sph: string; cyl: string; ax: string },
    res: CalcResult,
    baseIndex: number
  ) => (
    <div className="card eye" data-eye={eye}>
      <h2>{title}</h2>
      <div className="row">
        <div>
          <label htmlFor={`${eye}-sph`}>Sphere</label>
          <input
            id={`${eye}-sph`}
            ref={(el) => {
              inputRefs.current[baseIndex] = el;
            }}
            className="sph"
            type="number"
            step="0.25"
            inputMode="decimal"
            placeholder={placeholders.sph}
            value={eyes[eye].sph}
            onChange={(e) =>
              setEyes((prev) => ({
                ...prev,
                [eye]: { ...prev[eye], sph: e.target.value },
              }))
            }
            onKeyDown={(e) => handleEnterNav(baseIndex, e)}
          />
          <Stepper
            onStep={(dir) => stepDiopter(eye, 'sph', dir)}
            decLabel="Decrease sphere"
            incLabel="Increase sphere"
          />
        </div>
        <div>
          <label htmlFor={`${eye}-cyl`}>Cylinder</label>
          <input
            id={`${eye}-cyl`}
            ref={(el) => {
              inputRefs.current[baseIndex + 1] = el;
            }}
            className="cyl"
            type="number"
            step="0.25"
            inputMode="decimal"
            placeholder={placeholders.cyl}
            value={eyes[eye].cyl}
            onChange={(e) =>
              setEyes((prev) => ({
                ...prev,
                [eye]: { ...prev[eye], cyl: e.target.value },
              }))
            }
            onKeyDown={(e) => handleEnterNav(baseIndex + 1, e)}
          />
          <Stepper
            onStep={(dir) => stepDiopter(eye, 'cyl', dir)}
            decLabel="Decrease cylinder"
            incLabel="Increase cylinder"
          />
        </div>
        <div>
          <label htmlFor={`${eye}-ax`}>Axis</label>
          <input
            id={`${eye}-ax`}
            ref={(el) => {
              inputRefs.current[baseIndex + 2] = el;
            }}
            className="ax"
            type="number"
            step="1"
            inputMode="numeric"
            placeholder={placeholders.ax}
            aria-label="Axis, 0 to 180, wraps around"
            value={eyes[eye].ax}
            onChange={(e) => handleAxisChange(eye, e.target.value)}
            onKeyDown={(e) => handleAxisKeyDown(eye, baseIndex + 2, e)}
            onWheel={(e) => handleAxisWheel(eye, e)}
          />
          <Stepper
            onStep={(dir) => stepAxis(eye, dir)}
            decLabel="Decrease axis"
            incLabel="Increase axis"
          />
        </div>
      </div>
      <div className="err">{res.err}</div>
      <div className="res">
        <small className="rl">{toCL ? 'Contact lens Rx' : 'Spectacle Rx'}</small>
        <strong className="out">{res.out}</strong>
      </div>
      <div className="cls">{res.cls}</div>
    </div>
  );

  return (
    <>
      <div className="grid-bg" aria-hidden="true" />
      <main>
        <div
          className={`timebar${tbDone ? ' done' : ''}`}
          id="timebar"
          ref={timebarRef}
          aria-live="off"
        >
          <div className="tb-date" id="tbDate">
            {tbDate}
          </div>
          <div className="tb-clock" id="tbClock">
            {tbClock}
          </div>
          <div className="tb-off">
            <span id="tbLabel">{tbLabel}</span>
            <Hourglass size={14} aria-hidden="true" />
            <strong id="tbLeft">{tbLeft}</strong>
          </div>
        </div>

        <div id="tool-header">
          <div className="nav-links">
            <a className="back" href="more.html">
              <span aria-hidden="true">&larr;</span> More
            </a>
            <a className="back" href="letter.html">
              Letter Maker
            </a>
            <a className="back" href="codes.html">
              Tariff Codes
            </a>
          </div>
          <h1>Spectacle ⇄ Contact Lens Calculator</h1>
        </div>

        <p className="sub">
          Vertex-distance compensated, power rounded to 0.25 D, axis rounded to the nearest 10°.
        </p>

        <div className="card">
          <div className="mode">
            <div>
              <small className="mode-kicker">Direction</small>
              <b id="modeLabel">
                {toCL ? 'Spectacle → Contact lens' : 'Contact lens → Spectacle'}
              </b>
            </div>
            <button
              className="switch"
              id="swap"
              type="button"
              onClick={() => setToCL((prev) => !prev)}
            >
              ⇄ Switch direction
            </button>
          </div>
          <div className="vd">
            <label htmlFor="vd">Vertex distance (mm)</label>
            <input
              id="vd"
              ref={(el) => {
                inputRefs.current[0] = el;
              }}
              type="number"
              value={vd}
              min={0}
              max={20}
              step={1}
              inputMode="decimal"
              onChange={(e) => setVd(e.target.value)}
              onKeyDown={(e) => handleEnterNav(0, e)}
            />
            <Stepper
              onStep={stepVd}
              decLabel="Decrease vertex distance"
              incLabel="Increase vertex distance"
            />
          </div>
        </div>

        <div className="eyes">
          {renderEyeCard(
            'od',
            'Right eye (OD)',
            { sph: '-5.00', cyl: '-1.50', ax: '85' },
            odRes,
            1
          )}
          {renderEyeCard(
            'os',
            'Left eye (OS)',
            { sph: '-4.50', cyl: '-0.75', ax: '95' },
            osRes,
            4
          )}
        </div>

        <div className="toolbar">
          <button
            className="btn primary"
            id="copyAll"
            type="button"
            onClick={handleCopyAll}
          >
            {copyLabel}
          </button>
          <button className="btn" id="reset" type="button" onClick={handleReset}>
            Reset
          </button>
        </div>

        <p className="note">
          Method: each principal meridian is converted with F′ = F ÷ (1 − d·F) (spectacle → CL) or F
          = F′ ÷ (1 + d·F′) (CL → spectacle), then the cylinder is the difference between meridians.
          Always verify against clinical judgement and the lens manufacturer’s available parameters.
        </p>
      </main>
    </>
  );
}
