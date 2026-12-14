import React from 'react';
import {interpolate} from 'remotion';
import {theme} from './theme';
import {plain, prog} from './anim';
import {Rich} from './Rich';
import type {Resolved} from './anim';
import type {PhoneEntity} from './types';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** Dark-mode phone with an "edit profile" style single-field form. Designed at 300x620, scaled by r.scale. */
export const Phone: React.FC<{e: PhoneEntity; r: Resolved; frame: number; fps: number}> = ({e, r, frame, fps}) => {
  const now = frame / fps;
  // ---- derive screen state from actions
  let value = '';
  let typing: {t: number; value: string; cps: number} | null = null;
  let focusAt = -1;
  let tapAt = -1;
  let saved = false;
  for (const a of [...(e.actions ?? [])].sort((x, y) => x.t - y.t)) {
    if (a.t > now) break;
    if (a.type === 'focus') {
      focusAt = a.t;
      saved = false;
    }
    if (a.type === 'type') {
      typing = {t: a.t, value: a.value, cps: a.cps ?? 14};
      value = a.value;
      if (focusAt < 0) focusAt = a.t;
      saved = false;
    }
    if (a.type === 'tap') {
      tapAt = a.t;
      saved = true;
      focusAt = -1;
    }
    if (a.type === 'reset') {
      focusAt = -1;
      saved = false;
      tapAt = -1;
      if (a.value !== undefined) value = a.value;
    }
  }
  const chars = typing ? Math.floor((now - typing.t) * typing.cps) : Infinity;
  const focused = focusAt >= 0;
  const kb = focused ? prog(frame, fps, focusAt, focusAt + 0.35) : 0;
  const ripple = tapAt >= 0 ? prog(frame, fps, tapAt, tapAt + 0.5) : 1;
  const caretOn = Math.floor(frame / 15) % 2 === 0;

  const W = 300,
    H = 620;
  const field: React.CSSProperties = {
    margin: '6px 20px 0',
    height: 44,
    borderRadius: 10,
    background: '#1b2130',
    border: `2px solid ${focused ? theme.uiBlue : 'transparent'}`,
    display: 'flex',
    alignItems: 'center',
    padding: '0 12px',
    fontFamily: theme.sans,
    fontSize: 15,
    color: value ? '#e8ecf5' : '#5d6578',
  };
  return (
    <div
      style={{
        position: 'absolute',
        left: r.x,
        top: r.y,
        width: W,
        height: H,
        transform: `translate(-50%,-50%) scale(${r.scale})`,
        opacity: r.opacity,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 46,
          border: '3px solid #c9ced8',
          background: '#0b0f17',
          overflow: 'hidden',
          boxShadow: '0 0 40px rgba(120,150,255,0.12)',
        }}
      >
        {/* status bar + island */}
        <div style={{display: 'flex', justifyContent: 'space-between', padding: '16px 28px 0', color: '#fff', fontFamily: theme.sans, fontSize: 14, fontWeight: 600}}>
          <span>9:41</span>
          <span style={{letterSpacing: 2}}>▮▮▮ ▭</span>
        </div>
        <div style={{position: 'absolute', top: 12, left: W / 2 - 48, width: 96, height: 28, borderRadius: 14, background: '#000'}} />
        {/* header */}
        <div style={{position: 'relative', textAlign: 'center', marginTop: 22, color: '#fff', fontFamily: theme.sans, fontWeight: 600, fontSize: 17}}>
          <span style={{position: 'absolute', left: 22, color: theme.uiBlue}}>‹</span>
          {e.screenTitle ?? 'Edit profile'}
        </div>
        {/* avatar */}
        <div style={{margin: '18px auto 6px', width: 64, height: 64, borderRadius: 32, background: 'linear-gradient(#3d6fd8,#2a4fa8)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}>
          <div style={{width: 40, height: 26, borderRadius: '20px 20px 0 0', background: '#dfe7ff'}} />
        </div>
        <div style={{textAlign: 'center', color: '#fff', fontFamily: theme.sans, fontWeight: 600, fontSize: 15}}>{e.userName ?? 'Alex'}</div>
        {/* field */}
        <div style={{margin: '16px 22px 0', color: '#8b93a5', fontFamily: theme.sans, fontSize: 12}}>{e.fieldLabel ?? 'Email'}</div>
        <div style={field}>
          {value ? <Rich text={value} chars={chars} /> : e.placeholder ?? 'you@example.com'}
          {focused && caretOn ? <span style={{width: 2, height: 18, background: theme.uiBlue, marginLeft: 1}} /> : null}
        </div>
        {/* button */}
        <div
          style={{
            position: 'relative',
            margin: '12px 20px 0',
            height: 44,
            borderRadius: 22,
            background: theme.uiBlue,
            color: '#fff',
            fontFamily: theme.sans,
            fontWeight: 600,
            fontSize: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'visible',
          }}
        >
          {saved ? `✓ ${e.doneText ?? 'Saved'}` : e.buttonText ?? 'Save'}
          {tapAt >= 0 && ripple < 1 ? (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 160 * ripple,
                height: 160 * ripple,
                transform: 'translate(-50%,-50%)',
                borderRadius: '50%',
                border: '2px solid rgba(255,255,255,0.8)',
                opacity: 1 - ripple,
              }}
            />
          ) : null}
        </div>
        {(e.extraRows ?? [['Phone', '+1 555 •• ••10'], ['Bio', 'Backend developer']]).map(([l, v]) => (
          <div key={l}>
            <div style={{margin: '14px 22px 0', color: '#8b93a5', fontFamily: theme.sans, fontSize: 12}}>{l}</div>
            <div style={{...field, color: '#5d6578', border: '2px solid transparent'}}>{v}</div>
          </div>
        ))}
        {/* keyboard */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 230,
            background: '#1c2230',
            transform: `translateY(${interpolate(kb, [0, 1], [240, 0])}px)`,
            padding: '12px 4px',
          }}
        >
          {KEY_ROWS.map((row) => (
            <div key={row} style={{display: 'flex', justifyContent: 'center', gap: 5, marginBottom: 10}}>
              {row.split('').map((k) => (
                <div key={k} style={{width: 24, height: 38, borderRadius: 5, background: '#3a4253', color: '#fff', fontFamily: theme.sans, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  {k}
                </div>
              ))}
            </div>
          ))}
          <div style={{margin: '0 auto', width: 150, height: 38, borderRadius: 5, background: '#3a4253'}} />
        </div>
        <div style={{position: 'absolute', bottom: 8, left: W / 2 - 60, width: 120, height: 5, borderRadius: 3, background: '#e6e6e6'}} />
      </div>
    </div>
  );
};

export const phoneValueLength = (v: string) => plain(v).length;
